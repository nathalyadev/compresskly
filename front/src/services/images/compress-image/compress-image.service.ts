import { IMAGE_ERROR_MESSAGES } from "@/lib/image-constants";
import { buildCompressedImageFileName } from "@/lib/image-validation";
import { API_IMAGES_URL } from "@/services/config";
import { readErrorMessage } from "@/services/shared/read-error-message";

import type { CompressImageParams, CompressImageServiceResult } from "./types";

function parseFileNameFromContentDisposition(
  header: string | null,
): string | null {
  if (!header) return null;

  const utf8Match = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim());
    } catch {
      return utf8Match[1].trim();
    }
  }

  const plainMatch = /filename="?([^";]+)"?/i.exec(header);
  return plainMatch?.[1]?.trim() || null;
}

export async function compressImageService(
  params: CompressImageParams,
): Promise<CompressImageServiceResult> {
  const { file, format, quality, signal } = params;

  const formData = new FormData();
  formData.append("image", file);
  formData.append("format", format);
  formData.append("quality", String(quality));

  let response: Response;
  try {
    response = await fetch(`${API_IMAGES_URL}/compress`, {
      method: "POST",
      body: formData,
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error(IMAGE_ERROR_MESSAGES.interrupted);
    }
    throw new Error(IMAGE_ERROR_MESSAGES.processingFailed);
  }

  if (!response.ok) {
    throw new Error(
      await readErrorMessage(response, IMAGE_ERROR_MESSAGES.processingFailed),
    );
  }


  const blob = await response.blob();
  if (blob.size === 0) {
    throw new Error(IMAGE_ERROR_MESSAGES.processingFailed);
  }

  const originalSize = file.size;
  const compressedSize = blob.size;
  const savedBytes = Math.max(originalSize - compressedSize, 0);
  const reductionPercent =
    originalSize > 0 ? (savedBytes / originalSize) * 100 : 0;

  const fileName =
    parseFileNameFromContentDisposition(
      response.headers.get("Content-Disposition"),
    ) || buildCompressedImageFileName(file.name, format);

  return {
    blob,
    fileName,
    contentType: blob.type || response.headers.get("Content-Type") || "",
    originalSize,
    compressedSize,
    savedBytes,
    reductionPercent,
    format,
    quality,
  };
}

export function downloadImageBlob(blob: Blob, fileName: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}
