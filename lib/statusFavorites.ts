import { STATUS_SITES } from "@/lib/statusSites";

export const STATUS_FAVORITES_KEY = "saitodaun_status_favorites";

const validIds = new Set(STATUS_SITES.map((site) => site.id));

export function readStatusFavorites(): string[] {
  try {
    const value = window.localStorage.getItem(STATUS_FAVORITES_KEY);
    if (!value) return [];
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((id): id is string => typeof id === "string" && validIds.has(id)))];
  } catch {
    return [];
  }
}

export function writeStatusFavorites(ids: string[]): void {
  try {
    window.localStorage.setItem(STATUS_FAVORITES_KEY, JSON.stringify(ids));
  } catch {
    // Bookmarking still works for this page view when storage is unavailable.
  }
}
