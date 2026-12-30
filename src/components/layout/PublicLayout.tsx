import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Newspaper } from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { cx } from "../../utils/cx";

export default function PublicLayout() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-page">
      <header className="fixed inset-x-0 top-0 z-30 h-16 bg-maroon text-white">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <NavLink
              to="/"
              className="flex min-w-0 items-center gap-2.5 rounded-lg px-1 py-1.5 hover:bg-white/10"
              aria-label="ContentHub home"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10">
                <Newspaper size={17} />
              </span>
              <span className="truncate text-[15px] font-semibold">ContentHub</span>
            </NavLink>

            <NavLink
              to="/"
              className={cx(
                "hidden rounded-lg px-3 py-2 text-sm font-medium sm:inline-flex",
                location.pathname === "/"
                  ? "bg-white/10 text-white"
                  : "text-white/80 hover:bg-white/10 hover:text-white",
              )}
            >
              Explore Posts
            </NavLink>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {isAuthenticated ? (
              <NavLink
                to="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
              >
                Dashboard
              </NavLink>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className="inline-flex items-center justify-center rounded-lg px-3 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                >
                  Log in
                </NavLink>
                <NavLink
                  to="/signup"
                  className="inline-flex items-center justify-center rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-maroon hover:bg-white/90"
                >
                  Sign up
                </NavLink>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="pt-16">
        <main className="min-h-[calc(100vh-4rem)] px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
