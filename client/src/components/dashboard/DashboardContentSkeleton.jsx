const Block = ({ className = "" }) => <div className={`animate-pulse rounded-md bg-[#E8EFF6] ${className}`} />;

const DashboardContentSkeleton = () => (
  <div className="page-shell">
    <div className="page-header"><div><Block className="h-3 w-28" /><Block className="mt-3 h-8 w-56" /><Block className="mt-2 h-3 w-44" /></div><div className="flex gap-2"><Block className="h-10 w-28" /><Block className="h-10 w-36" /></div></div>
    <div className="grid gap-4 sm:grid-cols-2">{[0, 1].map((item) => <div key={item} className="surface-card p-5"><Block className="h-3 w-28" /><Block className="mt-4 h-8 w-40" /><Block className="mt-2 h-3 w-32" /></div>)}</div>
    <div className="mt-6 grid gap-5 lg:grid-cols-[.85fr_1.15fr]">
      <div className="surface-card p-5"><Block className="h-3 w-24" /><Block className="mt-3 h-5 w-44" />{[0, 1, 2, 3].map((item) => <div key={item} className="flex justify-between border-b border-gray-100 py-4"><Block className="h-3 w-36" /><Block className="h-3 w-14" /></div>)}</div>
      <div className="surface-card p-5"><Block className="h-3 w-28" /><Block className="mt-3 h-5 w-36" />{[0, 1, 2, 3, 4].map((item) => <div key={item} className="flex justify-between border-b border-gray-100 py-4"><Block className="h-3 w-40" /><Block className="h-3 w-16" /></div>)}</div>
    </div>
  </div>
);

export default DashboardContentSkeleton;
