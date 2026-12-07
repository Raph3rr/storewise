import { useEffect, useMemo, useState } from "react";
import api from "../services/api.js";
import Button from "../components/common/Button.jsx";
import PageSkeleton from "../components/common/PageSkeleton.jsx";
import BarChart from "../components/charts/BarChart.jsx";

const localDate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const defaultPeriod = () => {
  const today = new Date();
  return {
    from: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-01`,
    to: localDate(today),
  };
};
const formatMoney = (value) =>
  value === null || value === undefined
    ? "Incomplete"
    : `₦${Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
const formatDay = (value) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00.000Z`));

const MetricCard = ({ label, value, hint }) => (
  <div className="summary-item min-w-0">
    <p className="summary-label">{label}</p>
    <p className="summary-value">{value}</p>
    {hint ? <p className="summary-hint">{hint}</p> : null}
  </div>
);

const CHART_COLORS = [
  "#1F3A5F",
  "#2B6F9F",
  "#6E9FC5",
  "#9BB9D1",
  "#C18A3A",
  "#738292",
];
const formatCompactMoney = (value) =>
  `₦${new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(Number(value) || 0)}`;
const formatChartDate = (value) =>
  new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00.000Z`));

const groupTrendPoints = (trends, maxPoints = 24) => {
  const groupSize = Math.max(1, Math.ceil(trends.length / maxPoints));
  const groups = [];
  for (let index = 0; index < trends.length; index += groupSize) {
    const days = trends.slice(index, index + groupSize);
    groups.push({
      from: days[0].date,
      to: days[days.length - 1].date,
      revenue: days.reduce((sum, day) => sum + Number(day.revenue || 0), 0),
    });
  }
  return groups;
};

const RevenueTrendChart = ({ trends }) => {
  const points = groupTrendPoints(trends);
  if (!points.length)
    return (
      <p className="mt-4 text-sm text-gray-500">
        No sales data is available for this period.
      </p>
    );

  const width = 480;
  const height = 220;
  const left = 72;
  const right = 10;
  const top = 14;
  const bottom = 42;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const maxValue = Math.max(1, ...points.map((point) => point.revenue));
  const slotWidth = plotWidth / points.length;
  const barWidth = Math.max(4, Math.min(15, slotWidth * 0.52));
  const labelIndexes = [
    ...new Set([0, Math.floor((points.length - 1) / 2), points.length - 1]),
  ];

  return (
    <div className="analytics-revenue-chart mt-4 min-w-0">
      <div className="analytics-revenue-legend flex flex-wrap items-center justify-between gap-2 text-[15.5px]">
        <span className="inline-flex items-center gap-2 font-medium text-gray-700 text-[15.5px]">
          <span
            className="h-2.5 w-2.5 rounded-sm bg-[#2B6F9F]"
            aria-hidden="true"
          />
          Sales revenue
        </span>
        <span className="analytics-revenue-periods text-gray-500">Up to 24 grouped periods</span>
      </div>
      <svg
        className="chart-visual analytics-revenue-svg mt-2 block h-auto w-full max-w-full overflow-hidden"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Bar chart showing sales revenue across the selected date range"
      >
        <title>Sales revenue over time</title>
        {[0, 0.5, 1].map((fraction) => {
          const y = top + plotHeight * (1 - fraction);
          return (
            <g key={fraction}>
              <line
                x1={left}
                x2={width - right}
                y1={y}
                y2={y}
                stroke="var(--sw-line)"
                strokeWidth="1"
              />
              <text
                x={left - 8}
                y={y + 3}
                textAnchor="end"
                fill="var(--sw-muted)"
                fontSize="13"
              >
                {formatCompactMoney(maxValue * fraction)}
              </text>
            </g>
          );
        })}
        {points.map((point, index) => {
          const barHeight = (point.revenue / maxValue) * plotHeight;
          const x = left + index * slotWidth + (slotWidth - barWidth) / 2;
          const y = top + plotHeight - barHeight;
          const dateLabel =
            point.from === point.to
              ? formatChartDate(point.from)
              : `${formatChartDate(point.from)}–${formatChartDate(point.to)}`;
          return (
            <rect
              key={point.from}
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              rx="2"
              fill="#2B6F9F"
              className="analytics-revenue-bar"
            >
              <title>{`${dateLabel}: ${formatMoney(point.revenue)}`}</title>
            </rect>
          );
        })}
        {labelIndexes.map((index) => {
          const point = points[index];
          const x = left + index * slotWidth + slotWidth / 2;
          const anchor =
            points.length === 1
              ? "middle"
              : index === 0
                ? "start"
                : index === points.length - 1
                  ? "end"
                  : "middle";
          const label =
            point.from === point.to
              ? formatChartDate(point.from)
              : `${formatChartDate(point.from)}–${formatChartDate(point.to)}`;
          return (
            <text
              key={`label-${point.from}`}
              x={x}
              y={height - 15}
              textAnchor={anchor}
              fill="var(--sw-muted)"
              fontSize="13"
            >
              {label}
            </text>
          );
        })}
      </svg>
    </div>
  );
};

const DonutChart = ({
  items,
  centerValue,
  centerLabel,
  ariaLabel,
  formatValue,
}) => {
  const total = items.reduce(
    (sum, item) => sum + Math.max(0, Number(item.value) || 0),
    0,
  );
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex min-w-0 flex-col items-center">
      <svg
        className="chart-visual analytics-donut h-40 w-40 max-w-full"
        viewBox="0 0 180 180"
        role="img"
        aria-label={ariaLabel}
      >
        <title>{ariaLabel}</title>
        <circle
          cx="90"
          cy="90"
          r={radius}
          fill="none"
          stroke="var(--sw-line)"
          strokeWidth="22"
        />
        {total > 0 &&
          items.map((item, index) => {
            const value = Math.max(0, Number(item.value) || 0);
            if (value === 0) return null;
            const segmentLength = (value / total) * circumference;
            const segmentOffset = offset;
            offset += segmentLength;
            return (
              <circle
                key={item.label}
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke={CHART_COLORS[index % CHART_COLORS.length]}
                strokeWidth="22"
                strokeDasharray={`${segmentLength} ${circumference - segmentLength}`}
                strokeDashoffset={-segmentOffset}
                transform="rotate(-90 90 90)"
              >
                <title>{`${item.label}: ${formatValue(item.value)}`}</title>
              </circle>
            );
          })}
        <text
          x="90"
          y="86"
          textAnchor="middle"
          fill="var(--sw-ink)"
          fontSize="22"
          fontWeight="700"
          className="analytics-donut-total"
        >
          {centerValue}
        </text>
        <text
          x="90"
          y="106"
          textAnchor="middle"
          fill="var(--sw-muted)"
          fontSize="13"
          className="analytics-donut-caption"
        >
          {centerLabel}
        </text>
      </svg>
      {total === 0 && (
        <p className="mt-2 text-xs text-gray-500">
          No chart data for this period.
        </p>
      )}
    </div>
  );
};

const DonutLegend = ({ items, formatValue }) => {
  const total = items.reduce(
    (sum, item) => sum + Math.max(0, Number(item.value) || 0),
    0,
  );
  return (
    <ul className="grid min-w-0 gap-2.5">
      {items.map((item, index) => {
        const value = Math.max(0, Number(item.value) || 0);
        const percentage = total ? Math.round((value / total) * 100) : 0;
        return (
          <li
            key={item.label}
            className="chart-mobile-legend flex min-w-0 items-center justify-between gap-3 text-[15.5px]"
          >
            <span className="flex min-w-0 items-center gap-2 text-gray-700">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-sm"
                style={{
                  backgroundColor: CHART_COLORS[index % CHART_COLORS.length],
                }}
                aria-hidden="true"
              />
              <span className="break-words">{item.label}</span>
            </span>
            <span className="shrink-0 text-right font-medium text-gray-800">
              {formatValue(value)}{" "}
              <span className="font-normal text-gray-500">({percentage}%)</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
};

const TopProductsBarChart = ({ products }) => {
  if (!products.length)
    return (
      <p className="mt-4 text-sm text-gray-500">
        No product sales were recorded in this period.
      </p>
    );
  const maxRevenue = Math.max(
    1,
    ...products.map((product) => Number(product.revenue) || 0),
  );
  return (
    <div className="mt-4 space-y-4">
      {products.map((product, index) => {
        const revenue = Number(product.revenue) || 0;
        const width =
          revenue > 0 ? Math.max(2, (revenue / maxRevenue) * 100) : 0;
        return (
          <div key={product.productId || product.name} className="min-w-0">
            <div className="mb-1 flex min-w-0 items-baseline justify-between gap-3 text-sm">
              <span
                className="analytics-product-label min-w-0 truncate font-medium text-gray-700 text-[15.5px]"
                title={product.name}
              >
                {product.name}
              </span>
              <span className="analytics-product-label shrink-0 font-semibold text-gray-800 text-[15.5px]">
                {formatMoney(revenue)}
              </span>
            </div>
            <div
              className="h-2.5 overflow-hidden rounded-full bg-gray-100"
              role="img"
              aria-label={`${product.name}: ${formatMoney(revenue)} in sales`}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${width}%`,
                  backgroundColor: CHART_COLORS[index % CHART_COLORS.length],
                }}
              />
            </div>
            <p className="analytics-product-quantity mt-1 text-[12px] text-gray-500">
              {product.quantitySold} unit{product.quantitySold === 1 ? "" : "s"}{" "}
              sold
            </p>
          </div>
        );
      })}
    </div>
  );
};

const Analytics = () => {
  const initialPeriod = useMemo(defaultPeriod, []);
  const [from, setFrom] = useState(initialPeriod.from);
  const [to, setTo] = useState(initialPeriod.to);
  const [requestedPeriod, setRequestedPeriod] = useState(initialPeriod);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locked, setLocked] = useState(false);
  const [error, setError] = useState("");
  const [rangeError, setRangeError] = useState("");
  const timeZone = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    [],
  );

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      setReport(null);
      try {
        const params = new URLSearchParams({
          from: requestedPeriod.from,
          to: requestedPeriod.to,
          timeZone,
        });
        const { data } = await api.get(`/analytics?${params.toString()}`);
        if (!active) return;
        setReport(data.report);
        setLocked(false);
      } catch (err) {
        if (!active) return;
        if (
          err.response?.status === 403 &&
          err.response?.data?.code === "PREMIUM_REQUIRED"
        ) {
          setLocked(true);
          setReport(null);
        } else {
          setError(
            err.response?.data?.message ||
              "Could not load analytics for this period.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [requestedPeriod, timeZone]);

  const handleRangeSubmit = (event) => {
    event.preventDefault();
    setRangeError("");
    if (!from || !to || from > to) {
      setRangeError("Choose a valid start date on or before the end date.");
      return;
    }
    const span =
      (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) /
        86400000 +
      1;
    if (span > 366) {
      setRangeError("Choose a date range of no more than 366 days.");
      return;
    }
    setRequestedPeriod({ from, to });
  };

  const expenseChartItems = (report?.expenseBreakdown || []).map((item) => ({
    label: item.category,
    value: item.amount,
  }));
  const productCount = Number(report?.stock?.productCount) || 0;
  const lowStockCount = Number(report?.stock?.lowStockCount) || 0;
  const outOfStockCount = Number(report?.stock?.outOfStockCount) || 0;
  const stockChartItems = [
    {
      label: "In stock",
      value: Math.max(0, productCount - lowStockCount - outOfStockCount),
    },
    { label: "Low stock", value: lowStockCount },
    { label: "Out of stock", value: outOfStockCount },
  ];
  const purchaseMonths = new Map();
  (report?.trends || []).forEach((item) => {
    const date = new Date(`${item.date}T00:00:00.000Z`);
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
    const label = date.toLocaleDateString(undefined, { month: "short", year: "2-digit", timeZone: "UTC" });
    purchaseMonths.set(key, {
      label,
      value: (purchaseMonths.get(key)?.value || 0) + Number(item.purchaseSpend || 0),
    });
  });
  const purchaseTrendData = [...purchaseMonths.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, value]) => value);

  if (loading) return <PageSkeleton variant="analytics" />;

  return (
    <div className="page-shell page-enter analytics-page">
      <style>{`
        @media (max-width: 639px) {
          /* Revenue Trend has its own SVG; keep it inside the card while
             retaining the improved mobile labels and slot-bounded bars. */
          .analytics-page .analytics-revenue-svg {
            display: block;
            width: 100%;
            max-width: 100%;
            margin-left: 0;
            margin-right: 0;
            overflow: hidden;
          }
          .analytics-page .analytics-revenue-svg text[font-size="13"] { font-size: 16.5px !important; }
          .analytics-page .analytics-revenue-bar { transform: scaleX(1.1); transform-box: fill-box; transform-origin: center; }
          .analytics-page .analytics-revenue-legend { font-size: 13.5px !important; }
          .analytics-page .analytics-revenue-periods { font-size: 11.5px !important; }
          .analytics-page .analytics-chart-section h2 { font-size: 14.5px !important; line-height: 1.35 !important; }
          .analytics-page .analytics-chart-section > p.mt-1 { font-size: 11.5px !important; line-height: 1.45 !important; }
          .analytics-page .analytics-chart-section .chart-mobile-legend { font-size: 13.5px !important; }
          .analytics-page .analytics-product-label { font-size: 13.5px !important; }
          .analytics-page .analytics-product-quantity { font-size: 11.5px !important; }
          .analytics-page .analytics-donut-total { font-size: 18px !important; }
          .analytics-page .analytics-donut-caption { font-size: 11px !important; }
        }
      `}</style>
      <div className="page-header">
        <div>
          <p className="section-label">Premium insights</p>
          <h1 className="page-title mt-2">Analytics</h1>
          <p className="page-subtitle">
            Understand sales, inventory costs and operating expenses over a
            selected period.
          </p>
        </div>
      </div>

      {locked && (
        <section
          className="surface-card p-5 sm:p-6"
          aria-labelledby="premium-analytics-title"
        >
          <div className="flex items-start gap-3">
            <span
              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-brand-light text-brand-dark"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 1 1 8 0v3" />
              </svg>
            </span>
            <div>
              <h2
                id="premium-analytics-title"
                className="text-lg font-semibold"
              >
                Analytics is part of Premium
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-gray-600">
                Premium brings date-range sales and purchase trends,
                weighted-average cost of goods sold, gross and net profit,
                expense analysis, product performance and stock insights. Basic
                expense entry and the normal purchase-to-sale workflow remain
                available on Free.
              </p>
            </div>
          </div>
          <div className="relative mt-5 overflow-hidden rounded-lg border border-gray-200 bg-[#F7F9FC] p-4 sm:p-5">
            <div
              aria-hidden="true"
              className="pointer-events-none select-none blur-[3px] opacity-70"
            >
              <div className="summary-strip grid grid-cols-2 sm:grid-cols-4">
                {[["Revenue", "—"], ["Cost of goods sold", "—"], ["Gross profit", "—"], ["Net profit", "—"]].map(([label, value]) => (
                  <div className="summary-item" key={label}><p className="summary-label">{label}</p><p className="summary-value">{value}</p></div>
                ))}
              </div>
              <div className="mt-3 h-24 rounded-md border border-gray-200 bg-white" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center p-4">
              <p className="max-w-md rounded-md border border-gray-200 bg-white px-4 py-3 text-center text-sm font-medium text-gray-700 shadow-sm">
                Premium access is required to view business financial data. Plan
                pricing and billing will be configured in Settings.
              </p>
            </div>
          </div>
        </section>
      )}
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      {report && (
        <>
          <form
            onSubmit={handleRangeSubmit}
            className="mb-6 flex flex-col gap-3 border-b border-[var(--sw-line)] pb-5 sm:flex-row sm:items-end sm:justify-between"
          >
            <div className="grid w-full grid-cols-2 gap-3 sm:w-auto">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="analytics-from"
                  className="text-xs font-semibold text-gray-600"
                >
                  From
                </label>
                <input
                  id="analytics-from"
                  type="date"
                  value={from}
                  max={to}
                  onChange={(event) => setFrom(event.target.value)}
                  className="w-full min-w-0 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="analytics-to"
                  className="text-xs font-semibold text-gray-600"
                >
                  To
                </label>
                <input
                  id="analytics-to"
                  type="date"
                  value={to}
                  min={from}
                  max={localDate(new Date())}
                  onChange={(event) => setTo(event.target.value)}
                  className="w-full min-w-0 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto"
            >
              Update report
            </Button>
          </form>
          {rangeError && (
            <div
              role="alert"
              className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800"
            >
              {rangeError}
            </div>
          )}
          {error && (
            <div
              role="alert"
              className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger"
            >
              {error}
            </div>
          )}

          {!report.cogsCoverage.complete && (
            <div
              role="status"
              className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            >
              Cost history is incomplete for {report.cogsCoverage.unknownLines}{" "}
              sale line{report.cogsCoverage.unknownLines === 1 ? "" : "s"} (
              {report.cogsCoverage.unknownUnits} unit
              {report.cogsCoverage.unknownUnits === 1 ? "" : "s"}). COGS, gross
              profit and net profit are withheld rather than estimated from
              current product costs. New sales capture weighted-average cost
              when it is known.
            </div>
          )}

          <section
            className="summary-strip grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5"
            aria-label="Financial summary"
          >
            <MetricCard
              label="Sales revenue"
              value={formatMoney(report.metrics.revenue)}
              hint={`${report.metrics.salesCount} recorded sale${report.metrics.salesCount === 1 ? "" : "s"}`}
              highlight
            />
            <MetricCard
              label="Cost of goods sold"
              value={formatMoney(report.metrics.cogs)}
              hint="Weighted-average cost at sale"
            />
            <MetricCard
              label="Gross profit"
              value={formatMoney(report.metrics.grossProfit)}
              hint="Revenue less COGS"
            />
            <MetricCard
              label="Operating expenses"
              value={formatMoney(report.metrics.expenses)}
              hint={`${report.metrics.expensesCount} expense record${report.metrics.expensesCount === 1 ? "" : "s"}`}
            />
            <MetricCard
              label="Net profit / loss"
              value={formatMoney(report.metrics.netProfit)}
              hint="Gross profit less expenses"
            />
          </section>
          <div className="mt-3 rounded-md bg-[#E8EFF6] px-4 py-3 text-sm text-gray-700">
            <span className="font-semibold">Inventory purchases:</span>{" "}
            {formatMoney(report.metrics.purchaseSpend)} across{" "}
            {report.metrics.purchasesCount} purchase record
            {report.metrics.purchasesCount === 1 ? "" : "s"}. Purchase spend is
            shown separately and is not subtracted as COGS.
          </div>
          <section className="mt-5 border-b border-[var(--sw-line)] pb-5" aria-labelledby="business-overview-title">
            <h2 id="business-overview-title" className="mt-1 text-base font-semibold">Your Business Overview</h2>
            <p className="mt-3 text-sm leading-6 text-gray-700">
              Between {formatDay(report.period.from)} and {formatDay(report.period.to)}, your business recorded{" "}
              <strong>{report.metrics.salesCount.toLocaleString()} sale{report.metrics.salesCount === 1 ? "" : "s"}</strong>,
              generating <strong>{formatMoney(report.metrics.revenue)}</strong> in sales revenue.
              You spent <strong>{formatMoney(report.metrics.purchaseSpend)}</strong> acquiring inventory across{" "}
              {report.metrics.purchasesCount.toLocaleString()} purchase record{report.metrics.purchasesCount === 1 ? "" : "s"},
              and recorded <strong>{formatMoney(report.metrics.expenses)}</strong> in operating expenses.
            </p>
            {report.cogsCoverage.complete ? (
              <p className="mt-2 text-sm leading-6 text-gray-700">
                After accounting for the cost of items sold, your business made a{" "}
                <strong>{Number(report.metrics.grossProfit) < 0 ? "gross loss" : "gross profit"} of {formatMoney(Math.abs(Number(report.metrics.grossProfit) || 0))}</strong>.
                After operating expenses, the result was a{" "}
                <strong>{Number(report.metrics.netProfit) < 0 ? "net loss" : "net profit"} of {formatMoney(Math.abs(Number(report.metrics.netProfit) || 0))}</strong>.
              </p>
            ) : (
              <p className="mt-2 text-sm leading-6 text-amber-800">
                Profit figures cannot be confirmed for this period because cost history is missing for some sold items. StoreWise has withheld gross and net profit rather than estimating them.
              </p>
            )}
            <p className="mt-2 text-xs text-gray-500">
              Inventory purchases are shown separately from cost of goods sold because some purchased items may still be in stock.
            </p>
          </section>

          <section
            className="mt-5 grid min-w-0 gap-5 xl:grid-cols-2"
            aria-label="Analytics charts"
          >
            <article className="analytics-chart-section min-w-0 border-b border-[var(--sw-line)] pb-5">
              <p className="section-label">Revenue trend</p>
              <h2 className="mt-1 text-base font-semibold">
                Sales revenue over time
              </h2>
              <p className="mt-1 text-[13px] text-gray-600">
                Long date ranges are grouped into up to 24 periods for
                readability.
              </p>
              <RevenueTrendChart trends={report.trends} />
            </article>

            <article className="analytics-chart-section min-w-0 border-b border-[var(--sw-line)] pb-5">
              <p className="section-label">Purchase trend</p>
              <h2 className="mt-1 text-base font-semibold">Inventory spending over time</h2>
              <p className="mt-1 text-[13px] text-gray-600">Monthly money spent acquiring stock in the selected period.</p>
              <div className="mt-4">
                <BarChart
                  data={purchaseTrendData}
                  ariaLabel="Monthly inventory purchase spending"
                  valueLabel="Purchase spending"
                  emptyMessage="No inventory purchases were recorded in this period."
                  formatValue={formatCompactMoney}
                  color="#527FA5"
                />
              </div>
            </article>

            <article className="analytics-chart-section min-w-0 border-b border-[var(--sw-line)] pb-5">
              <p className="section-label">Expense analysis</p>
              <h2 className="mt-1 text-base font-semibold">
                Spend by category
              </h2>
              {expenseChartItems.length === 0 ? (
                <p className="mt-4 text-sm text-gray-500">
                  No expenses were recorded in this period.
                </p>
              ) : (
                <div className="mt-4 grid min-w-0 items-center gap-4 sm:grid-cols-[160px_minmax(0,1fr)]">
                  <DonutChart
                    items={expenseChartItems}
                    centerValue={formatCompactMoney(report.metrics.expenses)}
                    centerLabel="expenses"
                    ariaLabel="Donut chart of expenses by category"
                    formatValue={formatMoney}
                  />
                  <DonutLegend
                    items={expenseChartItems}
                    formatValue={formatMoney}
                  />
                </div>
              )}
            </article>

            <article className="analytics-chart-section min-w-0 border-b border-[var(--sw-line)] pb-5">
              <p className="section-label">Product performance</p>
              <h2 className="mt-1 text-base font-semibold">
                Top products by sales
              </h2>
              <TopProductsBarChart products={report.topProducts} />
            </article>

            <article className="analytics-chart-section min-w-0 border-b border-[var(--sw-line)] pb-5">
              <p className="section-label">Current inventory</p>
              <h2 className="mt-1 text-base font-semibold">Stock status</h2>
              {productCount === 0 ? (
                <p className="mt-4 text-sm text-gray-500">
                  There are no products in this inventory yet.
                </p>
              ) : (
                <div className="mt-4 grid min-w-0 items-center gap-4 sm:grid-cols-[160px_minmax(0,1fr)]">
                  <DonutChart
                    items={stockChartItems}
                    centerValue={productCount.toLocaleString()}
                    centerLabel="products"
                    ariaLabel="Donut chart of products by stock status"
                    formatValue={(value) => Number(value).toLocaleString()}
                  />
                  <DonutLegend
                    items={stockChartItems}
                    formatValue={(value) => Number(value).toLocaleString()}
                  />
                </div>
              )}
              <p className="mt-3 text-xs text-gray-500">
                Current product status, not a historical stock balance.
              </p>
            </article>
          </section>

          <section
            className="surface-card mt-5 overflow-hidden"
            aria-labelledby="analytics-time-series-title"
          >
            <div className="border-b border-gray-100 px-5 py-4">
              <p className="section-label">Time series</p>
              <h2
                id="analytics-time-series-title"
                className="mt-1 text-base font-semibold"
              >
                Sales, purchases and expenses
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Sales follow your device time zone; purchase and expense dates
                use the date recorded.
              </p>
            </div>
            <div className="max-h-[420px] overflow-auto">
              <table className="w-full min-w-[540px] text-sm">
                <thead className="sticky top-0 bg-gray-50 text-left">
                  <tr>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Sales</th>
                    <th className="px-4 py-3 font-medium">Purchases</th>
                    <th className="px-4 py-3 font-medium">Expenses</th>
                  </tr>
                </thead>
                <tbody>
                  {[...report.trends].reverse().map((item) => (
                    <tr key={item.date} className="border-t border-gray-100">
                      <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                        {formatDay(item.date)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium">
                        {formatMoney(item.revenue)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                        {formatMoney(item.purchaseSpend)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                        {formatMoney(item.expenses)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default Analytics;
