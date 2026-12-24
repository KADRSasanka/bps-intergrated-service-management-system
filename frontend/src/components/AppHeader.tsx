'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { BrandLogo } from '@/components/BrandLogo';
import { IconBuilding, IconChevronDown, IconClipboard, IconHome, IconLogOut } from '@/components/icons';
import { useAuth } from '@/context/AuthContext';
import type { Role } from '@/types/domain';

const EVERYONE: Role[] = ['Admin', 'Subject Clerk', 'Officer', 'Customer'];

// Add a tab here when a new screen exists.
const TABS = [
  { href: '/dashboard', label: 'Dashboard', Icon: IconHome, roles: EVERYONE, exact: true },
  { href: '/halls', label: 'Halls', Icon: IconBuilding, roles: ['Customer', 'Subject Clerk', 'Admin'] as Role[], exact: false },
  { href: '/clerk/reservations', label: 'Reservations', Icon: IconClipboard, roles: ['Subject Clerk', 'Admin'] as Role[], exact: false },
];

/**
 * Floating pill navigation. Bar: Garnet Deep with Mist text. Hovered tab: Garnet Light.
 * The current tab is a Mist pill with Garnet Deep text.
 */
export function AppHeader() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // close the menu on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!user) return null;

  const tabs = TABS.filter((t) => t.roles.includes(user.role));
  const initial = user.username.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-40 bg-mist/90 backdrop-blur">
      <div className="mx-auto max-w-5xl px-4 py-3">
        <nav
          aria-label="Main"
          className="flex flex-wrap items-center gap-1 rounded-3xl bg-garnet-deep px-3 py-2 text-mist shadow-lg md:rounded-full"
        >
          <Link
            href="/dashboard"
            className="mr-2 flex items-center gap-2 rounded-full py-1 pr-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-mist"
          >
            <BrandLogo size={40} decorative />
            <span className="hidden text-base font-semibold tracking-wide sm:inline">Badulla PS</span>
          </Link>

          {tabs.map(({ href, label, Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-mist ${
                  active ? 'bg-mist text-garnet-deep' : 'text-mist hover:bg-garnet-light'
                }`}
              >
                <Icon />
                {label}
              </Link>
            );
          })}

          <div ref={menuRef} className="relative ml-auto">
            <button
              ref={buttonRef}
              type="button"
              aria-haspopup="menu"
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className="flex items-center gap-2 rounded-full py-1 pl-3 pr-1 text-sm font-medium hover:bg-garnet-light focus:outline-none focus-visible:ring-2 focus-visible:ring-mist"
            >
              <span className="hidden sm:inline">{user.username}</span>
              <IconChevronDown className="h-4 w-4 sm:hidden" />
              <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-mist/20 text-sm font-bold">
                {initial}
              </span>
              <span className="sr-only">Account menu</span>
            </button>

            {open ? (
              <div
                role="menu"
                aria-label="Account"
                className="absolute right-0 z-50 mt-3 w-72 rounded-2xl border border-white/10 bg-garnet-deep p-3 text-mist shadow-2xl"
              >
                <div className="flex items-center gap-3 p-2">
                  <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-full bg-mist/20 text-lg font-bold">
                    {initial}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{user.username}</p>
                    {user.designation ? <p className="truncate text-sm text-mist/80">{user.designation}</p> : null}
                    <span className="mt-1 inline-block rounded-full bg-mist/15 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider">
                      {user.role}
                    </span>
                  </div>
                </div>
                <div className="my-2 h-px bg-white/15" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => void logout()}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium hover:bg-garnet-light focus:outline-none focus-visible:ring-2 focus-visible:ring-mist"
                >
                  <IconLogOut />
                  Sign out
                </button>
              </div>
            ) : null}
          </div>
        </nav>
      </div>
    </header>
  );
}
