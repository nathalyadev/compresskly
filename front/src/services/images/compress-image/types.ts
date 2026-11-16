import type { ImageOutputFormat } from "@/types/image";

export type CompressImageParams = {
  file: File;
  format: ImageOutputFormat;
  quality: number;
  signal?: AbortSignal;
};

export type CompressImageServiceResult = {
  blob: Blob;
  fileName: string;
  contentType: string;
  originalSize: number;
  compressedSize: number;
  savedBytes: number;
  reductionPercent: number;
  format: ImageOutputFormat;
  quality: number;
};
