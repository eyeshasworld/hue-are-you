"use client";

import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

const fieldBase =
  "w-full rounded-lg border border-line bg-paper/60 px-4 text-ink placeholder:text-ink-soft/70 transition-colors hover:border-ink/40 focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink/30 aria-invalid:border-[#a33a2a]";

interface FieldChrome {
  label: string;
  hint?: string;
  error?: string;
}

function Chrome({ id, label, hint, error, children }: FieldChrome & { id: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-ink">{label}</label>
      {children}
      {error ? (
        <p id={`${id}-msg`} className="text-sm text-[#a33a2a]">{error}</p>
      ) : hint ? (
        <p id={`${id}-msg`} className="text-sm text-ink-soft">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextField({ label, hint, error, className, id, ...rest }: FieldChrome & ComponentProps<"input">) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <Chrome id={fieldId} label={label} hint={hint} error={error}>
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={hint || error ? `${fieldId}-msg` : undefined}
        className={cn(fieldBase, "h-11", className)}
        {...rest}
      />
    </Chrome>
  );
}

export function TextArea({ label, hint, error, className, id, ...rest }: FieldChrome & ComponentProps<"textarea">) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <Chrome id={fieldId} label={label} hint={hint} error={error}>
      <textarea
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={hint || error ? `${fieldId}-msg` : undefined}
        className={cn(fieldBase, "min-h-32 resize-y py-3 leading-relaxed", className)}
        {...rest}
      />
    </Chrome>
  );
}
