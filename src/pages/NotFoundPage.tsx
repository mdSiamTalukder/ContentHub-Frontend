import { ArrowLeft, SearchX } from "lucide-react";
import PrimaryButton from "../components/ui/PrimaryButton";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-page px-5 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-maroon text-white">
        <SearchX size={26} />
      </span>
      <p className="mt-6 text-sm font-semibold uppercase tracking-wide text-slate-400">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
        The page you are looking for does not exist or has been moved.
      </p>
      <div className="mt-7">
        <PrimaryButton to="/dashboard">
          <ArrowLeft size={16} />
          Back to dashboard
        </PrimaryButton>
      </div>
    </div>
  );
}
