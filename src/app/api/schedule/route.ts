import { NextResponse } from "next/server";
import { events, schedules } from "@/lib/mock-data";
import type { ApiResponse, EventSchedule } from "@/lib/types";

// GET /api/schedule — the published agenda of the flagship upcoming event
// (the earliest upcoming event that has a schedule). Mock controller:
// returns the same `{ data, meta }` envelope as the real API.
export async function GET() {
  const flagship = [...events]
    .filter((e) => e.status === "upcoming" && schedules[e.id])
    .sort((a, b) => (a.startDate < b.startDate ? -1 : 1))[0];

  if (!flagship) {
    return NextResponse.json({ error: "No schedule published" }, { status: 404 });
  }

  const body: ApiResponse<EventSchedule> = {
    data: { event: flagship, ...schedules[flagship.id] },
    meta: {},
  };

  return NextResponse.json(body);
}
