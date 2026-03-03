"use client";

interface OutputPanelProps {
  publicUrl: string | null;
  prompt: string | null;
  error: string | null;
  isGenerating: boolean;
}

export function OutputPanel({
  publicUrl,
  prompt,
  error,
  isGenerating,
}: OutputPanelProps) {
  return (
    <div className="flex-1 min-w-0 bg-white">
      <div className="p-6">
        {isGenerating ? (
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 min-h-[350px]">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            <p className="mt-4 text-sm font-medium text-gray-600">Генерация...</p>
            <p className="text-xs text-gray-400">Обычно 30–120 секунд</p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-sm font-medium text-red-800">Ошибка</p>
            <p className="text-sm text-red-600 mt-1">{error}</p>
          </div>
        ) : publicUrl ? (
          <div className="space-y-4">
            <div className="rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
              <img
                src={publicUrl}
                alt={prompt || "Generated"}
                className="w-full h-auto object-contain max-h-[60vh]"
              />
            </div>
            <a
              href={publicUrl}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download
            </a>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 min-h-[350px] text-gray-400">
            <svg className="h-16 w-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-sm">Сгенерированное изображение появится здесь</p>
            <p className="text-xs mt-1">Введите prompt и нажмите Run</p>
          </div>
        )}
      </div>
    </div>
  );
}
