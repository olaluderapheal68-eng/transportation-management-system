import { cn } from "@/lib/utils";

type Tone = "neutral" | "brand" | "amber" | "danger" | "success";

const tones: Record<Tone, string> = {
  neutral: "bg-paper-200 text-ink-soft",
  brand: "bg-brand-100 text-brand-700",
  amber: "bg-amber-100 text-amber-700",
  danger: "bg-danger-100 text-danger",
  success: "bg-success-100 text-success",
};

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-semibold", tones[tone])}>
      {children}
    </span>
  );
}

const STATUS_MAP: Record<string, { tone: Tone; label: string }> = {
  pending: { tone: "amber", label: "Pending review" },
  approved: { tone: "success", label: "Approved" },
  rejected: { tone: "danger", label: "Rejected" },
  missing: { tone: "neutral", label: "Not submitted" },
  online: { tone: "success", label: "Online" },
  offline: { tone: "neutral", label: "Offline" },
  busy: { tone: "amber", label: "Busy" },
};

export function StatusBadge({ status }: { status: string }) {
  const entry = STATUS_MAP[status] ?? { tone: "neutral" as Tone, label: status };
  return <Badge tone={entry.tone}>{entry.label}</Badge>;
}
