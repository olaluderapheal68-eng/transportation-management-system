import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "error" | "success" | "warning" | "info";

const tones: Record<Tone, { box: string; icon: React.ComponentType<{ className?: string }> }> = {
  error: { box: "border-danger/40 bg-danger-50 text-danger", icon: XCircle },
  success: { box: "border-success/40 bg-success-100 text-success", icon: CheckCircle2 },
  warning: { box: "border-amber/70 bg-amber-50 text-amber-700", icon: AlertTriangle },
  info: { box: "border-brand/30 bg-brand-50 text-brand-700", icon: Info },
};

export function Alert({
  tone = "info",
  title,
  children,
  className,
  action,
}: {
  tone?: Tone;
  title?: string;
  children?: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}) {
  const { box, icon: Icon } = tones[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex gap-3 rounded border px-4 py-3 text-sm", box, className)}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="text-[13.5px] leading-5">{children}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
