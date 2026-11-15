import { ERROR_MESSAGES } from "@/lib/constants";
import { getVideoDownloadUrl } from "@/services/config";

import type { DownloadCompressedVideoParams } from "./types";

export async function downloadCompressedVideoService(
  params: DownloadCompressedVideoParams,
): Promise<void> {
  const { videoId, fileName, preview = false } = params;

  const response = await fetch(getVideoDownloadUrl(videoId, preview));

  if (!response.ok) {
    throw new Error(ERROR_MESSAGES.downloadFailed);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}
