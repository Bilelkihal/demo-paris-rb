import type { ApiResponse, Event, EventSchedule, Speaker } from "./types";

// Thin client over our API routes. Every call goes over real HTTP and returns
// the `{ data, meta }` envelope — exactly what the front will get from the
// real backend once the mock routes are swapped out.

export class ApiError extends Error {
  constructor(
    path: string,
    public status: number,
  ) {
    super(`Request to ${path} failed with ${status}`);
  }
}

async function get<T>(path: string): Promise<ApiResponse<T>> {
  const res = await fetch(path, { headers: { Accept: "application/json" } });
  if (!res.ok) {
    throw new ApiError(path, res.status);
  }
  return res.json();
}

export interface EventQuery {
  search?: string;
  status?: string;
  page?: number;
  perPage?: number;
}

export function fetchEvents(query: EventQuery = {}) {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.status && query.status !== "all") params.set("status", query.status);
  if (query.page) params.set("page", String(query.page));
  if (query.perPage) params.set("perPage", String(query.perPage));
  const qs = params.toString();
  return get<Event[]>(`/api/events${qs ? `?${qs}` : ""}`);
}

export function fetchEvent(idOrSlug: string) {
  return get<Event>(`/api/events/${idOrSlug}`);
}

export function fetchSchedule() {
  return get<EventSchedule>("/api/schedule");
}

export function fetchSpeakers(search?: string) {
  const qs = search ? `?search=${encodeURIComponent(search)}` : "";
  return get<Speaker[]>(`/api/speakers${qs}`);
}
