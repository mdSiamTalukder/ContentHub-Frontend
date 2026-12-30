import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cx } from "../../utils/cx";

type Variant = "default" | "outline" | "danger";

interface SecondaryButtonProps {
  children: ReactNode;
  to?: string;
  type?: "button" | "submit" | "reset";
  variant?: Variant;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
}

const variantClasses: Record<Variant, string> = {
  default: "bg-deep text-white hover:bg-deep-dark",
  outline: "border border-line bg-white text-slate-700 hover:bg-page",
  danger: "border border-red-200 bg-white text-red-600 hover:bg-red-50",
};

const baseClasses =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-60";

export default function SecondaryButton({
  children,
  to,
  type = "button",
  variant = "default",
  disabled = false,
  onClick,
  className,
  ariaLabel,
}: SecondaryButtonProps) {
  const classes = cx(baseClasses, variantClasses[variant], className);

  if (to) {
    return (
      <Link to={to} className={classes} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
