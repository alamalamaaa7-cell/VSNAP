"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** Tombol serbaguna dengan variant gradient dan ghost. */
export const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" }>(
  ({ className, variant = "primary", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition duration-200 hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100",
        variant === "primary" && "bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 text-black shadow-glow hover:shadow-xl",
        variant === "ghost" && "bg-white/5 text-white/75 hover:bg-white/10 hover:text-white",
        variant === "danger" && "bg-red-500/15 text-red-300 hover:bg-red-500/25",
        className
      )}
      {...props}
    />
  )
);
Button.displayName = "Button";

/** Kontainer glass untuk menyatukan informasi terkait. */
export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("glass-panel rounded-4xl", className)} {...props} />;
}

/** Input dengan gaya fokus aksen SnapLam. */
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-12 w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-4 focus:ring-amber-300/10",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

/** Textarea glass untuk pesan atau broadcast. */
export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "min-h-28 w-full resize-none rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-4 focus:ring-amber-300/10",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";

/** Label aksesibel untuk field form. */
export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-white/45", className)} {...props} />;
}