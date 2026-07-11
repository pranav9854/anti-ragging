import {
  AlertTriangle,
  BarChart3,
  FileText,
  Home,
  LifeBuoy,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  UserCog
} from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { privilegedRoles } from "../lib/constants";
import { Button, LinkButton } from "../components/ui";

const publicLinks = [
  { to: "/", label: "Home", icon: Home },
  { to: "/report", label: "Report", icon: FileText },
  { to: "/track", label: "Track", icon: Search },
  { to: "/support", label: "Support", icon: LifeBuoy },
  { to: "/sos", label: "SOS", icon: AlertTriangle }
];

const staffLinks = [
  { to: "/committee", label: "Dashboard", icon: ShieldCheck },
  { to: "/cases", label: "Cases", icon: FileText },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/admin/users", label: "Admin", icon: UserCog }
];

export function AppShell() {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const isStaff = profile && privilegedRoles.includes(profile.role);
  const links = isStaff ? [...publicLinks, ...staffLinks] : publicLinks;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-campus-900 text-white">
              <ShieldCheck size={22} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-base font-bold text-slate-950">SafeCampus AI</span>
              <span className="hidden text-xs text-slate-500 sm:block">Student safety and anti-ragging</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold ${
                    isActive ? "bg-campus-50 text-campus-700" : "text-slate-600 hover:bg-slate-100"
                  }`
                }
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            {profile ? (
              <>
                <LinkButton to={isStaff ? "/committee" : "/dashboard"} variant="secondary">
                  {profile.fullName}
                </LinkButton>
                <Button variant="ghost" onClick={() => void logout().then(() => navigate("/"))}>
                  <LogOut size={16} aria-hidden="true" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <LinkButton to="/login" variant="secondary">Login</LinkButton>
                <LinkButton to="/register">Register</LinkButton>
              </>
            )}
          </div>
          <button className="rounded-md p-2 text-slate-700 lg:hidden" onClick={() => setOpen((value) => !value)} aria-label="Open navigation">
            <Menu />
          </button>
        </div>
        {open ? (
          <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
            <div className="grid gap-2">
              {links.map(({ to, label }) => (
                <NavLink key={to} to={to} onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
                  {label}
                </NavLink>
              ))}
              {profile ? (
                <Button variant="secondary" onClick={() => void logout().then(() => navigate("/"))}>Logout</Button>
              ) : (
                <LinkButton to="/login" variant="secondary">Login</LinkButton>
              )}
            </div>
          </div>
        ) : null}
      </header>
      <Outlet />
    </div>
  );
}
