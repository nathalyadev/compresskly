import type {
  ApiProgressEvent,
  CompressionQuality,
  CompressionResult,
} from "@/types/video";

export type RunVideoCompressionParams = {
  file: File;
  quality: CompressionQuality;
  signal?: AbortSignal;
  onEvent: (event: ApiProgressEvent) => void;
};

export type { ApiProgressEvent, CompressionResult };
