import type { ApiResponse, CreateEventInput, Event, Speaker } from "./types";

// Thin client over our API routes. Every call goes over real HTTP and returns
// the `{ data, meta }` envelope — exactly what the front will get from the
// real backend once the mock routes are swapped out.

async function get<T>(path: string): Promise<ApiResponse<T>> {
  const res = await fetch(path, { headers: { Accept: "application/json" } });
  if (!res.ok) {
    throw new Error(`Request to ${path} failed with ${res.status}`);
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

export async function createEvent(
  input: CreateEventInput,
): Promise<ApiResponse<Event>> {
  const res = await fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(`Request to /api/events failed with ${res.status}`);
  }
  return res.json();
}

export function fetchEvent(idOrSlug: string) {
  return get<Event>(`/api/events/${idOrSlug}`);
}

export function fetchSpeakers(search?: string) {
  const qs = search ? `?search=${encodeURIComponent(search)}` : "";
  return get<Speaker[]>(`/api/speakers${qs}`);
}
