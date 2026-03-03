"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { GenerationRecord } from "@/lib/types";

interface HistorySectionProps {
  generations: GenerationRecord[];
  onRefresh: () => void;
  /** Показывать ссылку на генератор в пустом состоянии */
  showGeneratorLink?: boolean;
}

interface DetailModalProps {
  generation: GenerationRecord;
  onClose: () => void;
}

function DetailModal({ generation, onClose }: DetailModalProps) {
  const [showRequest, setShowRequest] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  const requestJson = generation.request
    ? JSON.stringify(generation.request, null, 2)
    : JSON.stringify(
        {
          prompt: generation.prompt,
          model: generation.model,
          aspectRatio: generation.aspectRatio,
          imageSize: generation.imageSize,
        },
        null,
        2
      );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 rounded-full bg-black/30 p-1.5 text-white hover:bg-black/50"
          aria-label="Закрыть"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="flex-1 overflow-y-auto">
          <div className="overflow-hidden bg-gray-100">
            <img
              src={generation.publicUrl}
              alt={generation.prompt}
              className="w-full h-auto max-h-[50vh] object-contain"
            />
          </div>

          <div className="p-4 space-y-4">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Prompt</p>
              <p className="text-sm text-gray-900">{generation.prompt}</p>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Модель</p>
              <p className="text-sm text-gray-900 font-mono">{generation.model}</p>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowRequest((s) => !s)}
                className="text-sm font-medium text-blue-600 hover:text-blue-500 flex items-center gap-2"
              >
                {showRequest ? (
                  <>
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                    </svg>
                    Скрыть исходный запрос
                  </>
                ) : (
                  <>
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                    Просмотреть исходный запрос
                  </>
                )}
              </button>
              {showRequest && (
                <pre className="mt-2 rounded-lg bg-gray-900 p-4 text-xs text-gray-100 overflow-x-auto">
                  {requestJson}
                </pre>
              )}
            </div>

            <a
              href={generation.publicUrl}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Скачать
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HistorySection({ generations, onRefresh, showGeneratorLink }: HistorySectionProps) {
  const [selectedGeneration, setSelectedGeneration] = useState<GenerationRecord | null>(null);

  return (
    <section className={showGeneratorLink ? "" : "mt-8"}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">История генераций</h2>
        <button
          onClick={onRefresh}
          className="text-sm font-medium text-blue-600 hover:text-blue-500 transition-colors"
        >
          Обновить
        </button>
      </div>
      {generations.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-12 text-center">
          <p className="text-sm text-gray-500">Пока нет генераций</p>
          {showGeneratorLink ? (
            <Link
              href="/"
              className="mt-2 inline-block text-sm font-medium text-blue-600 hover:text-blue-500"
            >
              Создать первое изображение →
            </Link>
          ) : (
            <p className="text-xs text-gray-400 mt-1">Создайте первое изображение выше</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3">
          {generations.map((gen) => (
            <button
              key={gen.id}
              type="button"
              onClick={() => setSelectedGeneration(gen)}
              className="aspect-square rounded-lg overflow-hidden border border-gray-200 bg-white shadow-sm hover:shadow-md hover:border-blue-200 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <img
                src={gen.publicUrl}
                alt={gen.prompt}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {selectedGeneration && (
        <DetailModal
          generation={selectedGeneration}
          onClose={() => setSelectedGeneration(null)}
        />
      )}
    </section>
  );
}
