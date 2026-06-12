import * as React from "react";
import { cn } from "../../lib/utils";

type CardVariant = "default" | "accent";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
}

export function Card({ className, variant = "default", style, ...props }: CardProps) {
  return (
    <div
      className={cn(variant === "accent" ? "card-accent" : "glass", className)}
      style={{ padding: "24px", ...style }}
      {...props}
    />
  );
}
