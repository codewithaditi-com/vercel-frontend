import { Link } from 'react-router-dom';

interface UserAvatarProps {
  compact?: boolean;
  size?: 'sm' | 'lg';
}

export function UserAvatarCircle({ size = 'sm' }: { size?: 'sm' | 'lg' }) {
  const dimensions = size === 'lg' ? 'w-16 h-16 text-headline-md' : 'w-8 h-8 text-label-md';
  return (
    <div
      aria-hidden="true"
      className={`${dimensions} rounded-full bg-gradient-to-br from-light-primary to-violet-accent text-light-on-primary font-headline flex items-center justify-center border border-light-outline-variant/60 shrink-0 select-none`}
    >
      SS
    </div>
  );
}

export function UserProfileChip({ compact = false }: UserAvatarProps) {
  if (compact) {
    return (
      <Link
        to="/settings"
        aria-label="Open profile and settings"
        className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue"
      >
        <UserAvatarCircle size="sm" />
      </Link>
    );
  }

  return (
    <Link
      to="/settings"
      className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 hover:border-electric-blue/50 transition-colors duration-state-change"
    >
      <UserAvatarCircle size="sm" />
      <div className="flex flex-col">
        <span className="font-label text-label-md text-light-on-surface leading-tight">
          My Account
        </span>
        <span className="font-mono text-label-sm text-light-on-surface-variant leading-tight">
          Private Account
        </span>
      </div>
    </Link>
  );
}
