import Link from "next/link";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type StopState = "done" | "current" | "upcoming" | "problem";

export interface Stop {
  title: string;
  detail: string;
  state: StopState;
  action?: { href: string; label: string };
}

/**
 * The verification progress drawn as a transit line: each requirement is a
 * stop, and the line fills in as the driver moves toward being approved.
 */
export function VerificationLine({ stops }: { stops: Stop[] }) {
  return (
    <ol className="relative">
      {stops.map((stop, index) => {
        const last = index === stops.length - 1;
        const lineDone = stop.state === "done";

        return (
          <li key={stop.title} className="relative flex gap-4 pb-6 last:pb-0">
            {!last && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute left-[13px] top-7 h-[calc(100%-1.25rem)] w-[3px] rounded-full",
                  lineDone ? "bg-brand" : "bg-paper-300",
                )}
              />
            )}
            <span
              aria-hidden="true"
              className={cn(
                "relative z-10 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[3px]",
                stop.state === "done" && "border-brand bg-brand text-white",
                stop.state === "current" && "border-amber bg-white",
                stop.state === "upcoming" && "border-paper-400 bg-white",
                stop.state === "problem" && "border-danger bg-danger text-white",
              )}
            >
              {stop.state === "done" && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              {stop.state === "problem" && <X className="h-3.5 w-3.5" strokeWidth={3} />}
              {stop.state === "current" && <span className="h-2 w-2 rounded-full bg-amber" />}
            </span>
            <div className="min-w-0 flex-1">
              <p
                className={cn(
                  "font-heading text-[15px] font-bold",
                  stop.state === "upcoming" ? "text-ink-faint" : "text-night",
                )}
              >
                {stop.title}
                <span className="sr-only">
                  {" "}
                  {stop.state === "done"
                    ? "(complete)"
                    : stop.state === "current"
                      ? "(in progress)"
                      : stop.state === "problem"
                        ? "(needs attention)"
                        : "(not started)"}
                </span>
              </p>
              <p className="mt-0.5 text-sm text-ink-soft">{stop.detail}</p>
              {stop.action && (
                <Link href={stop.action.href} className="mt-1.5 inline-block text-sm font-semibold text-brand hover:underline">
                  {stop.action.label}
                </Link>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
