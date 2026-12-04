export function AppShellSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading ScamShield AI"
      className="min-h-screen bg-light-surface text-light-on-surface flex flex-col lg:flex-row"
    >
      <aside className="hidden lg:flex lg:flex-col lg:justify-between lg:w-72 lg:min-h-screen bg-light-surface-container-lowest border-r border-light-outline-variant/60 p-gutter-lg shrink-0">
        <div className="flex flex-col gap-gutter-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-light-surface-container animate-pulse" />
            <div className="flex flex-col gap-1.5">
              <div className="h-4 w-28 rounded bg-light-surface-container animate-pulse" />
              <div className="h-3 w-36 rounded bg-light-surface-container-low animate-pulse" />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-10 rounded bg-light-surface-container-low animate-pulse"
              />
            ))}
          </div>
        </div>
        <div className="h-16 rounded-md bg-light-surface-container-low animate-pulse" />
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-16 border-b border-light-outline-variant/50 bg-light-surface/85 px-gutter-md lg:px-gutter-xl flex items-center justify-between">
          <div className="h-6 w-52 rounded bg-light-surface-container animate-pulse" />
          <div className="h-9 w-36 rounded-full bg-light-surface-container-low animate-pulse" />
        </div>
        <div className="w-full max-w-[1200px] mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-lg">
          <div className="h-56 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-gutter-lg animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-28 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PageContentSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading page"
      className="w-full max-w-[1150px] mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-lg"
    >
      <div className="h-8 w-56 rounded bg-light-surface-container animate-pulse" />
      <div className="h-52 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        <div className="h-32 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 animate-pulse" />
        <div className="h-32 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 animate-pulse" />
      </div>
    </div>
  );
}

export function WidgetSkeleton({ heightClass = 'h-40' }: { heightClass?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`w-full ${heightClass} rounded-lg border border-light-outline-variant/50 bg-light-surface-container-low/50 animate-pulse`}
    />
  );
}
