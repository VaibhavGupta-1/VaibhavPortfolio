import * as React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "outline" | "destructive" | "accent";
}

export function Badge({ className = "", variant = "default", ...props }: BadgeProps) {
  const baseStyle =
    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2";

  const variants = {
    default: "border-transparent bg-zinc-900 text-zinc-50 hover:bg-zinc-800",
    secondary: "border-transparent bg-zinc-800 text-zinc-100 hover:bg-zinc-700",
    outline: "border-zinc-800 text-zinc-400 bg-transparent",
    destructive: "border-transparent bg-red-900/20 text-red-400 hover:bg-red-900/30",
    accent:
      "border-[rgba(167,139,250,0.2)] bg-purple-950/20 text-purple-300 hover:bg-purple-950/30",
  };

  const variantStyle = variants[variant] || variants.default;

  return (
    <div
      className={`${baseStyle} ${variantStyle} ${className}`}
      {...props}
    />
  );
}
