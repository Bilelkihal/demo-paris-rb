import { NextResponse } from "next/server";
import { events } from "@/lib/mock-data";
import type { ApiResponse, Event } from "@/lib/types";

// GET /api/events/:id — accepts either the id or the slug.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const event = events.find((e) => e.id === id || e.slug === id);

  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const body: ApiResponse<Event> = { data: event, meta: {} };
  return NextResponse.json(body);
}
