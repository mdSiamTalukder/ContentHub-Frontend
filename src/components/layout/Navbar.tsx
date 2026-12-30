import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Bell, ChevronDown, LogOut, Menu, Newspaper, Settings, UserRound } from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { getPageTitle } from "../../utils/routeTitles";
import { resolveImageUrl } from "../../utils/format";
import Avatar from "../ui/Avatar";

interface NavbarProps {
  onMenuClick: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const title = getPageTitle(location.pathname);

  useEffect(() => {
    const active = document.activeElement as HTMLElement | null;
    if (active && typeof active.blur === "function") {
      active.blur();
    }
  }, [location.pathname]);

  const displayName = user?.username ?? "Account";
  const avatarSrc = user?.profile ? resolveImageUrl(user.profile) : null;

  return (
    <header className="fixed inset-x-0 top-0 z-30 h-16 bg-maroon text-white">
      <div className="flex h-full items-center justify-between gap-3 px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Toggle navigation menu"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/85 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <Menu size={20} />
          </button>

          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10">
              <Newspaper size={17} />
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[15px] font-semibold">ContentHub</p>
              <p className="hidden truncate text-xs text-white/60 sm:block">{title}</p>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            aria-label="Notifications"
            className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-white/85 hover:bg-white/10 hover:text-white"
          >
            <Bell size={19} />
            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full border border-maroon bg-white" />
          </button>

          <div className="dropdown dropdown-end dropdown-bottom">
            <div
              tabIndex={0}
              role="button"
              className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/10"
            >
              <Avatar name={displayName} src={avatarSrc} size="sm" tone="light" />
              <span className="hidden max-w-[120px] truncate text-sm font-medium sm:block">
                {displayName}
              </span>
              <ChevronDown size={15} className="text-white/70" />
            </div>
            <div
              tabIndex={0}
              className="dropdown-content z-50 mt-2 w-60 rounded-lg border border-line bg-white p-1.5 focus:outline-none"
            >
              <div className="border-b border-line px-3 py-2.5">
                <p className="truncate text-sm font-semibold text-slate-900">{displayName}</p>
                <p className="truncate text-xs text-slate-500">
                  {user?.email ?? "Signed in"}
                </p>
              </div>
              <Link
                to="/profile"
                className="mt-1.5 flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-page"
              >
                <UserRound size={16} />
                Profile
              </Link>
              <Link
                to="/settings"
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-page"
              >
                <Settings size={16} />
                Settings
              </Link>
              <button
                type="button"
                onClick={logout}
                className="mt-1.5 flex w-full cursor-pointer items-center gap-2.5 rounded-lg border-t border-line px-3 py-2.5 pt-3 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
