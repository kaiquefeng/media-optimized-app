import type { ReactNode } from "react";

type ActionButtonProps = {
  children: ReactNode;
  onClick: () => void;
  variant?: "default" | "primary";
};

export function ActionButton({ children, onClick, variant = "default" }: ActionButtonProps) {
  const baseClass = "rounded-lg px-4 py-2 text-sm font-medium transition";
  const variantClass =
    variant === "primary"
      ? "border border-brand-600 bg-brand-500 text-white hover:bg-brand-600"
      : "border border-slate-300 bg-white text-slate-700 hover:border-brand-500 hover:text-brand-600";

  return (
    <button onClick={onClick} className={`${baseClass} ${variantClass}`}>
      {children}
    </button>
  );
}
