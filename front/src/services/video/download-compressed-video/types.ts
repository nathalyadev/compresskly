export type DownloadCompressedVideoParams = {
  videoId: string;
  fileName: string;
  /** When true, requests stream for preview (`?preview=true`). */
  preview?: boolean;
};
