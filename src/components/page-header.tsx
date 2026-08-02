import { MonoLabel } from "@/components/ticket";

export function PageHeader({
  kicker,
  title,
  subtitle,
  actions,
}: {
  kicker?: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-10 flex flex-col gap-5 border-b border-ticket-line pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        {kicker ? <MonoLabel>{kicker}</MonoLabel> : null}
        <h1 className="font-display text-4xl font-extrabold leading-[0.95] tracking-tight md:text-5xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="max-w-prose font-serif text-lg text-muted-foreground italic">
            {subtitle}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}
