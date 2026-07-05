"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export default function Sidebar({ user }) {
  const pathname = usePathname();
  const router = useRouter();

  if (!user) return null;

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', {
        method: 'POST',
      });
      if (res.ok) {
        router.refresh();
        router.push('/login');
      }
    } catch (error) {
      console.error('Failed to log out:', error);
    }
  };

  const role = user.role;

  return (
    <aside className="fixed left-0 top-0 h-full w-[240px] bg-primary border-r border-border flex flex-col py-xl px-md z-50">
      {/* Brand/Logo */}
      <div className="mb-2xl flex items-center gap-xs">
        <span className="material-symbols-outlined text-surface-container-lowest text-h1 font-h1" style={{ fontVariationSettings: "'FILL' 1" }}>
          support_agent
        </span>
        <div className="flex flex-col">
          <span className="font-h2 text-h2 font-bold text-surface-container-lowest leading-tight">Smart HelpDesk</span>
          <span className="font-caption text-caption text-secondary-fixed-dim">IT Management System</span>
        </div>
      </div>

      {/* CTA Button */}
      {role === 'user' && (
        <Link
          href="/user/submit"
          className="mb-xl w-full bg-surface-container-lowest text-primary py-sm px-md rounded-lg font-label-caps text-label-caps font-bold hover:bg-secondary-container transition-colors flex items-center justify-center gap-xs"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          New Request
        </Link>
      )}

      {/* Main Navigation */}
      <nav className="flex-1 flex flex-col gap-sm">
        {/* User Navigation */}
        {role === 'user' && (
          <>
            <Link
              href="/user/dashboard"
              className={`flex items-center gap-md px-md py-sm rounded-lg font-body-md transition-colors ${
                pathname === '/user/dashboard'
                  ? 'text-surface-container-lowest font-bold bg-[#1f3864]/20 border-l-4 border-tertiary'
                  : 'text-on-primary-fixed-variant hover:bg-secondary-container/10 hover:text-surface-container-lowest'
              }`}
            >
              <span className="material-symbols-outlined" style={pathname === '/user/dashboard' ? { fontVariationSettings: "'FILL' 1" } : {}}>
                confirmation_number
              </span>
              My Tickets
            </Link>
            <Link
              href="/user/submit"
              className={`flex items-center gap-md px-md py-sm rounded-lg font-body-md transition-colors ${
                pathname === '/user/submit'
                  ? 'text-surface-container-lowest font-bold bg-[#1f3864]/20 border-l-4 border-tertiary'
                  : 'text-on-primary-fixed-variant hover:bg-secondary-container/10 hover:text-surface-container-lowest'
              }`}
            >
              <span className="material-symbols-outlined">add_circle</span>
              Submit New Ticket
            </Link>
          </>
        )}

        {/* Staff Navigation */}
        {role === 'staff' && (
          <Link
            href="/staff/dashboard"
            className={`flex items-center gap-md px-md py-sm rounded-lg font-body-md transition-colors ${
              pathname === '/staff/dashboard'
                ? 'text-surface-container-lowest font-bold bg-[#1f3864]/20 border-l-4 border-tertiary'
                : 'text-on-primary-fixed-variant hover:bg-secondary-container/10 hover:text-surface-container-lowest'
            }`}
          >
            <span className="material-symbols-outlined" style={pathname === '/staff/dashboard' ? { fontVariationSettings: "'FILL' 1" } : {}}>
              assignment_ind
            </span>
            My Assigned Tickets
          </Link>
        )}

        {/* Admin Navigation */}
        {role === 'admin' && (
          <>
            <Link
              href="/admin/dashboard"
              className={`flex items-center gap-md px-md py-sm rounded-lg font-body-md transition-colors ${
                pathname === '/admin/dashboard'
                  ? 'text-surface-container-lowest font-bold bg-[#1f3864]/20 border-l-4 border-tertiary'
                  : 'text-on-primary-fixed-variant hover:bg-secondary-container/10 hover:text-surface-container-lowest'
              }`}
            >
              <span className="material-symbols-outlined" style={pathname === '/admin/dashboard' ? { fontVariationSettings: "'FILL' 1" } : {}}>
                dashboard
              </span>
              All Tickets
            </Link>
            <Link
              href="/admin/users"
              className={`flex items-center gap-md px-md py-sm rounded-lg font-body-md transition-colors ${
                pathname === '/admin/users'
                  ? 'text-surface-container-lowest font-bold bg-[#1f3864]/20 border-l-4 border-tertiary'
                  : 'text-on-primary-fixed-variant hover:bg-secondary-container/10 hover:text-surface-container-lowest'
              }`}
            >
              <span className="material-symbols-outlined">group</span>
              Users Directory
            </Link>
          </>
        )}
      </nav>

      {/* Footer Navigation */}
      <div className="mt-auto flex flex-col gap-sm border-t border-primary-fixed-variant/30 pt-lg">
        <Link
          href="/profile"
          className={`flex items-center gap-md px-md py-sm rounded-lg font-body-md transition-colors ${
            pathname === '/profile'
              ? 'text-surface-container-lowest font-bold bg-[#1f3864]/20 border-l-4 border-tertiary'
              : 'text-on-primary-fixed-variant hover:bg-secondary-container/10 hover:text-surface-container-lowest'
          }`}
        >
          <span className="material-symbols-outlined" style={pathname === '/profile' ? { fontVariationSettings: "'FILL' 1" } : {}}>
            account_circle
          </span>
          Profile
        </Link>
        <button
          onClick={handleLogout}
          className="flex items-center w-full gap-md px-md py-sm rounded-lg text-on-primary-fixed-variant font-body-md hover:bg-secondary-container/10 hover:text-surface-container-lowest transition-colors text-left"
        >
          <span className="material-symbols-outlined">logout</span>
          Log Out
        </button>
      </div>
    </aside>
  );
}
