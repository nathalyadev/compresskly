export type ImageOutputFormat = "jpeg" | "png" | "webp" | "avif";

export type ImageAppState =
  | "idle"
  | "selected"
  | "processing"
  | "completed"
  | "error"
  | "invalid"
  | "too_large";

export interface ImageFileInfo {
  file: File;
  name: string;
  size: number;
  mimeType: string;
  width: number | null;
  height: number | null;
  previewUrl: string;
}

export interface ImageCompressionResult {
  blob: Blob;
  previewUrl: string;
  fileName: string;
  format: ImageOutputFormat;
  quality: number;
  originalSize: number;
  compressedSize: number;
  savedBytes: number;
  reductionPercent: number;
  originalPreviewUrl: string;
}
