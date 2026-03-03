const BASE_URL = process.env.GRSAI_BASE_URL || "https://grsaiapi.com";
const API_KEY = process.env.GRSAI_API_KEY!;

const REQUEST_TIMEOUT_MS = 300_000;
const POLL_INTERVAL_MS = 3000;
const POLL_MAX_ATTEMPTS = 80;

const MODELS_WITH_IMAGE_SIZE = ["nano-banana-2", "nano-banana-pro"] as const;

function log(msg: string, data?: unknown) {
  const ts = new Date().toISOString();
  console.log(`[${ts}] [GRSAI] ${msg}`, data ?? "");
}

export interface GrsaiResult {
  id?: string;
  results?: Array<{ url: string; content?: string }>;
  progress?: number;
  status?: string;
  failure_reason?: string;
  error?: string;
}

function buildRequestBody(
  prompt: string,
  model: string,
  aspectRatio: string,
  imageSize?: string,
  urls?: string[],
  webhook?: string
): Record<string, unknown> {
  const body: Record<string, unknown> = {
    model,
    prompt,
    aspectRatio,
    webhook: webhook ?? "",
    shutProgress: false,
    urls: urls ?? [],
  };
  if (imageSize && MODELS_WITH_IMAGE_SIZE.includes(model as (typeof MODELS_WITH_IMAGE_SIZE)[number])) {
    body.imageSize = imageSize;
  } else if (MODELS_WITH_IMAGE_SIZE.includes(model as (typeof MODELS_WITH_IMAGE_SIZE)[number])) {
    body.imageSize = "1K";
  }
  return body;
}

/**
 * Polling: webHook="-1" возвращает ID сразу, затем опрос /v1/draw/result.
 * Надёжнее при reference images — stream часто даёт "terminated".
 */
async function getResultViaPolling(
  prompt: string,
  model: string,
  aspectRatio: string,
  imageSize?: string,
  urls?: string[]
): Promise<string | null> {
  const body = buildRequestBody(prompt, model, aspectRatio, imageSize, urls, "-1");

  const startRes = await fetch(`${BASE_URL}/v1/draw/nano-banana`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!startRes.ok) {
    const text = await startRes.text();
    throw new Error(`GRSAI API error: ${startRes.status} ${text}`);
  }

  const startData = (await startRes.json()) as {
    data?: { id?: string } | GrsaiResult;
    id?: string;
  } & Partial<GrsaiResult>;
  const data = startData.data ?? startData;
  const result = data as GrsaiResult & { id?: string };
  const id = result.id ?? startData.id;

  if (!id) {
    if (result.status === "succeeded" && result.results?.[0]?.url) {
      return result.results[0].url;
    }
    throw new Error(`GRSAI returned no task ID: ${JSON.stringify(startData)}`);
  }

  log("Polling for result", { id });

  for (let i = 0; i < POLL_MAX_ATTEMPTS; i++) {
    await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));

    const resultRes = await fetch(`${BASE_URL}/v1/draw/result`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({ id }),
    });

    if (!resultRes.ok) continue;

    const resultData = (await resultRes.json()) as { data?: GrsaiResult };
    const result = resultData.data;
    if (!result) continue;

    if (result.status === "succeeded" && result.results?.[0]?.url) {
      return result.results[0].url;
    }
    if (result.status === "failed") {
      throw new Error(result.error || result.failure_reason || "Generation failed");
    }
  }

  throw new Error("Generation timed out");
}

/**
 * Stream или polling. При reference images — сразу polling (надёжнее).
 * Без urls — stream; при "terminated" — retry через polling.
 */
export async function getResultUrlFromStream(
  prompt: string,
  model?: string,
  aspectRatio?: string,
  imageSize?: string,
  urls?: string[]
): Promise<string | null> {
  const m = model || "nano-banana-pro";
  const ar = aspectRatio || "auto";

  if (urls?.length) {
    log("Using polling (reference images)");
    return getResultViaPolling(prompt, m, ar, imageSize, urls);
  }

  const body = buildRequestBody(prompt, m, ar, imageSize, urls, "");
  log("Request", { url: `${BASE_URL}/v1/draw/nano-banana`, body, hasApiKey: !!API_KEY });

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${BASE_URL}/v1/draw/nano-banana`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    log("Response status", response.status);

    const text = await response.text();

    if (!response.ok) {
      log("GRSAI error response", { status: response.status, text: text.slice(0, 200) });
      throw new Error(`GRSAI API error: ${response.status} ${text}`);
    }

    // GRSAI возвращает SSE: "data: {...}\n" или "data: {...}\n\ndata: {...}\n"
    let result: GrsaiResult | null = null;

    const lines = text.split("\n");
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const jsonStr = trimmed.replace(/^data:\s*/, "").trim();
      if (!jsonStr) continue;
      try {
        const parsed = JSON.parse(jsonStr) as GrsaiResult | { data?: GrsaiResult };
        const r: GrsaiResult = "data" in parsed && parsed.data ? parsed.data : (parsed as GrsaiResult);
        result = r;
        if (r.status === "succeeded" || r.status === "failed") break;
      } catch {
        // skip malformed lines
      }
    }

    if (!result) {
      // fallback: попробовать как raw JSON
      try {
        const parsed = JSON.parse(text) as GrsaiResult | { data?: GrsaiResult };
        result = ("data" in parsed && parsed.data ? parsed.data : parsed) as GrsaiResult;
      } catch {
        log("GRSAI parse failed", { textPreview: text.slice(0, 100) });
        throw new Error("Invalid GRSAI response format");
      }
    }

    log("GRSAI result", { status: result.status, hasResults: !!result.results?.length, url: result.results?.[0]?.url?.slice(0, 60) });

    if (result.status === "succeeded" && result.results?.[0]?.url) {
      return result.results[0].url;
    }
    if (result.status === "failed") {
      log("GRSAI failed", { error: result.error, failure_reason: result.failure_reason });
      throw new Error(result.error || result.failure_reason || "Generation failed");
    }

    log("Unexpected result - no success/fail");
    return null;
  } catch (err) {
    clearTimeout(timeoutId);
    log("GRSAI exception", { error: String(err), name: err instanceof Error ? err.name : undefined });
    if (err instanceof Error) {
      const msg = err.message.toLowerCase();
      if (msg.includes("terminated") || msg.includes("aborted") || msg.includes("econnreset")) {
        log("Retrying via polling after connection error");
        return getResultViaPolling(prompt, m, ar, imageSize, urls);
      }
      throw err;
    }
    throw new Error(String(err));
  }
}
