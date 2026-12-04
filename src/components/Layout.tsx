import type { ReactNode } from 'react';
import GraduationCap from 'lucide-react/dist/esm/icons/graduation-cap';
import HelpCircle from 'lucide-react/dist/esm/icons/help-circle';
import History from 'lucide-react/dist/esm/icons/history';
import Radar from 'lucide-react/dist/esm/icons/radar';
import SlidersHorizontal from 'lucide-react/dist/esm/icons/sliders-horizontal';
import { Link, NavLink } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';
import { UserProfileChip } from './UserAvatar';

interface LayoutProps {
  title: string;
  subtitle?: string;
  headerRight?: ReactNode;
  contextualHeader?: ReactNode;
  mobileHeaderRight?: ReactNode;
  maxWidthClass?: string;
  backendOnline?: boolean | null;
  activeNavOverride?: string;
  children: ReactNode;
}

const SIDEBAR_ITEMS = [
  { to: '/analyze', label: 'Message Analyzer', mobileLabel: 'Analyze', icon: Radar, inMobileNav: true },
  { to: '/history', label: 'Scan History', mobileLabel: 'History', icon: History, inMobileNav: true },
  { to: '/awareness', label: 'Scam Awareness', mobileLabel: 'Learn', icon: GraduationCap, inMobileNav: true },
  { to: '/settings', label: 'Settings', mobileLabel: 'Settings', icon: SlidersHorizontal, inMobileNav: true },
  { to: '/help', label: 'Help & Support', mobileLabel: 'Help', icon: HelpCircle, inMobileNav: false },
];

export function Layout({
  title,
  subtitle,
  headerRight,
  contextualHeader,
  mobileHeaderRight,
  maxWidthClass = 'max-w-[1200px]',
  backendOnline = null,
  activeNavOverride,
  children,
}: LayoutProps) {
  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:justify-between lg:w-72 lg:min-h-screen lg:sticky lg:top-0 bg-light-surface-container-lowest border-r border-light-outline-variant/60 p-gutter-lg shrink-0">
        <div className="flex flex-col gap-gutter-xl">
          <Link
            to="/analyze"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue rounded"
          >
            <BrandLogo />
          </Link>

          <nav aria-label="Primary" className="flex flex-col gap-1.5">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) => {
                    const active = activeNavOverride ? activeNavOverride === item.to : isActive;
                    return `flex items-center gap-3 px-3.5 py-2.5 rounded font-label text-label-lg transition-colors duration-state-change ${
                      active
                        ? 'bg-light-surface-container text-light-primary'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                    }`;
                  }}
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Engine Status Card */}
        <div className="bg-light-surface-container-low/80 border border-light-outline-variant/60 rounded-md p-3.5 flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span
              role="status"
              aria-label={
                backendOnline === false ? 'Backend unreachable' : 'Shield Engine Active'
              }
              className={`inline-block w-2.5 h-2.5 rounded-full ${
                backendOnline === false ? 'bg-warning' : 'bg-safe'
              }`}
            />
            <span className="font-label text-label-md text-light-on-surface">
              {backendOnline === false ? 'Backend Offline' : 'Shield Engine Active'}
            </span>
          </div>
          <p className="font-mono text-label-sm text-light-on-surface-variant">
            EN / HI / Hinglish v2.4
          </p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-light-surface/90 backdrop-blur-md border-b border-light-outline-variant/60 px-gutter-md py-2.5 flex items-center justify-between gap-3">
          <Link to="/analyze" className="shrink-0 min-h-[44px] inline-flex items-center">
            <BrandLogo compact />
          </Link>
          <div className="flex items-center gap-2">
            {mobileHeaderRight ?? (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-label-sm ${
                  backendOnline === false
                    ? 'bg-warning-container text-on-warning-container'
                    : 'bg-safe-container text-on-safe-container'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    backendOnline === false ? 'bg-warning' : 'bg-safe'
                  }`}
                />
                <span>{backendOnline === false ? 'Offline' : 'Active'}</span>
              </span>
            )}
            <Link
              to="/help"
              aria-label="Help and Support"
              className="w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface"
            >
              <HelpCircle className="w-[18px] h-[18px]" aria-hidden="true" />
            </Link>
            <UserProfileChip compact />
          </div>
        </header>

        {/* Desktop Top Header */}
        <header className="hidden lg:flex sticky top-0 z-20 bg-light-surface/85 backdrop-blur-md border-b border-light-outline-variant/50 px-gutter-xl py-4 items-center justify-between gap-gutter-lg">
          {contextualHeader ? (
            contextualHeader
          ) : (
            <>
              <div>
                <h1 className="font-display text-headline-lg text-light-on-surface">{title}</h1>
                {subtitle && (
                  <p className="font-body text-body-md text-light-on-surface-variant">{subtitle}</p>
                )}
              </div>
              <div className="flex items-center gap-gutter-md">
                {headerRight}
                <UserProfileChip />
              </div>
            </>
          )}
        </header>

        {/* Main Content */}
        <main
          className={`flex-1 w-full ${maxWidthClass} mx-auto px-gutter-md lg:px-gutter-xl pt-gutter-lg pb-8 lg:py-gutter-lg flex flex-col gap-gutter-lg`}
        >
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden sticky bottom-0 z-30 bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant/60 px-2 py-1.5 grid grid-cols-4 gap-1"
        >
          {SIDEBAR_ITEMS.filter((item) => item.inMobileNav).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/analyze'}
                className={({ isActive }) => {
                  const active = activeNavOverride ? activeNavOverride === item.to : isActive;
                  return `min-h-[44px] flex flex-col items-center justify-center gap-0.5 py-1 rounded transition-colors duration-state-change ${
                    active ? 'text-light-primary' : 'text-light-on-surface-variant'
                  }`;
                }}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="font-label text-label-md">{item.mobileLabel}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
