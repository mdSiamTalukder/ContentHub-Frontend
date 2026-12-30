import type { ReactNode } from "react";
import { Check, Newspaper } from "lucide-react";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

const features = [
  "Create and manage posts from one place",
  "Organize content with categories",
  "Keep your team and settings in order",
];

export default function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-maroon px-10 py-10 text-white lg:flex xl:px-14">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/10">
            <Newspaper size={21} />
          </span>
          <div className="leading-tight">
            <p className="text-base font-semibold">ContentHub</p>
            <p className="text-sm text-white/60">Admin Dashboard</p>
          </div>
        </div>

        <div className="max-w-md">
          <h2 className="text-3xl font-semibold leading-snug">
            Manage your content in one clean workspace.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/70">
            A focused admin experience for publishing posts, organizing categories, and
            managing the people behind your content.
          </p>
          <ul className="mt-8 space-y-3.5">
            {features.map((feature) => (
              <li key={feature} className="flex items-start gap-3 text-sm text-white/85">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10">
                  <Check size={12} />
                </span>
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-white/50">© 2026 ContentHub. All rights reserved.</p>
      </section>

      <section className="flex min-h-screen flex-col justify-center px-5 py-10 sm:px-10 lg:px-14 xl:px-20">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-9 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-maroon text-white">
              <Newspaper size={19} />
            </span>
            <div className="leading-tight">
              <p className="text-base font-semibold text-slate-900">ContentHub</p>
              <p className="text-xs text-slate-500">Admin Dashboard</p>
            </div>
          </div>

          <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{subtitle}</p>

          <div className="mt-8">{children}</div>

          <div className="mt-7 border-t border-line pt-5 text-center text-sm text-slate-500">
            {footer}
          </div>
        </div>
      </section>
    </div>
  );
}
