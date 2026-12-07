const Block = ({ className = "" }) => (
  <div className={`skeleton-shimmer rounded-md ${className}`} />
);

const DashboardContentSkeleton = () => (
  <div className="page-shell page-enter" aria-label="Loading dashboard" aria-busy="true">
    <div className="page-header">
      <div>
        <Block className="h-3 w-28" />
        <Block className="mt-3 h-8 w-56" />
        <Block className="mt-2 h-3 w-44" />
      </div>
      <div className="flex gap-2">
        <Block className="h-10 w-28" />
        <Block className="h-10 w-36" />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3 sm:gap-4">
      {[0, 1].map((item) => (
        <div key={item} className="surface-card p-5">
          <Block className="h-3 w-28" />
          <Block className="mt-4 h-8 w-40 max-w-full" />
          <Block className="mt-2 h-3 w-32" />
        </div>
      ))}
    </div>
    <div className="surface-card mt-5 p-4 sm:p-5">
      <Block className="h-3 w-32" />
      <Block className="mt-2 h-5 w-48" />
      <div className="mt-5 flex h-40 items-end gap-3 border-b border-gray-100 px-3 pb-5">
        {[42, 68, 50, 84, 60, 95, 72].map((height, index) => (
          <Block key={index} className="flex-1 rounded-t-sm" style={{ height: `${height}%` }} />
        ))}
      </div>
    </div>
    <div className="mt-5 grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
      <div className="surface-card p-5">
        <Block className="h-3 w-28" />
        <Block className="mt-3 h-5 w-36" />
        {[0, 1, 2, 3, 4].map((item) => (
          <div key={item} className="flex justify-between border-b border-gray-100 py-4">
            <Block className="h-3 w-40" />
            <Block className="h-3 w-16" />
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-rows-2">
        <div className="surface-card p-5">
          <Block className="h-3 w-28" />
          <Block className="mt-3 h-5 w-36" />
          {[0, 1, 2].map((item) => (
            <div key={item} className="flex justify-between border-b border-gray-100 py-3">
              <Block className="h-3 w-32" />
              <Block className="h-3 w-12" />
            </div>
          ))}
        </div>
        <div className="surface-card p-5">
          <Block className="h-3 w-24" />
          <Block className="mt-3 h-5 w-40" />
          <Block className="mt-5 h-9 w-36" />
        </div>
      </div>
    </div>
  </div>
);
export default DashboardContentSkeleton;
