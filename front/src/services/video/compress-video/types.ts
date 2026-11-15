import type { CompressionQuality } from "@/types/video";

export type CompressVideoParams = {
  videoId: string;
  quality: CompressionQuality;
  signal?: AbortSignal;
};

/** Matches `CompressVideoRequest` body. */
export type CompressVideoRequestBody = {
  quality: CompressionQuality;
};

/** Matches `CompressVideoResponse` from the API. */
export type CompressVideoResponse = {
  id: string;
  status: string;
  progress: number;
};
