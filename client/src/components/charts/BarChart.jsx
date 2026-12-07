const compactMoney = (value) =>
  `₦${new Intl.NumberFormat(undefined, {
    notation: "compact",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)}`;

const BarChart = ({
  data = [],
  color = "#2B6F9F",
  ariaLabel = "Bar chart",
  emptyMessage = "No data is available for this period.",
  valueLabel = "Amount",
  formatValue = compactMoney,
  compact = false,
}) => {
  const values = data.map((item) => Math.max(0, Number(item.value) || 0));
  const total = values.reduce((sum, value) => sum + value, 0);

  if (!data.length || total === 0) {
    return (
      <div className="flex min-h-40 items-center justify-center rounded-lg bg-[#F7F9FC] px-4 text-center text-sm text-gray-500">
        {emptyMessage}
      </div>
    );
  }

  const width = 480;
  const height = compact ? 184 : 220;
  const left = 54;
  const right = 10;
  const top = 14;
  const bottom = compact ? 35 : 42;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const maxValue = Math.max(1, ...values);
  const slotWidth = plotWidth / data.length;
  const barWidth = Math.max(3, Math.min(13, slotWidth * 0.38));

  return (
    <div className="min-w-0">
      <style>{`
        @media (max-width: 639px) {
          /* Keep the larger mobile labels, but constrain the SVG to its card. */
          .chart-visual {
            display: block;
            width: 100%;
            max-width: 100%;
            margin-left: auto;
            margin-right: auto;
            overflow: hidden;
          }
          .chart-visual text[font-size="12"] { font-size: 15.5px !important; }
          .chart-visual text[font-size="11"] { font-size: 14.2px !important; }
          .chart-visual .chart-bar { transform: scaleX(1.1); transform-box: fill-box; transform-origin: center; }
          .chart-mobile-legend { font-size: 14px !important; }
        }
      `}</style>
      <div className="chart-mobile-legend mb-2 flex items-center gap-2 text-[16.5px] font-medium text-gray-600">
        <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: color }} aria-hidden="true" />
        {valueLabel}
      </div>
      <svg
        className="chart-visual mx-auto block h-auto w-full max-w-full overflow-hidden"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel}
      >
        <title>{ariaLabel}</title>
        <defs>
          <linearGradient id="storewise-bar-gradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.96" />
            <stop offset="100%" stopColor={color} stopOpacity="0.62" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((fraction) => {
          const y = top + plotHeight * (1 - fraction);
          return (
            <g key={fraction}>
              <line x1={left} x2={width - right} y1={y} y2={y} stroke="var(--sw-line)" strokeWidth="1" strokeDasharray="3 5" opacity="0.75" />
              <text x={left - 8} y={y + 3} textAnchor="end" fill="var(--sw-muted)" fontSize="12">
                {formatValue(maxValue * fraction)}
              </text>
            </g>
          );
        })}
        {data.map((item, index) => {
          const value = values[index];
          const barHeight = (value / maxValue) * plotHeight;
          const x = left + index * slotWidth + (slotWidth - barWidth) / 2;
          const y = top + plotHeight - barHeight;
          return (
            <g key={`${item.label}-${index}`}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(value > 0 ? 2 : 0, barHeight)}
                rx="3"
                fill="url(#storewise-bar-gradient)"
                className="chart-bar"
              >
                <title>{`${item.label}: ${formatValue(value)}`}</title>
              </rect>
              <text
                x={x + barWidth / 2}
                y={height - 12}
                textAnchor="middle"
                fill="var(--sw-muted)"
                fontSize={data.length > 8 ? "11" : "12"}
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default BarChart;
