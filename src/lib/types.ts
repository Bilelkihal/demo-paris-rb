export type EventStatus = "upcoming" | "live" | "ended" | "draft";
export type EventFormat = "in_person" | "online" | "hybrid";

export interface Speaker {
  id: string;
  name: string;
  role: string;
  company: string;
  bio: string;
  topics: string[];
  /** 1-5, maps to the shadcn --chart-N tokens for the avatar fallback. */
  accent: number;
}

export interface Event {
  id: string;
  slug: string;
  title: string;
  description: string;
  status: EventStatus;
  format: EventFormat;
  track: string;
  location: string;
  startDate: string; // ISO
  endDate: string; // ISO
  registered: number;
  capacity: number;
  /** 1-5, maps to the shadcn --chart-N tokens for the cover gradient. */
  accent: number;
  speakerIds: string[];
}

/** Payload accepted by POST /api/events. The server fills in id, slug, accent,
 *  registered and speakerIds — the rest comes from the create form. */
export interface CreateEventInput {
  title: string;
  description: string;
  status: EventStatus;
  format: EventFormat;
  track: string;
  location: string;
  startDate: string; // ISO
  endDate: string; // ISO
  capacity: number;
}

/** The response envelope every API route returns — mirrors our production API. */
export interface Pagination {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  data: T;
  meta: {
    pagination?: Pagination;
  };
}
