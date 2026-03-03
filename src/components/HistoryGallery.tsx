"use client";

import type { GenerationRecord } from "@/lib/types";

interface HistoryGalleryProps {
  generations: GenerationRecord[];
  onRefresh: () => void;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function HistoryGallery({ generations, onRefresh }: HistoryGalleryProps) {
  if (generations.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/50 p-12 text-center">
        <p className="text-sm text-gray-500">Пока нет генераций</p>
        <p className="text-xs text-gray-400 mt-1">
          Создайте первое изображение выше
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">
          История генераций
        </h2>
        <button
          onClick={onRefresh}
          className="text-sm font-medium text-indigo-600 hover:text-indigo-500 transition-colors"
        >
          Обновить
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {generations.map((gen) => (
          <a
            key={gen.id}
            href={gen.publicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-all hover:border-indigo-200"
          >
            <div className="aspect-square bg-gray-100 overflow-hidden">
              <img
                src={gen.publicUrl}
                alt={gen.prompt}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-3">
              <p className="text-sm text-gray-600 line-clamp-2">{gen.prompt}</p>
              <p className="text-xs text-gray-400 mt-1">{formatDate(gen.createdAt)}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
