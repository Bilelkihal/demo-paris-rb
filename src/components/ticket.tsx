import { cn } from "@/lib/utils";

/** Stamped ticket / conference-badge container: ink outline, sharp corners. */
export function Ticket({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div className={cn("ticket", className)} {...props}>
      {children}
    </div>
  );
}

/** Perforated tear-line with punched notches. Place inside a <Ticket>. */
export function Perforation({ className }: { className?: string }) {
  return <div className={cn("ticket-perf", className)} aria-hidden />;
}

/** Monospace, uppercase, tracked micro-label — the badge voice. */
export function MonoLabel({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span className={cn("label text-muted-foreground", className)} {...props}>
      {children}
    </span>
  );
}
