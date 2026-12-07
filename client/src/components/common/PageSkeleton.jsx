const Block = ({ className = "", style }) => (
  <div className={`skeleton-shimmer rounded-md ${className}`} style={style} />
);

const HeaderSkeleton = ({ action = true }) => (
  <div className="page-header min-h-[76px]">
    <div className="min-w-0">
      <Block className="h-3 w-28" />
      <Block className="mt-3 h-7 w-48 max-w-full" />
      <Block className="mt-2 h-3 w-64 max-w-full" />
    </div>
    {action && <Block className="h-10 w-32 shrink-0" />}
  </div>
);

const SummarySkeleton = ({ count = 3 }) => {
  const gridClass = count === 5
    ? "grid-cols-2 sm:grid-cols-3 xl:grid-cols-5"
    : count === 2
      ? "grid-cols-2"
      : "grid-cols-2 sm:grid-cols-3";
  return (
  <div className={`summary-strip summary-strip--loading grid ${gridClass}`}>
    {Array.from({ length: count }, (_, index) => (
      <div key={index} className="summary-item min-w-0">
        <Block className="h-3 w-28 max-w-full" />
        <Block className="mt-3 h-6 w-32 max-w-full" />
        <Block className="mt-2 h-3 w-24 max-w-full" />
      </div>
    ))}
  </div>
  );
};

const ChartSkeleton = ({ height = "h-48" }) => (
  <div className="surface-card min-w-0 p-4 sm:p-5">
    <Block className="h-3 w-28" />
    <Block className="mt-2 h-5 w-48 max-w-full" />
    <div className={`mt-5 flex items-end gap-3 border-b border-gray-100 px-3 pb-7 ${height}`}>
      {[35, 62, 45, 82, 56, 94, 68, 76, 42, 88, 58, 72].map((value, index) => (
        <Block key={index} className="min-w-0 flex-1 rounded-t-sm" style={{ height: `${value}%` }} />
      ))}
    </div>
  </div>
);

const TableSkeleton = ({ rows = 6, columns = 5 }) => (
  <div className="surface-card min-w-0 overflow-hidden">
    <div className="flex gap-4 border-b border-gray-100 bg-gray-50 px-4 py-3">
      {Array.from({ length: columns }, (_, item) => <Block key={item} className="h-3 flex-1" />)}
    </div>
    {Array.from({ length: rows }, (_, index) => (
      <div key={index} className="flex min-h-[52px] items-center gap-4 border-b border-gray-100 px-4 py-4">
        {Array.from({ length: columns }, (_, item) => <Block key={item} className="h-3 flex-1" />)}
      </div>
    ))}
  </div>
);

const FormSkeleton = () => (
  <div className="surface-card max-w-lg space-y-5 p-5 sm:p-6">
    {[0, 1, 2, 3, 4].map((item) => (
      <div key={item} className="space-y-2">
        <Block className="h-3 w-28" />
        <Block className="h-10 w-full" />
      </div>
    ))}
    <Block className="h-10 w-32" />
  </div>
);

const PageSkeleton = ({ variant = "table" }) => (
  <div className="page-shell page-skeleton" aria-label={`Loading ${variant} page`} aria-busy="true">
    <HeaderSkeleton action={!['activity', 'receipts', 'settings'].includes(variant)} />
    {(variant === "sales" || variant === "purchases") && <>
      <SummarySkeleton count={3} />
      <div className="mt-5"><ChartSkeleton /></div>
      <div className="mb-3 mt-7"><Block className="h-5 w-40" /></div>
      <TableSkeleton />
    </>}
    {variant === "products" && <>
      <SummarySkeleton count={3} />
      <div className="my-5 flex gap-3"><Block className="h-10 flex-1" /><Block className="h-10 w-36" /></div>
      <TableSkeleton columns={5} />
    </>}
    {variant === "expenses" && <>
      <SummarySkeleton count={2} />
      <div className="mt-5"><ChartSkeleton height="h-44" /></div>
      <div className="my-5 flex gap-3"><Block className="h-10 flex-1" /><Block className="h-10 w-36" /></div>
      <TableSkeleton />
    </>}
    {variant === "analytics" && <>
      <div className="surface-card mb-5 flex gap-3 p-4"><Block className="h-10 flex-1" /><Block className="h-10 flex-1" /><Block className="h-10 w-32" /></div>
      <SummarySkeleton count={5} />
      <div className="mt-5 grid gap-5 xl:grid-cols-2"><ChartSkeleton /><ChartSkeleton /></div>
      <div className="mt-5 grid gap-5 xl:grid-cols-2"><ChartSkeleton /><ChartSkeleton /></div>
    </>}
    {(variant === "activity" || variant === "customers" || variant === "receipts") && <>
      <div className="mb-3"><Block className="h-3 w-28" /><Block className="mt-2 h-5 w-40" /></div>
      <TableSkeleton rows={variant === "activity" ? 8 : 6} columns={variant === "receipts" ? 4 : 5} />
    </>}
    {variant === "storefront" && <>
      <div className="surface-card flex items-start gap-4 p-5"><Block className="h-12 w-12 shrink-0 rounded-lg" /><div className="flex-1 space-y-3"><Block className="h-4 w-40" /><Block className="h-3 w-full max-w-lg" /><Block className="h-10 w-36" /></div></div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2"><div className="surface-card h-36 p-5"><Block className="h-4 w-32" /><Block className="mt-4 h-3 w-full" /></div><div className="surface-card h-36 p-5"><Block className="h-4 w-32" /><Block className="mt-4 h-3 w-full" /></div></div>
    </>}
    {variant === "settings" && <FormSkeleton />}
    {variant === "form" && <FormSkeleton />}
    {variant === "detail" && <>
      <div className="surface-card p-5"><Block className="h-5 w-44" /><Block className="mt-5 h-3 w-full" /><Block className="mt-3 h-3 w-3/4" /></div>
      <TableSkeleton rows={4} columns={4} />
    </>}
    {variant === "table" && <TableSkeleton />}
  </div>
);

export default PageSkeleton;
