"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Loader2, Plus } from "lucide-react";
import { createEvent } from "@/lib/api";
import type { CreateEventInput, EventFormat, EventStatus } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const FORMATS: EventFormat[] = ["in_person", "online", "hybrid"];
const STATUSES: EventStatus[] = ["draft", "upcoming", "live", "ended"];

type Errors = Partial<Record<"title" | "track" | "startDate" | "endDate", string>>;

const emptyForm = {
  title: "",
  track: "",
  description: "",
  format: "hybrid" as EventFormat,
  status: "draft" as EventStatus,
  location: "",
  startDate: "",
  endDate: "",
  capacity: "",
};

export function CreateEventDialog({ onCreated }: { onCreated?: () => void }) {
  const tEvents = useTranslations("events");
  const t = useTranslations("events.create");
  const tFormat = useTranslations("events.format");
  const tStatus = useTranslations("events.status");

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  const set = <K extends keyof typeof emptyForm>(
    key: K,
    value: (typeof emptyForm)[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key in errors) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const formatItems = Object.fromEntries(
    FORMATS.map((f) => [f, tFormat(f)]),
  ) as Record<string, string>;
  const statusItems = Object.fromEntries(
    STATUSES.map((s) => [s, tStatus(s)]),
  ) as Record<string, string>;

  const validate = (): Errors => {
    const next: Errors = {};
    if (!form.title.trim()) next.title = t("errors.title");
    if (!form.track.trim()) next.track = t("errors.track");
    if (!form.startDate) next.startDate = t("errors.startDate");
    if (!form.endDate) next.endDate = t("errors.endDate");
    else if (form.startDate && form.endDate < form.startDate)
      next.endDate = t("errors.dateOrder");
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate();
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }

    const payload: CreateEventInput = {
      title: form.title.trim(),
      description: form.description.trim(),
      status: form.status,
      format: form.format,
      track: form.track.trim(),
      location: form.location.trim(),
      startDate: new Date(`${form.startDate}T09:00:00.000Z`).toISOString(),
      endDate: new Date(`${form.endDate}T18:00:00.000Z`).toISOString(),
      capacity: Number(form.capacity) || 0,
    };

    setSubmitting(true);
    try {
      const res = await createEvent(payload);
      toast.success(t("success", { title: res.data.title }));
      setForm(emptyForm);
      setErrors({});
      setOpen(false);
      onCreated?.();
    } catch {
      toast.error(t("error"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setForm(emptyForm);
          setErrors({});
        }
      }}
    >
      <DialogTrigger render={<Button />}>
        <Plus className="size-4" />
        {tEvents("new")}
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-bold">
            {t("title")}
          </DialogTitle>
          <DialogDescription className="font-serif text-[0.95rem] italic">
            {t("description")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <Field label={t("fields.title")} htmlFor="event-title" error={errors.title}>
            <Input
              id="event-title"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder={t("fields.titlePlaceholder")}
              aria-invalid={Boolean(errors.title)}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("fields.track")} htmlFor="event-track" error={errors.track}>
              <Input
                id="event-track"
                value={form.track}
                onChange={(e) => set("track", e.target.value)}
                placeholder={t("fields.trackPlaceholder")}
                aria-invalid={Boolean(errors.track)}
              />
            </Field>
            <Field label={t("fields.location")} htmlFor="event-location">
              <Input
                id="event-location"
                value={form.location}
                onChange={(e) => set("location", e.target.value)}
                placeholder={t("fields.locationPlaceholder")}
              />
            </Field>
          </div>

          <Field
            label={t("fields.description")}
            htmlFor="event-description"
          >
            <Textarea
              id="event-description"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder={t("fields.descriptionPlaceholder")}
              rows={3}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("fields.format")}>
              <Select
                items={formatItems}
                value={form.format}
                onValueChange={(v) => set("format", v as EventFormat)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FORMATS.map((f) => (
                    <SelectItem key={f} value={f}>
                      {tFormat(f)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label={t("fields.status")}>
              <Select
                items={statusItems}
                value={form.status}
                onValueChange={(v) => set("status", v as EventStatus)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {tStatus(s)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field
              label={t("fields.startDate")}
              htmlFor="event-start"
              error={errors.startDate}
            >
              <Input
                id="event-start"
                type="date"
                value={form.startDate}
                onChange={(e) => set("startDate", e.target.value)}
                aria-invalid={Boolean(errors.startDate)}
              />
            </Field>
            <Field
              label={t("fields.endDate")}
              htmlFor="event-end"
              error={errors.endDate}
            >
              <Input
                id="event-end"
                type="date"
                value={form.endDate}
                onChange={(e) => set("endDate", e.target.value)}
                aria-invalid={Boolean(errors.endDate)}
              />
            </Field>
            <Field label={t("fields.capacity")} htmlFor="event-capacity">
              <Input
                id="event-capacity"
                type="number"
                min={0}
                value={form.capacity}
                onChange={(e) => set("capacity", e.target.value)}
                placeholder={t("fields.capacityPlaceholder")}
              />
            </Field>
          </div>

          <DialogFooter className="mt-2">
            <DialogClose
              render={<Button type="button" variant="outline" />}
              disabled={submitting}
            >
              {t("cancel")}
            </DialogClose>
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {t("submitting")}
                </>
              ) : (
                t("submit")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Label + control + inline error, in the DevConf editorial voice. */
function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={htmlFor} className="label text-muted-foreground">
        {label}
      </Label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
