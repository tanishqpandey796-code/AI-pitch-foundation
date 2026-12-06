import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  LayoutDashboard,
  Users,
  ShieldCheck,
  Home,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDisclosure } from '@/hooks/useDisclosure';
import { useClickOutside } from '@/hooks/useClickOutside';

export default function AdminProfileMenu() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const menu = useDisclosure(false);
  const containerRef = useRef(null);

  useClickOutside(containerRef, menu.isOpen, menu.close);

  const adminName = user?.name || 'Platform Admin';
  const initials = adminName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    menu.close();
    await logout();
    navigate('/login');
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={menu.toggle}
        aria-label="Admin profile menu"
        aria-expanded={menu.isOpen}
        className="flex min-h-[44px] items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-left transition-colors hover:bg-background"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
          {initials || 'AD'}
        </span>
        <span className="hidden max-w-[115px] truncate text-sm font-medium text-ink sm:block">
          {adminName}
        </span>
        <ChevronDown
          className="hidden h-4 w-4 text-ink-secondary sm:block"
          aria-hidden="true"
        />
      </button>

      {menu.isOpen && (
        <div
          role="menu"
          className="absolute right-0 z-40 mt-2 w-60 rounded-xl border border-border bg-surface p-1.5 shadow-elevated"
        >
          <div className="border-b border-border px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-ink">
              {adminName}
            </p>
            <p className="truncate text-xs text-ink-secondary">
              {user?.email || 'Administrator'}
            </p>
          </div>

          <div className="py-1">
            <Link
              to="/admin/dashboard"
              onClick={menu.close}
              role="menuitem"
              className="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-background"
            >
              <LayoutDashboard className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
              <span>Analytics Dashboard</span>
            </Link>
            <Link
              to="/admin/workers"
              onClick={menu.close}
              role="menuitem"
              className="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-background"
            >
              <ShieldCheck className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
              <span>Worker Verifications</span>
            </Link>
            <Link
              to="/admin/customers"
              onClick={menu.close}
              role="menuitem"
              className="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-background"
            >
              <Users className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
              <span>Customer Directory</span>
            </Link>
            <Link
              to="/"
              onClick={menu.close}
              role="menuitem"
              className="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-secondary hover:bg-background hover:text-ink"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Public Home</span>
            </Link>
          </div>

          <div className="border-t border-border pt-1">
            <button
              type="button"
              onClick={handleLogout}
              role="menuitem"
              className="flex w-full min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-error hover:bg-error-light"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
