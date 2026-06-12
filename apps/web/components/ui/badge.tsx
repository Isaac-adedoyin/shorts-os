import * as React from "react";
import { cn } from "../../lib/utils";

type BadgeVariant = "default" | "indigo" | "violet" | "sky" | "teal" | "success" | "warning" | "danger";

const variantClass: Record<BadgeVariant, string> = {
  default:  "badge-default",
  indigo:   "badge-indigo",
  violet:   "badge-violet",
  sky:      "badge-sky",
  teal:     "badge-teal",
  success:  "status-completed",
  warning:  "status-queued",
  danger:   "status-failed",
};

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        variantClass[variant],
        className
      )}
      {...props}
    />
  );
}

/** Convenience: pick a badge variant based on a niche string */
export function nicheBadgeVariant(niche: string | null | undefined): BadgeVariant {
  const n = (niche ?? "").toLowerCase();
  if (n.includes("ai") || n.includes("ml") || n.includes("llm")) return "indigo";
  if (n.includes("saas") || n.includes("software") || n.includes("product")) return "violet";
  if (n.includes("creator") || n.includes("content") || n.includes("media")) return "sky";
  if (n.includes("health") || n.includes("fitness") || n.includes("finance")) return "teal";
  return "default";
}

/** Convenience: pick a badge variant based on a render status string */
export function statusBadgeVariant(status: string): BadgeVariant {
  if (status === "completed") return "success";
  if (status === "failed") return "danger";
  if (status === "queued" || status === "pending") return "warning";
  return "indigo";
}
