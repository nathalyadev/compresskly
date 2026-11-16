import { ERROR_MESSAGES } from "@/lib/constants";

import type { ApiErrorResponse } from "./types";

export async function readErrorMessage(
  response: Response,
  fallback: string = ERROR_MESSAGES.processingFailed,
): Promise<string> {
  try {
    const data = (await response.json()) as ApiErrorResponse;
    if (data.message) return data.message;

    const firstFieldError = data.errors
      ? Object.values(data.errors).flat().find(Boolean)
      : undefined;
    if (firstFieldError) return firstFieldError;
  } catch {
    // ignore parse errors
  }
  return fallback;
}

