export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5080";

/** Base path for the videos controller (`VideosController` → `api/v1/videos`). */
export const API_VIDEOS_BASE_PATH = "/api/v1/videos";

export const API_VIDEOS_URL = `${API_BASE_URL}${API_VIDEOS_BASE_PATH}`;

export function getVideoDownloadUrl(videoId: string, preview = false): string {
  const url = `${API_VIDEOS_URL}/${videoId}/download`;
  return preview ? `${url}?preview=true` : url;
}

/** Base path for the images controller (`ImagesController` → `api/v1/images`). */
export const API_IMAGES_BASE_PATH = "/api/v1/images";

export const API_IMAGES_URL = `${API_BASE_URL}${API_IMAGES_BASE_PATH}`;

