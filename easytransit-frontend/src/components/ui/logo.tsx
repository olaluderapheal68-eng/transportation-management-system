import { cn } from "@/lib/utils";

type Variant = "wordmark" | "full" | "icon";

const SIZES: Record<Variant, { width: number; height: number; file: string }> = {
  wordmark: { width: 561, height: 100, file: "logo-wordmark" },
  full: { width: 561, height: 136, file: "logo-full" },
  icon: { width: 134, height: 136, file: "logo-icon" },
};

/**
 * EasyTransit logo. Use tone="light" on dark backgrounds. Size it with a height
 * class such as h-8; the width follows from the image proportions.
 */
export function Logo({
  className,
  tone = "dark",
  variant = "wordmark",
}: {
  className?: string;
  tone?: "dark" | "light";
  variant?: Variant;
}) {
  const { width, height, file } = SIZES[variant];

  return (
    <img
      src={`/brand/${file}${tone === "light" ? "-light" : ""}.png`}
      width={width}
      height={height}
      alt="EasyTransit"
      className={cn("h-9 w-auto", className)}
    />
  );
}
