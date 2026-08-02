import { NextResponse } from "next/server";
import { speakers } from "@/lib/mock-data";
import type { ApiResponse, Speaker } from "@/lib/types";

// GET /api/speakers — full list with optional search.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = (searchParams.get("search") ?? "").trim().toLowerCase();

  let data = [...speakers].sort((a, b) => a.name.localeCompare(b.name));

  if (search) {
    data = data.filter(
      (s) =>
        s.name.toLowerCase().includes(search) ||
        s.company.toLowerCase().includes(search) ||
        s.topics.some((t) => t.toLowerCase().includes(search)),
    );
  }

  const body: ApiResponse<Speaker[]> = {
    data,
    meta: { pagination: { page: 1, perPage: data.length, total: data.length, totalPages: 1 } },
  };
  return NextResponse.json(body);
}
