import { ERROR_MESSAGES } from "@/lib/constants";
import { API_VIDEOS_URL } from "@/services/config";
import { readErrorMessage } from "@/services/shared/read-error-message";

import type { UploadVideoParams, UploadVideoResponse } from "./types";

export async function uploadVideoService(
  params: UploadVideoParams,
): Promise<UploadVideoResponse> {
  const { file, signal } = params;

  const formData = new FormData();
  formData.append("video", file);

  let response: Response;
  try {
    response = await fetch(`${API_VIDEOS_URL}/upload`, {
      method: "POST",
      body: formData,
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error(ERROR_MESSAGES.uploadInterrupted);
    }
    throw new Error(ERROR_MESSAGES.uploadInterrupted);
  }

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  return (await response.json()) as UploadVideoResponse;
}
