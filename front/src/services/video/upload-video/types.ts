export type UploadVideoParams = {
  file: File;
  signal?: AbortSignal;
};

/** Matches `UploadVideoResponse` from the API. */
export type UploadVideoResponse = {
  id: string;
  originalFileName: string;
  originalSize: number;
  status: string;
};
