import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/utils/cn';
import Drawer from '@/components/ui/Drawer';
import Logo from '@/components/layout/Logo';
import { ADMIN_NAV } from './nav';

const ROLE_LABEL = { superadmin: 'Super admin', admin: 'Admin', technician: 'Technician' };

function NavList({ items }) {
  return (
    <ul className="space-y-1">
      {items.map(({ to, label, icon: Icon, end }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex min-h-touch items-center gap-3 rounded-xl px-3.5 text-[15px] font-medium transition-colors',
                isActive
                  ? 'bg-primary text-white'
                  : 'text-onnavy-muted hover:bg-navy-card hover:text-white',
              )
            }
          >
            <Icon size={19} aria-hidden="true" />
            {label}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

function UserBox({ admin, onLogout }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-navy-line bg-navy-card p-3">
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary font-display font-bold text-white"
        aria-hidden="true"
      >
        {admin.name?.[0]?.toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-white">{admin.name}</p>
        <p className="truncate text-xs text-onnavy-muted">{ROLE_LABEL[admin.role]}</p>
      </div>
      <button
        type="button"
        onClick={onLogout}
        aria-label="Sign out"
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-onnavy-muted hover:bg-navy hover:text-white"
      >
        <LogOut size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const items = ADMIN_NAV.filter((n) => n.roles.includes(admin.role));

  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="min-h-screen bg-page">
      <a
        href="#admin-main"
        className="sr-only z-[80] rounded-xl bg-primary px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside
        className="on-navy fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-navy px-4 py-5 lg:flex"
        aria-label="Admin"
      >
        <Logo to="/admin" className="px-2" />
        <nav className="mt-8 flex-1 overflow-y-auto" aria-label="Admin sections">
          <NavList items={items} />
        </nav>
        <UserBox admin={admin} onLogout={logout} />
      </aside>

      {/* Mobile top bar */}
      <header className="on-navy sticky top-0 z-30 flex h-16 items-center justify-between bg-navy px-4 lg:hidden">
        <Logo to="/admin" />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open admin menu"
          aria-expanded={open}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-onnavy hover:bg-navy-card"
        >
          <Menu size={24} aria-hidden="true" />
        </button>
      </header>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        side="top"
        navy
        labelledBy="admin-menu-title"
        header={
          <div className="flex h-16 items-center justify-between px-4">
            <h2 id="admin-menu-title" className="sr-only">
              Admin menu
            </h2>
            <Logo to="/admin" />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close admin menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-onnavy hover:bg-navy-card"
            >
              <X size={24} aria-hidden="true" />
            </button>
          </div>
        }
      >
        <nav className="px-4 pb-4" aria-label="Admin sections">
          <NavList items={items} />
          <div className="mt-4 border-t border-navy-line pt-4">
            <UserBox admin={admin} onLogout={logout} />
          </div>
        </nav>
      </Drawer>

      <main id="admin-main" tabIndex={-1} className="focus:outline-none lg:pl-64">
        <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export function AdminPageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
