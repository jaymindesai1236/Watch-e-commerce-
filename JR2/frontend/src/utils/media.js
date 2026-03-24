const API_ORIGIN = (
  import.meta.env.VITE_API_ORIGIN?.trim() ||
  import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, "")?.trim() ||
  "http://localhost:5000"
).replace(/\/$/, "");
const LOCAL_ASSET_PREFIXES = ["/assets/", "/@fs/", "/src/"];

export const resolveMediaUrl = (path) => {
  if (!path || typeof path !== "string") {
    return "";
  }

  const raw = path.trim();
  if (!raw) {
    return "";
  }

  const normalized = raw.replace(/\\/g, "/");

  if (
    normalized.startsWith("http://") ||
    normalized.startsWith("https://") ||
    normalized.startsWith("data:") ||
    normalized.startsWith("blob:")
  ) {
    return normalized;
  }

  if (LOCAL_ASSET_PREFIXES.some((prefix) => normalized.startsWith(prefix))) {
    return normalized;
  }

  const uploadsFromAbsolutePath = normalized.match(/\/uploads\/([^/?#]+)$/i);
  if (uploadsFromAbsolutePath) {
    return `${API_ORIGIN}/uploads/${uploadsFromAbsolutePath[1]}`;
  }

  if (normalized.startsWith("uploads/")) {
    return `${API_ORIGIN}/${normalized}`;
  }

  return `${API_ORIGIN}${normalized.startsWith("/") ? normalized : `/${normalized}`}`;
};
