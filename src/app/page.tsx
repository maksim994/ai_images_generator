"use client";

import { useState } from "react";
import Link from "next/link";
import { InputPanel } from "@/components/InputPanel";
import { OutputPanel } from "@/components/OutputPanel";
import { useBalance } from "@/contexts/BalanceContext";

export default function Home() {
  const { refreshBalance } = useBalance();
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<{
    publicUrl: string | null;
    prompt: string | null;
    error: string | null;
  }>({ publicUrl: null, prompt: null, error: null });

  async function handleGenerate(params: {
    prompt: string;
    model: string;
    aspectRatio: string;
    imageSize?: string;
    imageUrls?: string[];
  }) {
    setIsGenerating(true);
    setResult({ publicUrl: null, prompt: null, error: null });

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: params.prompt,
          model: params.model,
          aspectRatio: params.aspectRatio,
          imageSize: params.imageSize,
          urls: params.imageUrls,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setResult({
          publicUrl: null,
          prompt: params.prompt,
          error: data.error || "Ошибка генерации",
        });
        return;
      }

      setResult({
        publicUrl: data.publicUrl,
        prompt: params.prompt,
        error: null,
      });
    } catch (err) {
      setResult({
        publicUrl: null,
        prompt: params.prompt,
        error: err instanceof Error ? err.message : "Неизвестная ошибка",
      });
    } finally {
      setIsGenerating(false);
      refreshBalance();
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <InputPanel onGenerate={handleGenerate} isGenerating={isGenerating} />
          <OutputPanel
            publicUrl={result.publicUrl}
            prompt={result.prompt}
            error={result.error}
            isGenerating={isGenerating}
          />
        </div>

        <div className="mt-6">
          <Link
            href="/history"
            className="text-sm font-medium text-blue-600 hover:text-blue-500 flex items-center gap-2"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            История генераций
          </Link>
        </div>
      </div>
    </main>
  );
}
