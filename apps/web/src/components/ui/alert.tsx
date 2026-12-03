import { CircleAlert, CircleCheck } from "lucide-react";
import type { ReactNode } from "react";

export function Alert({ tone = "error", children }: { tone?: "error" | "success"; children: ReactNode }) {
  const Icon = tone === "error" ? CircleAlert : CircleCheck;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-2.5 rounded-input border px-3 py-2.5 text-[14px] ${
        tone === "error"
          ? "border-[#FECACA] bg-[#FEF2F2] text-danger-text"
          : "border-[#A7F3D0] bg-[#ECFDF5] text-success-text"
      }`}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}
