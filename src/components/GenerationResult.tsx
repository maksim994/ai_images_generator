"use client";

interface GenerationResultProps {
  publicUrl: string | null;
  prompt: string | null;
  error: string | null;
  isGenerating: boolean;
}

export function GenerationResult({
  publicUrl,
  prompt,
  error,
  isGenerating,
}: GenerationResultProps) {
  if (isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50/50 p-12 min-h-[320px]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          <p className="text-sm font-medium text-gray-600">
            Генерация изображения...
          </p>
          <p className="text-xs text-gray-500 max-w-xs text-center">
            Обычно занимает 30–60 секунд
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-red-200 bg-red-50/50 p-12 min-h-[320px]">
        <div className="flex flex-col items-center gap-2">
          <p className="text-sm font-medium text-red-800">Ошибка</p>
          <p className="text-sm text-red-600 max-w-md text-center">{error}</p>
        </div>
      </div>
    );
  }

  if (publicUrl) {
    return (
      <div className="rounded-2xl overflow-hidden bg-gray-100 shadow-lg">
        <img
          src={publicUrl}
          alt={prompt || "Generated image"}
          className="w-full h-auto object-contain max-h-[480px]"
        />
        {prompt && (
          <div className="p-4 bg-white border-t">
            <p className="text-sm text-gray-600 line-clamp-2">{prompt}</p>
          </div>
        )}
      </div>
    );
  }

  return null;
}
