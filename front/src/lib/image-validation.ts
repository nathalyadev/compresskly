import {
  ACCEPTED_IMAGE_EXTENSIONS,
  ACCEPTED_IMAGE_MIME_TYPES,
  IMAGE_ERROR_MESSAGES,
  IMAGE_OUTPUT_FORMATS,
  MAX_IMAGE_FILE_SIZE_BYTES,
} from "@/lib/image-constants";
import type { ValidationResult } from "@/lib/validation";
import type { ImageOutputFormat } from "@/types/image";

export function validateImageFile(file: File): ValidationResult {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension = ACCEPTED_IMAGE_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext),
  );

  if (!hasAllowedExtension) {
    return {
      valid: false,
      error: IMAGE_ERROR_MESSAGES.unsupported,
      code: "invalid",
    };
  }

  if (
    file.type &&
    !ACCEPTED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ACCEPTED_IMAGE_MIME_TYPES)[number],
    )
  ) {
    return {
      valid: false,
      error: IMAGE_ERROR_MESSAGES.unsupported,
      code: "invalid",
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: IMAGE_ERROR_MESSAGES.empty,
      code: "invalid",
    };
  }

  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: IMAGE_ERROR_MESSAGES.tooLarge,
      code: "too_large",
    };
  }

  return { valid: true };
}

export function getImageOutputFormatMeta(format: ImageOutputFormat) {
  return IMAGE_OUTPUT_FORMATS.find((item) => item.value === format)!;
}

export function buildCompressedImageFileName(
  originalName: string,
  format: ImageOutputFormat,
): string {
  const meta = getImageOutputFormatMeta(format);
  const base = originalName
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_{2,}/g, "_")
    .slice(0, 120);

  const withoutExt = base.includes(".")
    ? base.slice(0, base.lastIndexOf("."))
    : base;
  const safe = withoutExt || "image";

  return `${safe}-comprimido.${meta.extension}`;
}

export function getSourceFormatLabel(fileName: string, mimeType: string): string {
  const extension = fileName.includes(".")
    ? fileName.slice(fileName.lastIndexOf(".") + 1).toUpperCase()
    : "";

  if (extension) return extension;

  if (mimeType.startsWith("image/")) {
    return mimeType.replace("image/", "").toUpperCase();
  }

  return "—";
}
