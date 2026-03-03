"use client";

import { useState, useRef } from "react";

const MODELS = ["nano-banana", "nano-banana-fast", "nano-banana-2", "nano-banana-pro", "nano-banana-pro-vt"] as const;

const MODEL_COSTS: Record<string, number> = {
  "nano-banana-pro": 1800,
  "nano-banana-2": 1300,
  "nano-banana-pro-vt": 1800,
  "nano-banana-fast": 400,
  "nano-banana": 1400,
};

const ASPECT_RATIOS = ["auto", "1:1", "16:9", "9:16", "4:3", "3:4", "3:2", "2:3", "5:4", "4:5", "21:9"] as const;

const MODELS_WITH_IMAGE_SIZE = ["nano-banana-2", "nano-banana-pro"];

interface InputPanelProps {
  onGenerate: (params: {
    prompt: string;
    model: string;
    aspectRatio: string;
    imageSize?: string;
    imageUrls?: string[];
  }) => void;
  isGenerating: boolean;
}

export function InputPanel({ onGenerate, isGenerating }: InputPanelProps) {
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState<string>("nano-banana-pro");
  const [aspectRatio, setAspectRatio] = useState<string>("1:1");
  const [resolution, setResolution] = useState<string>("1K");
  const [outputFormat, setOutputFormat] = useState<"png" | "jpg">("png");
  const [referenceImages, setReferenceImages] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploadingRefs, setUploadingRefs] = useState(false);
  const showResolution = MODELS_WITH_IMAGE_SIZE.includes(model);
  const isDisabled = !prompt.trim() || isGenerating;

  async function processFiles(files: FileList | File[]) {
    const list = Array.isArray(files) ? files : Array.from(files);
    const toProcess = list
      .filter((f) => ["image/jpeg", "image/png", "image/webp"].includes(f.type) && f.size <= 30 * 1024 * 1024)
      .slice(0, 8 - referenceImages.length);
    if (toProcess.length === 0) return;

    setUploadingRefs(true);
    try {
      const formData = new FormData();
      toProcess.forEach((file) => formData.append("images", file));

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      if (data.urls?.length) {
        setReferenceImages((prev) => [...prev, ...data.urls].slice(0, 8));
      }
    } catch (err) {
      console.error("Upload error:", err);
    } finally {
      setUploadingRefs(false);
    }
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files?.length) processFiles(e.target.files);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    if (e.dataTransfer.files?.length) processFiles(e.dataTransfer.files);
  }

  function handleReset() {
    setPrompt("");
    setReferenceImages([]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isDisabled) return;
    onGenerate({
      prompt: prompt.trim(),
      model,
      aspectRatio,
      imageSize: showResolution ? resolution : undefined,
      imageUrls: referenceImages.length ? referenceImages : undefined,
    });
  }

  return (
    <div className="flex-1 min-w-0 border-r border-gray-200 bg-white">
      <div className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
            {/* Prompt */}
            <div>
              <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-1">
                Промт <span className="text-red-500">*</span>
              </label>
              <textarea
                id="prompt"
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A text description of the image you want to generate"
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                disabled={isGenerating}
              />
            </div>

            {/* Image input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Исходные изображения</label>
              <div
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => !uploadingRefs && fileInputRef.current?.click()}
                className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 py-8 px-4 transition-colors ${
                  uploadingRefs ? "opacity-60 cursor-wait" : "hover:bg-gray-100 cursor-pointer"
                }`}
              >
                <svg
                  className="h-12 w-12 text-gray-400 mb-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                  />
                </svg>
                <p className="text-sm text-gray-600 mb-1">Нажмите, чтобы загрузить, или перетащите файл</p>
                <p className="text-xs text-center text-gray-400 mb-3">
                  Поддерживаемые форматы: JPEG, PNG, WEBP. Максимальный размер файла: 30 МБ.Максимальное количество файлов: 8
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="hidden"
                  onChange={handleFileSelect}
                />
                <span className="inline-flex items-center rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-500">
                  {uploadingRefs ? "Загрузка..." : "Select files"}
                </span>
                {referenceImages.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2 justify-center">
                    {referenceImages.map((url, i) => (
                      <div key={i} className="relative group">
                        <img src={url} alt="" className="h-12 w-12 rounded object-cover border" />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setReferenceImages((prev) => prev.filter((_, j) => j !== i));
                          }}
                          className="absolute -top-1 -right-1 rounded-full bg-red-500 text-white text-xs w-4 h-4 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Model */}
            <div>
              <label htmlFor="model" className="block text-sm font-medium text-gray-700 mb-1">
                Модель генерации
              </label>
              <select
                id="model"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                disabled={isGenerating}
              >
                {MODELS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            {/* Aspect ratio */}
            <div>
              <label htmlFor="aspect_ratio" className="block text-sm font-medium text-gray-700 mb-1">
                Соотношение сторон
              </label>
              <select
                id="aspect_ratio"
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value)}
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                disabled={isGenerating}
              >
                {ASPECT_RATIOS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              <p className="mt-0.5 text-xs text-gray-500">Соотношение сторон сгенерированного изображения</p>
            </div>

            {/* Resolution - pill buttons */}
            {showResolution && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Качество изображения</label>
                <div className="flex gap-2">
                  {(["1K", "2K", "4K"] as const).map((res) => (
                    <button
                      key={res}
                      type="button"
                      onClick={() => setResolution(res)}
                      disabled={isGenerating}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                        resolution === res
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {res}
                    </button>
                  ))}
                </div>
                <p className="mt-0.5 text-xs text-gray-500">Качество сгенерированного изображения</p>
              </div>
            )}

            {/* Output format */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Выходной формат</label>
              <div className="flex gap-2">
                {(["PNG", "JPG"] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setOutputFormat(fmt.toLowerCase() as "png" | "jpg")}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      outputFormat === fmt.toLowerCase()
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
              <p className="mt-0.5 text-xs text-gray-500">Формат выходного изображения</p>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-4">
              
              <button
                type="submit"
                disabled={isDisabled}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" />
                </svg>
                Сгенерировать · {MODEL_COSTS[model] ?? "—"}
              </button>
            </div>
        </form>
      </div>
    </div>
  );
}
