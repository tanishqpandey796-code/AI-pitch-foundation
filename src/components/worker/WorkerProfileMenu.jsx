import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, UserCheck, CalendarClock, LogOut, Home } from 'lucide-react';
import { useWorker } from '@/context/WorkerContext';
import { useAuth } from '@/context/AuthContext';
import { useDisclosure } from '@/hooks/useDisclosure';
import { useClickOutside } from '@/hooks/useClickOutside';
import { buildInitialsAvatar } from '@/utils/avatars';

export default function WorkerProfileMenu() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { profile, isAvailable } = useWorker();
  const menu = useDisclosure(false);
  const containerRef = useRef(null);

  useClickOutside(containerRef, menu.isOpen, menu.close);

  const displayName = profile?.user?.name || user?.name || 'Worker';
  const avatarUrl =
    profile?.user?.avatarUrl ||
    user?.avatarUrl ||
    buildInitialsAvatar(displayName, '#E6F8F6', '#0D9488');
  const profession = profile?.profession || 'Service Professional';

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
        aria-label="Worker profile menu"
        aria-expanded={menu.isOpen}
        className="flex min-h-[44px] items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-left transition-colors hover:bg-background"
      >
        <img
          src={avatarUrl}
          alt={displayName}
          className="h-7 w-7 shrink-0 rounded-full border border-border object-cover"
        />
        <span className="hidden max-w-[115px] truncate text-sm font-medium text-ink sm:block">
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
              {profession} &middot; {isAvailable ? 'Online' : 'Offline'}
            </p>
          </div>

          <div className="py-1">
            <Link
              to="/worker/profile"
              onClick={menu.close}
              role="menuitem"
              className="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-background"
            >
              <UserCheck className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
              <span>My Profile</span>
            </Link>
            <Link
              to="/worker/bookings"
              onClick={menu.close}
              role="menuitem"
              className="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-background"
            >
              <CalendarClock className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
              <span>My Bookings</span>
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
