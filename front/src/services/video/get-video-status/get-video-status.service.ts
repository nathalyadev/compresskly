import { API_VIDEOS_URL } from "@/services/config";
import { readErrorMessage } from "@/services/shared/read-error-message";

import type { GetVideoStatusParams, GetVideoStatusResponse } from "./types";

export async function getVideoStatusService(
  params: GetVideoStatusParams,
): Promise<GetVideoStatusResponse> {
  const { videoId, signal } = params;

  const response = await fetch(`${API_VIDEOS_URL}/${videoId}/status`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  return (await response.json()) as GetVideoStatusResponse;
}
