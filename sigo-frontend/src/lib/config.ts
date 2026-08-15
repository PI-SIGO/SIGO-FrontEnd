export const BACKEND_API_BASE_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/+$/, "") ??
  "https://localhost:7241/api/v1";

export function buildBackendUrl(path: string) {
  const cleanedPath = path.replace(/^\/+/, "");

  return `${BACKEND_API_BASE_URL}/${cleanedPath}`;
}

export function buildServerBackendUrl(path: string) {
  return buildBackendUrl(path);
}
