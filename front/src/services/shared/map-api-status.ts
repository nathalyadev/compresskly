import type { CompressionStatus } from "@/types/video";

export function mapApiStatus(status?: string): CompressionStatus {
  switch ((status || "").toLowerCase()) {
    case "preparing":
      return "preparing";
    case "processing":
    case "queued":
    case "uploaded":
      return "processing";
    case "compressing":
      return "compressing";
    case "finalizing":
      return "finalizing";
    case "completed":
      return "completed";
    case "failed":
      return "error";
    default:
      return "processing";
  }
}
