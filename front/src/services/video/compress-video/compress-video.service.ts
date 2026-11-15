import { ERROR_MESSAGES } from "@/lib/constants";
import { API_VIDEOS_URL } from "@/services/config";
import { readErrorMessage } from "@/services/shared/read-error-message";

import type {
  CompressVideoParams,
  CompressVideoRequestBody,
  CompressVideoResponse,
} from "./types";

export async function compressVideoService(
  params: CompressVideoParams,
): Promise<CompressVideoResponse> {
  const { videoId, quality, signal } = params;

  const body: CompressVideoRequestBody = { quality };

  let response: Response;
  try {
    response = await fetch(`${API_VIDEOS_URL}/${videoId}/compress`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error(ERROR_MESSAGES.uploadInterrupted);
    }
    throw new Error(ERROR_MESSAGES.processingFailed);
  }

  // API returns 202 Accepted when the job is queued.
  if (!response.ok && response.status !== 202) {
    throw new Error(await readErrorMessage(response));
  }

  return (await response.json()) as CompressVideoResponse;
}
