import { API_BASE_URL } from "../services/api";

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function resolveImageUrl(photo: string | null | undefined): string | null {
  if (!photo) return null;
  if (/^(https?:|data:|blob:)/i.test(photo)) return photo;
  const origin = API_BASE_URL.replace(/\/api\/?$/, "");
  const cleaned = photo.replace(/^\/+/, "");
  if (cleaned.startsWith("images/")) return `${origin}/${cleaned}`;
  return `${origin}/images/${cleaned}`;
}
