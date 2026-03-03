"use client";

import { useState, useEffect } from "react";

const MODELS = [
  "nano-banana",
  "nano-banana-fast",
  "nano-banana-2",
  "nano-banana-pro",
  "nano-banana-pro-vt",
  "nano-banana-pro-cl",
  "nano-banana-pro-vip",
  "nano-banana-pro-4k-vip",
] as const;

const ASPECT_RATIOS = [
  "auto",
  "1:1",
  "16:9",
  "9:16",
  "4:3",
  "3:4",
  "3:2",
  "2:3",
  "5:4",
  "4:5",
  "21:9",
] as const;

const IMAGE_SIZES = ["1K", "2K", "4K"] as const;

const MODELS_WITH_IMAGE_SIZE = ["nano-banana-2", "nano-banana-pro"];

interface GeneratorFormProps {
  onGenerate: (params: {
    prompt: string;
    model: string;
    aspectRatio: string;
    imageSize?: string;
  }) => void;
  isGenerating: boolean;
}

export function GeneratorForm({
  onGenerate,
  isGenerating,
}: GeneratorFormProps) {
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState<string>("nano-banana-pro");
  const [aspectRatio, setAspectRatio] = useState<string>("auto");
  const [imageSize, setImageSize] = useState<string>("1K");

  const showImageSize = MODELS_WITH_IMAGE_SIZE.includes(model);
  const isDisabled = !prompt.trim() || isGenerating;

  useEffect(() => {
    console.log("[GeneratorForm] Render state", { prompt: prompt.slice(0, 30), isGenerating, isDisabled });
  }, [prompt, isGenerating, isDisabled]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    console.log("[GeneratorForm] handleSubmit", {
      promptLength: prompt.length,
      promptTrimmed: prompt.trim().length,
      isGenerating,
      isDisabled,
      model,
      aspectRatio,
      imageSize: showImageSize ? imageSize : undefined,
    });
    if (isDisabled) {
      console.warn("[GeneratorForm] Submit blocked:", {
        reason: !prompt.trim() ? "empty prompt" : "isGenerating",
      });
      return;
    }
    console.log("[GeneratorForm] Calling onGenerate");
    onGenerate({
      prompt: prompt.trim(),
      model,
      aspectRatio,
      ...(showImageSize && { imageSize }),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label
          htmlFor="prompt"
          className="block text-sm font-medium leading-6 text-gray-900"
        >
          Описание изображения
        </label>
        <div className="mt-2">
          <textarea
            id="prompt"
            name="prompt"
            rows={4}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Опишите изображение, которое хотите создать..."
            className="block w-full rounded-lg border-0 px-4 py-3 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
            disabled={isGenerating}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label
            htmlFor="model"
            className="block text-sm font-medium leading-6 text-gray-900"
          >
            Модель
          </label>
          <div className="mt-2">
            <select
              id="model"
              name="model"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="block w-full rounded-lg border-0 px-4 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
              disabled={isGenerating}
            >
              {MODELS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label
            htmlFor="aspectRatio"
            className="block text-sm font-medium leading-6 text-gray-900"
          >
            Соотношение сторон
          </label>
          <div className="mt-2">
            <select
              id="aspectRatio"
              name="aspectRatio"
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value)}
              className="block w-full rounded-lg border-0 px-4 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
              disabled={isGenerating}
            >
              {ASPECT_RATIOS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>
        {showImageSize && (
          <div>
            <label
              htmlFor="imageSize"
              className="block text-sm font-medium leading-6 text-gray-900"
            >
              Разрешение
            </label>
            <div className="mt-2">
              <select
                id="imageSize"
                name="imageSize"
                value={imageSize}
                onChange={(e) => setImageSize(e.target.value)}
                className="block w-full rounded-lg border-0 px-4 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                disabled={isGenerating}
              >
                {IMAGE_SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-2">
        {isDisabled && (
          <p className="text-xs text-amber-600">
            Кнопка неактивна: {!prompt.trim() ? "введите описание" : "идёт генерация..."}
          </p>
        )}
        <button
          type="submit"
          disabled={isDisabled}
          onClick={() => console.log("[GeneratorForm] Button clicked", { isDisabled, prompt: prompt.slice(0, 20) })}
          className="flex w-full justify-center rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isGenerating ? "Генерация..." : "Создать изображение"}
        </button>
      </div>
    </form>
  );
}
