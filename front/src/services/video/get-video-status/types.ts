export type GetVideoStatusParams = {
  videoId: string;
  signal?: AbortSignal;
};

/** Matches `CompressionStatusResponse` from the API. */
export type GetVideoStatusResponse = {
  id: string;
  status: string;
  progress: number;
  message?: string | null;
  originalFileName: string;
  originalSize: number;
  compressedSize?: number | null;
  savedBytes?: number | null;
  reductionPercent?: number | null;
  downloadUrl?: string | null;
  fileName?: string | null;
  errorMessage?: string | null;
};
