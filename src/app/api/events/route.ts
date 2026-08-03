import { NextResponse } from "next/server";
import { events } from "@/lib/mock-data";
import type {
  ApiResponse,
  CreateEventInput,
  Event,
  EventFormat,
  EventStatus,
} from "@/lib/types";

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

const STATUSES: EventStatus[] = ["upcoming", "live", "ended", "draft"];
const FORMATS: EventFormat[] = ["in_person", "online", "hybrid"];

/** Kebab-case a title into a URL slug, keeping it unique against existing events. */
function slugify(title: string): string {
  const base =
    title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "event";
  let slug = base;
  let n = 2;
  while (events.some((e) => e.slug === slug)) {
    slug = `${base}-${n++}`;
  }
  return slug;
}

// POST /api/events — create an event from the form payload.
// Mock controller: validates, assigns server-owned fields, and prepends to the
// in-memory store. Swap the body for real persistence at handoff.
export async function POST(request: Request) {
  let input: Partial<CreateEventInput>;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const title = (input.title ?? "").trim();
  const track = (input.track ?? "").trim();
  const startDate = input.startDate ?? "";
  const endDate = input.endDate ?? "";

  const errors: Record<string, string> = {};
  if (!title) errors.title = "Title is required.";
  if (!track) errors.track = "Track is required.";
  if (!startDate) errors.startDate = "Start date is required.";
  if (!endDate) errors.endDate = "End date is required.";
  if (startDate && endDate && endDate < startDate) {
    errors.endDate = "End date must not precede the start date.";
  }
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: "Validation failed.", errors }, { status: 400 });
  }

  const status: EventStatus = STATUSES.includes(input.status as EventStatus)
    ? (input.status as EventStatus)
    : "draft";
  const format: EventFormat = FORMATS.includes(input.format as EventFormat)
    ? (input.format as EventFormat)
    : "hybrid";
  const capacity = Math.max(0, Math.floor(Number(input.capacity) || 0));

  const slug = slugify(title);
  const event: Event = {
    id: `evt_${slug.replace(/-/g, "_")}`,
    slug,
    title,
    description: (input.description ?? "").trim(),
    status,
    format,
    track,
    location: (input.location ?? "").trim() || (format === "online" ? "Online" : "TBA"),
    startDate,
    endDate,
    registered: 0,
    capacity,
    // Cycle the categorical accent so new tickets stay visually distinct.
    accent: (events.length % 5) + 1,
    speakerIds: [],
  };

  events.unshift(event);

  const body: ApiResponse<Event> = { data: event, meta: {} };
  return NextResponse.json(body, { status: 201 });
}
