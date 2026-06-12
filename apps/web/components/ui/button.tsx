import * as React from "react";
import { cn } from "../../lib/utils";

type ButtonVariant = "gradient" | "secondary" | "ghost" | "primary";
type ButtonSize = "sm" | "md" | "lg";

const variantClass: Record<ButtonVariant, string> = {
  gradient:  "btn btn-gradient",
  primary:   "btn btn-gradient",
  secondary: "btn btn-secondary",
  ghost:     "btn btn-ghost",
};

const sizeClass: Record<ButtonSize, string> = {
  sm: "btn-sm",
  md: "",
  lg: "btn-lg",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({ className, variant = "gradient", size = "md", ...props }: ButtonProps) {
  return (
    <button
      className={cn(variantClass[variant], sizeClass[size], className)}
      {...props}
    />
  );
}
