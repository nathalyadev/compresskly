/** Matches `CompressKly.Api.OpenApi.ApiErrorResponse`. */
export type ApiErrorResponse = {
  message?: string | null;
  errors?: Record<string, string[]> | null;
};
