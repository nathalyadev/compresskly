import { ERROR_MESSAGES } from "@/lib/constants";
import { getVideoDownloadUrl } from "@/services/config";
import { mapApiStatus } from "@/services/shared/map-api-status";
import { compressVideoService } from "@/services/video/compress-video/compress-video.service";
import { getVideoStatusService } from "@/services/video/get-video-status/get-video-status.service";
import { uploadVideoService } from "@/services/video/upload-video/upload-video.service";
import type { CompressionResult } from "@/types/video";

import type { RunVideoCompressionParams } from "./types";

export async function runVideoCompressionService(
  params: RunVideoCompressionParams,
): Promise<CompressionResult> {
  const { file, quality, signal, onEvent } = params;

  onEvent({
    type: "status",
    status: "preparing",
    progress: 2,
    message: "Preparando vídeo...",
  });

  const uploaded = await uploadVideoService({ file, signal });

  onEvent({
    type: "status",
    status: "processing",
    progress: 10,
    message: "Processando...",
  });

  await compressVideoService({
    videoId: uploaded.id,
    quality,
    signal,
  });

  onEvent({
    type: "status",
    status: "compressing",
    progress: 15,
    message: "Comprimindo...",
  });

  const pollIntervalMs = 1000;
  const maxAttempts = 60 * 30; // ~30 min

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if (signal?.aborted) {
      throw new Error(ERROR_MESSAGES.uploadInterrupted);
    }

    const status = await getVideoStatusService({
      videoId: uploaded.id,
      signal,
    });

    const mappedStatus = mapApiStatus(status.status);
    const normalizedStatus = status.status.toLowerCase();

    if (normalizedStatus === "failed") {
      onEvent({
        type: "error",
        status: "error",
        message: status.errorMessage || ERROR_MESSAGES.processingFailed,
      });
      throw new Error(status.errorMessage || ERROR_MESSAGES.processingFailed);
    }

    if (normalizedStatus === "completed") {
      if (status.compressedSize == null || !status.fileName) {
        throw new Error(ERROR_MESSAGES.outputFailed);
      }

      const downloadUrl = getVideoDownloadUrl(status.id);
      const previewUrl = getVideoDownloadUrl(status.id, true);

      const result: CompressionResult = {
        videoId: status.id,
        originalSize: status.originalSize,
        compressedSize: status.compressedSize,
        savedBytes:
          status.savedBytes ?? status.originalSize - status.compressedSize,
        reductionPercent:
          status.reductionPercent ??
          ((status.originalSize - status.compressedSize) /
            status.originalSize) *
            100,
        downloadUrl,
        previewUrl,
        fileName: status.fileName,
      };

      onEvent({
        type: "complete",
        status: "completed",
        progress: 100,
        message: status.message || "Compressão concluída",
        videoId: result.videoId,
        originalSize: result.originalSize,
        compressedSize: result.compressedSize,
        savedBytes: result.savedBytes,
        reductionPercent: result.reductionPercent,
        downloadUrl: result.downloadUrl,
        fileName: result.fileName,
      });

      return result;
    }

    onEvent({
      type: "progress",
      status: mappedStatus,
      progress: status.progress,
      message: status.message || "Comprimindo...",
    });

    await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
  }

  throw new Error(ERROR_MESSAGES.processingFailed);
}
