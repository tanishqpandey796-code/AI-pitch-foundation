import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  UserCircle,
  CalendarCheck,
  Home,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCustomer } from '@/context/CustomerContext';
import { useDisclosure } from '@/hooks/useDisclosure';
import { useClickOutside } from '@/hooks/useClickOutside';

/**
 * Customer avatar trigger and dropdown menu wired to real AuthContext & CustomerContext.
 */
export default function CustomerProfileMenu() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { profile } = useCustomer();
  const menu = useDisclosure(false);
  const containerRef = useRef(null);

  useClickOutside(containerRef, menu.isOpen, menu.close);

  const displayName = profile?.name || user?.name || 'Customer';
  const displayEmail = profile?.email || user?.email || '';

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const handleLogout = async () => {
    menu.close();
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={menu.toggle}
        aria-label="Customer profile menu"
        aria-expanded={menu.isOpen}
        className="flex min-h-[44px] items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-left transition-colors hover:bg-background"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white">
          {initials}
        </span>
        <span className="hidden max-w-[110px] truncate text-sm font-medium text-ink sm:block">
          {displayName}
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
              {displayName}
            </p>
            <p className="truncate text-xs text-ink-secondary">
              {displayEmail}
            </p>
          </div>

          <div className="py-1">
            <Link
              to="/customer/profile"
              onClick={menu.close}
              role="menuitem"
              className="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-background"
            >
              <UserCircle className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
              <span>My Profile</span>
            </Link>
            <Link
              to="/customer/bookings"
              onClick={menu.close}
              role="menuitem"
              className="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-background"
            >
              <CalendarCheck className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
              <span>My Bookings</span>
            </Link>
          </div>

          <div className="border-t border-border pt-1">
            <Link
              to="/"
              onClick={menu.close}
              role="menuitem"
              className="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-secondary hover:bg-background hover:text-ink"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Public Home</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              role="menuitem"
              className="flex min-h-[40px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-error hover:bg-error-light"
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
