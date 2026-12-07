const COLORS = ["#2B6F9F", "#6E9FC5", "#1F3A5F", "#C18A3A", "#738292", "#9BB9D1", "#4B8B78", "#A77A9B"];

const DonutChart = ({ items = [], formatValue = (value) => `₦${Number(value || 0).toLocaleString()}` }) => {
  const total = items.reduce((sum, item) => sum + Math.max(0, Number(item.value) || 0), 0);
  const centerTotal = `₦${new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(total)}`;
  // Scale long totals down so the amount stays comfortably inside the donut hole.
  const centerTotalFontSize = Math.max(12, Math.min(18, 132 / centerTotal.length));
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  if (!total) {
    return (
      <div className="flex min-h-44 items-center justify-center rounded-lg bg-[#F7F9FC] px-4 text-center text-sm text-gray-500">
        No expenses have been recorded in this period.
      </div>
    );
  }

  return (
    <div className="grid min-w-0 items-center gap-5 sm:grid-cols-[180px_minmax(0,1fr)]">
      <style>{`
        @media (max-width: 639px) {
          .donut-chart-visual text[font-size="13.75"] { font-size: 14.85px !important; }
          .donut-mobile-legend { font-size: 17.82px !important; }
        }
      `}</style>
      <div className="flex justify-center">
        <svg className="donut-chart-visual h-40 w-40 max-w-full" viewBox="0 0 180 180" role="img" aria-label="Donut chart showing expenses by category">
          <title>Expenses by category</title>
          <circle cx="90" cy="90" r={radius} fill="none" stroke="var(--sw-line)" strokeWidth="22" />
          {items.map((item, index) => {
            const value = Math.max(0, Number(item.value) || 0);
            if (!value) return null;
            const length = (value / total) * circumference;
            const currentOffset = offset;
            offset += length;
            return (
              <circle
                key={item.label}
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke={COLORS[index % COLORS.length]}
                strokeWidth="22"
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={-currentOffset}
                transform="rotate(-90 90 90)"
              >
                <title>{`${item.label}: ${formatValue(value)}`}</title>
              </circle>
            );
          })}
          <text x="90" y="84" textAnchor="middle" fill="var(--sw-ink)" fontSize={centerTotalFontSize} fontWeight="700" textLength={centerTotal.length > 10 ? 76 : undefined} lengthAdjust={centerTotal.length > 10 ? "spacingAndGlyphs" : undefined}>{centerTotal}</text>
          <text x="90" y="107" textAnchor="middle" fill="var(--sw-muted)" fontSize="13.75">total expenses</text>
        </svg>
      </div>
      <ul className="grid min-w-0 gap-3">
        {items.map((item, index) => {
          const value = Math.max(0, Number(item.value) || 0);
          const percentage = Math.round((value / total) * 100);
          return (
            <li key={item.label} className="flex min-w-0 items-center justify-between gap-3 text-[16.5px]">
              <span className="flex min-w-0 items-center gap-2 text-gray-700">
                <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: COLORS[index % COLORS.length] }} aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              <span className="shrink-0 text-right font-medium text-gray-800">
                {formatValue(value)} <span className="font-normal text-gray-500">({percentage}%)</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default DonutChart;
