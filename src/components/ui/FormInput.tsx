import type { InputHTMLAttributes, ReactNode } from "react";
import { cx } from "../../utils/cx";

interface FormInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "className"> {
  label: string;
  id: string;
  error?: string | null;
  hint?: string;
  trailing?: ReactNode;
}

export default function FormInput({
  label,
  id,
  error,
  hint,
  trailing,
  type = "text",
  required,
  ...rest
}: FormInputProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      <div className="relative">
        <input
          id={id}
          type={type}
          required={required}
          aria-invalid={Boolean(error) || undefined}
          className={cx(
            "w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand/25",
            error ? "border-red-400 focus:border-red-500" : "border-line focus:border-brand",
            trailing ? "pr-12" : null,
          )}
          {...rest}
        />
        {trailing && (
          <span className="absolute inset-y-0 right-0 flex w-11 items-center justify-center">
            {trailing}
          </span>
        )}
      </div>
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}
