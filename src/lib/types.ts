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

export type SessionKind = "talk" | "keynote" | "break";

export interface ScheduleTrack {
  id: string;
  name: string;
  /** 1-5, maps to the shadcn --chart-N tokens for the track accent. */
  accent: number;
}

export interface ScheduleSession {
  id: string;
  /** 1-based conference day this session belongs to. */
  day: number;
  title: string;
  description: string;
  kind: SessionKind;
  /** null for sessions that span every track (keynotes, breaks). */
  trackId: string | null;
  stage: string;
  /** Venue-local time, "HH:mm" on a 15-minute grid. */
  start: string;
  end: string;
  speakerIds: string[];
}

/** The published agenda of one event — what /api/schedule returns. */
export interface EventSchedule {
  event: Event;
  /** ISO dates, one per conference day, in order. */
  days: string[];
  tracks: ScheduleTrack[];
  sessions: ScheduleSession[];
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
