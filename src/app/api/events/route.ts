import { NextResponse } from "next/server";
import { events } from "@/lib/mock-data";
import type { ApiResponse, Event } from "@/lib/types";

// GET /api/events — list with search + status filter + pagination.
// Mock controller: returns the same `{ data, meta: { pagination } }` envelope
// as the real API. Replace the body with real business logic at handoff.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = (searchParams.get("search") ?? "").trim().toLowerCase();
  const status = searchParams.get("status");
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const perPage = Math.max(1, Number(searchParams.get("perPage") ?? "10") || 10);

  let filtered = [...events].sort((a, b) =>
    a.startDate < b.startDate ? -1 : 1,
  );

  if (status && status !== "all") {
    filtered = filtered.filter((e) => e.status === status);
  }
  if (search) {
    filtered = filtered.filter(
      (e) =>
        e.title.toLowerCase().includes(search) ||
        e.location.toLowerCase().includes(search) ||
        e.track.toLowerCase().includes(search),
    );
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const start = (page - 1) * perPage;
  const data = filtered.slice(start, start + perPage);

  const body: ApiResponse<Event[]> = {
    data,
    meta: {
      pagination: { page, perPage, total, totalPages },
    },
  };

  return NextResponse.json(body);
}
