import type { InputHTMLAttributes, ReactNode } from "react";

export function Checkbox({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-[14px] text-ink select-none">
      <input type="checkbox" {...props} className="size-4 rounded border-line accent-brand" />
      {label}
    </label>
  );
}
