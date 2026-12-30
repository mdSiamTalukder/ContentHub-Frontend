import { NavLink, useLocation } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import {
  FilePlus2,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Settings,
  Tags,
  UserRound,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { cx } from "../../utils/cx";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

const menuItems: NavItem[] = [
  { to: "/", label: "Explore Posts", icon: Globe },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/posts", label: "All Posts", icon: FileText },
  { to: "/posts/create", label: "Create Post", icon: FilePlus2 },
  { to: "/categories", label: "Categories", icon: Tags },
  { to: "/users", label: "Users", icon: Users },
];

const accountItems: NavItem[] = [
  { to: "/profile", label: "Profile", icon: UserRound },
  { to: "/settings", label: "Settings", icon: Settings },
];

function isItemActive(item: NavItem, pathname: string): boolean {
  if (item.to === "/posts") {
    return pathname.startsWith("/posts") && !pathname.startsWith("/posts/create");
  }
  return pathname === item.to;
}

function itemClasses(active: boolean): string {
  return cx(
    "flex cursor-pointer items-center gap-3 border-l-[3px] px-3 py-2.5 text-sm",
    active
      ? "border-brand bg-brand/10 font-semibold text-brand"
      : "border-transparent font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900",
  );
}

function renderItems(items: NavItem[], pathname: string, onClose: () => void) {
  return items.map((item) => {
    const Icon = item.icon;
    const active = isItemActive(item, pathname);
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.to === "/"}
        onClick={onClose}
        className={itemClasses(active)}
        aria-current={active ? "page" : undefined}
      >
        <Icon size={18} className="shrink-0" />
        <span>{item.label}</span>
      </NavLink>
    );
  });
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { logout } = useAuth();
  const location = useLocation();

  return (
    <aside
      className={cx(
        "fixed bottom-0 left-0 top-16 z-40 w-64 flex-col border-r border-line bg-side lg:flex",
        open ? "flex" : "hidden",
      )}
    >
      <nav className="flex-1 overflow-y-auto px-3 py-5">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Menu
        </p>
        <div className="flex flex-col gap-1">
          {renderItems(menuItems, location.pathname, onClose)}
        </div>

        <p className="px-3 pb-2 pt-6 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Account
        </p>
        <div className="flex flex-col gap-1">
          {renderItems(accountItems, location.pathname, onClose)}
        </div>
      </nav>

      <div className="border-t border-line p-3">
        <button
          type="button"
          onClick={logout}
          className="flex w-full cursor-pointer items-center gap-3 border-l-[3px] border-transparent px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <LogOut size={18} className="shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
