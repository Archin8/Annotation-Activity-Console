import React from "react";
import clsx from "clsx";

type BadgeVariant =
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "neutral";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  children: React.ReactNode;
}

export function Badge({ variant = "neutral", children, className, ...props }: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold ring-1 ring-inset",
        {
          "bg-red-50 text-red-700 ring-red-600/10": variant === "primary" || variant === "danger",
          "bg-green-50 text-green-700 ring-green-600/20": variant === "success",
          "bg-amber-50 text-amber-800 ring-amber-600/20": variant === "warning",
          "bg-gray-50 text-gray-600 ring-gray-500/10": variant === "neutral",
        },
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
