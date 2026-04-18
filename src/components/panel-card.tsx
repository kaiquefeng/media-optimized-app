import type { ReactNode } from "react";

type PanelCardProps = {
  children: ReactNode;
  className?: string;
};

export function PanelCard({ children, className = "" }: PanelCardProps) {
  return <section className={`rounded-xl border border-slate-200 bg-slate-50/70 p-4 ${className}`}>{children}</section>;
}
