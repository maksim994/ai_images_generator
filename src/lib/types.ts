export interface GenerationRecord {
  id: string;
  userId?: string;
  creditsCost?: number;
  prompt: string;
  model: string;
  aspectRatio: string;
  imageSize?: string;
  s3Key: string;
  publicUrl: string;
  createdAt: string;
  /** Исходный запрос для воспроизведения */
  request?: {
    prompt: string;
    model: string;
    aspectRatio: string;
    imageSize?: string;
    urls?: string[];
  };
}

export interface Manifest {
  generations: GenerationRecord[];
}

export interface GenerateRequest {
  prompt: string;
  model?: string;
  aspectRatio?: string;
  imageSize?: string;
  urls?: string[];
}

export interface GenerateResponse {
  id: string;
  publicUrl: string;
  prompt: string;
  model: string;
  createdAt: string;
}
