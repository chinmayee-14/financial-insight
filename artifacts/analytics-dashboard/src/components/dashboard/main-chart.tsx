import { useState, useMemo, useCallback } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Brush,
  Legend,
  ReferenceLine,
} from "recharts";
import { formatNumber } from "@/lib/utils";
import { motion } from "framer-motion";
import { RotateCcw, TrendingUp } from "lucide-react";

interface MainChartProps {
  data: Record<string, unknown>[];
  dateColumn: string | null;
  primaryColumn: string;
  numericColumns?: string[];
  showForecast?: boolean;
}

type FilterKey = "1M" | "3M" | "6M" | "10M" | "MAX";

const TIME_FILTERS: { label: FilterKey; days: number }[] = [
  { label: "1M", days: 30 },
  { label: "3M", days: 90 },
  { label: "6M", days: 180 },
  { label: "10M", days: 300 },
  { label: "MAX", days: Infinity },
];

/* ── LTTB downsampling ── */
function lttb(yValues: number[], threshold: number): number[] {
  const n = yValues.length;
  if (threshold >= n || threshold <= 2) return yValues.map((_, i) => i);
  const sampled: number[] = [0];
  const bucketSize = (n - 2) / (threshold - 2);
  let a = 0;
  for (let bucket = 0; bucket < threshold - 2; bucket++) {
    const nextStart = Math.floor((bucket + 1) * bucketSize) + 1;
    const nextEnd = Math.min(Math.floor((bucket + 2) * bucketSize) + 1, n);
    let avgY = 0;
    for (let k = nextStart; k < nextEnd; k++) avgY += yValues[k];
    avgY /= nextEnd - nextStart;
    const avgX = (nextStart + nextEnd - 1) / 2;
    const rangeStart = Math.floor(bucket * bucketSize) + 1;
    const rangeEnd = Math.min(Math.floor((bucket + 1) * bucketSize) + 1, n);
    let maxArea = -1, bestIdx = rangeStart;
    const ax = a, ay = yValues[a];
    for (let j = rangeStart; j < rangeEnd; j++) {
      const area = Math.abs((ax - avgX) * (yValues[j] - ay) - (ax - j) * (avgY - ay)) * 0.5;
      if (area > maxArea) { maxArea = area; bestIdx = j; }
    }
    sampled.push(bestIdx);
    a = bestIdx;
  }
  sampled.push(n - 1);
  return sampled;
}

/* ── Linear regression ── */
function linearRegression(yValues: number[]): { slope: number; intercept: number } {
  const n = yValues.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  for (let i = 0; i < n; i++) {
    sumX += i; sumY += yValues[i]; sumXY += i * yValues[i]; sumX2 += i * i;
  }
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

function parseDate(val: unknown): Date | null {
  if (!val) return null;
  const str = String(val).trim();
  const d = new Date(str.length === 7 ? str + "-01" : str);
  return isNaN(d.getTime()) ? null : d;
}

function fmtXLabel(date: Date | null, idx: number): string {
  if (!date) return `Row ${idx + 1}`;
  return date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
}

function sma(arr: number[], period: number, i: number): number | null {
  if (i < period - 1) return null;
  let s = 0;
  for (let j = 0; j < period; j++) s += arr[i - j];
  return s / period;
}

const BLUE = "#3b82f6";
const ORANGE = "#f59e0b";
const GRAY = "#9ca3af";
const VOL_CLR = "#c7d2fe";
const FORECAST = "#f97316";
const MAX_POINTS = 350;

export function MainChart({ data, dateColumn, primaryColumn, numericColumns = [], showForecast = false }: MainChartProps) {
  const [activeFilter, setActiveFilter] = useState<FilterKey>("MAX");
  const [brushStart, setBrushStart] = useState<number | undefined>(undefined);
  const [brushEnd, setBrushEnd] = useState<number | undefined>(undefined);
  const [forecastEnabled, setForecastEnabled] = useState(true);

  const volumeColumn = useMemo(() => numericColumns.find((c) => /vol/i.test(c)) ?? null, [numericColumns]);

  const { chartData, forecastData, regression } = useMemo(() => {
    if (!data.length) return { chartData: [], forecastData: [], regression: null };

    let rows = [...data].sort((a, b) => {
      const da = parseDate(a[dateColumn ?? ""]);
      const db = parseDate(b[dateColumn ?? ""]);
      return da && db ? da.getTime() - db.getTime() : 0;
    });

    if (activeFilter !== "MAX") {
      const days = TIME_FILTERS.find((f) => f.label === activeFilter)!.days;
      if (dateColumn) {
        // Date-based filter: use cutoff from latest date in dataset
        const latest = parseDate(rows.at(-1)?.[dateColumn]);
        if (latest) {
          const cutoff = new Date(latest.getTime() - days * 86_400_000);
          const filtered = rows.filter((r) => { const d = parseDate(r[dateColumn]); return d && d >= cutoff; });
          // Only apply if we get at least 2 rows, else fall back to index-based
          rows = filtered.length >= 2 ? filtered : rows.slice(-days);
        } else {
          // Date column exists but values aren't parseable — use index-based slice
          rows = rows.slice(-days);
        }
      } else {
        // No date column — index-based: last N rows
        rows = rows.slice(-days);
      }
    }

    const rawVals = rows.map((r) => {
      const v = parseFloat(String(r[primaryColumn] ?? "").replace(/[$,%]/g, ""));
      return isNaN(v) ? 0 : v;
    });

    const reg = linearRegression(rawVals);

    const full = rows.map((r, i) => {
      const date = dateColumn ? parseDate(r[dateColumn]) : null;
      const raw = rawVals[i];
      const s5 = sma(rawVals, 5, i) ?? raw;
      const s50 = sma(rawVals, 50, i);
      const s200 = sma(rawVals, 200, i);
      const vol = volumeColumn
        ? ((v) => (isNaN(v) ? null : v))(parseFloat(String(r[volumeColumn] ?? "").replace(/[$,%]/g, "")))
        : null;
      const trend = reg.intercept + reg.slope * i;
      return {
        displayDate: fmtXLabel(date, i),
        Price: s5,
        "50 DMA": s50,
        "200 DMA": s200,
        Volume: vol,
        Trend: Math.max(0, trend),
        _isForecast: false,
      };
    });

    const downsampled = full.length <= MAX_POINTS ? full : lttb(rawVals, MAX_POINTS).map((i) => full[i]);

    // Generate forecast points
    const forecastPoints = showForecast ? (() => {
      const n = rawVals.length;
      const forecastN = Math.max(10, Math.round(n * 0.15));
      const lastDate = dateColumn ? parseDate(rows.at(-1)?.[dateColumn]) : null;
      return Array.from({ length: forecastN }, (_, fi) => {
        const xi = n + fi;
        const forecastVal = Math.max(0, reg.intercept + reg.slope * xi);
        let dateLabel = `+${fi + 1}`;
        if (lastDate) {
          const fd = new Date(lastDate.getTime() + (fi + 1) * 30 * 86_400_000);
          dateLabel = fmtXLabel(fd, xi);
        }
        return {
          displayDate: dateLabel,
          Price: null,
          "50 DMA": null,
          "200 DMA": null,
          Volume: null,
          Trend: null,
          Forecast: forecastVal,
          _isForecast: true,
        };
      });
    })() : [];

    return { chartData: downsampled, forecastData: forecastPoints, regression: reg };
  }, [data, dateColumn, primaryColumn, activeFilter, volumeColumn, showForecast]);

  const combinedData = useMemo(() => [
    ...chartData,
    ...(forecastEnabled && showForecast ? forecastData : []),
  ], [chartData, forecastData, forecastEnabled, showForecast]);

  const yDomain = useMemo<[number, number] | ["auto", "auto"]>(() => {
    const vals = combinedData
      .map((d) => d.Price as number | null)
      .filter((v): v is number => v != null);
    const forecastVals = forecastEnabled ? forecastData.map((d) => d.Forecast as number | null).filter((v): v is number => v != null) : [];
    const all = [...vals, ...forecastVals];
    if (!all.length) return ["auto", "auto"];
    const lo = Math.min(...all), hi = Math.max(...all);
    const pad = (hi - lo) * 0.08;
    return [Math.max(0, lo - pad), hi + pad];
  }, [combinedData, forecastEnabled, forecastData]);

  const hasEnough50 = useMemo(() => chartData.some((d) => d["50 DMA"] != null), [chartData]);
  const hasEnough200 = useMemo(() => chartData.some((d) => d["200 DMA"] != null), [chartData]);
  const firstForecastDate = forecastData[0]?.displayDate;
  const resetZoom = useCallback(() => { setBrushStart(undefined); setBrushEnd(undefined); }, []);

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) => {
    if (!active || !payload?.length) return null;
    const entries = payload.filter((e) => e.value != null && !String(e.name).startsWith("_"));
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-2xl p-3 text-xs min-w-[160px]">
        <p className="font-semibold text-gray-800 mb-2 pb-1.5 border-b border-gray-100">{label}</p>
        {entries.map((e, i) => (
          <div key={i} className="flex items-center gap-2 mb-1.5">
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: e.color }} />
            <span className="text-gray-500 flex-1">{e.name}:</span>
            <span className="font-mono font-semibold text-gray-800">{formatNumber(e.value)}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white border border-gray-200 rounded-2xl shadow-lg overflow-visible"
    >
      {/* Controls */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 flex-wrap gap-2">
        <div className="flex items-center gap-0.5">
          {TIME_FILTERS.map(({ label }) => {
            const active = activeFilter === label;
            return (
              <button
                key={label}
                onClick={() => { setActiveFilter(label); resetZoom(); }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all duration-150 ${active ? "bg-blue-600 text-white shadow-sm" : "text-gray-500 hover:text-gray-800 hover:bg-gray-100"}`}
              >
                {label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          {showForecast && (
            <button
              onClick={() => setForecastEnabled((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${forecastEnabled ? "bg-orange-50 border-orange-200 text-orange-700" : "bg-gray-50 border-gray-200 text-gray-400"}`}
            >
              <TrendingUp className="w-3 h-3" />
              Forecast {forecastEnabled ? "On" : "Off"}
            </button>
          )}
          {(brushStart != null || brushEnd != null) && (
            <button onClick={resetZoom} className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 transition-all">
              <RotateCcw className="w-3 h-3" /> Reset Zoom
            </button>
          )}
          {regression && (
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${regression.slope >= 0 ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
              {regression.slope >= 0 ? "↑" : "↓"} {regression.slope >= 0 ? "Upward" : "Downward"} Trend
            </span>
          )}
        </div>
      </div>

      {/* Chart */}
      <div className="px-2 pt-4 pb-0" style={{ height: 440 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={combinedData} margin={{ top: 8, right: 64, left: 8, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis
              dataKey="displayDate"
              tick={{ fill: "#9ca3af", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              angle={-30}
              textAnchor="end"
              interval="preserveStartEnd"
              height={44}
              dy={4}
            />
            {volumeColumn && (
              <YAxis yAxisId="vol" orientation="left" tick={{ fill: "#9ca3af", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => formatNumber(v)} width={48} />
            )}
            <YAxis
              yAxisId="price"
              orientation="right"
              domain={yDomain}
              tick={{ fill: "#9ca3af", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => formatNumber(v)}
              width={58}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: "11px", paddingTop: "4px" }}
              formatter={(value) => <span style={{ color: "#6b7280" }}>{value}</span>}
            />

            {/* Forecast boundary line */}
            {forecastEnabled && firstForecastDate && (
              <ReferenceLine yAxisId="price" x={firstForecastDate} stroke="#fdba74" strokeDasharray="4 4" label={{ value: "Forecast →", position: "insideTopLeft", fontSize: 9, fill: "#f97316" }} />
            )}

            {volumeColumn && (
              <Bar yAxisId="vol" dataKey="Volume" fill={VOL_CLR} opacity={0.45} radius={[2, 2, 0, 0]} maxBarSize={10} name="Volume" />
            )}
            <Line yAxisId="price" type="monotone" dataKey="Price" stroke={BLUE} strokeWidth={2.5} dot={false} activeDot={{ r: 4, strokeWidth: 0 }} name={primaryColumn} connectNulls={false} />
            {hasEnough50 && (
              <Line yAxisId="price" type="monotone" dataKey="50 DMA" stroke={ORANGE} strokeWidth={1.5} strokeDasharray="5 5" dot={false} activeDot={false} name="50 DMA" connectNulls />
            )}
            {hasEnough200 && (
              <Line yAxisId="price" type="monotone" dataKey="200 DMA" stroke={GRAY} strokeWidth={1.5} dot={false} activeDot={false} name="200 DMA" connectNulls />
            )}
            {forecastEnabled && showForecast && (
              <Line yAxisId="price" type="monotone" dataKey="Forecast" stroke={FORECAST} strokeWidth={2} strokeDasharray="6 3" dot={{ r: 2, fill: FORECAST }} activeDot={{ r: 4 }} name="Forecast" connectNulls />
            )}

            <Brush
              dataKey="displayDate"
              height={22}
              stroke="#e5e7eb"
              fill="#f9fafb"
              travellerWidth={6}
              startIndex={brushStart}
              endIndex={brushEnd}
              onChange={(e) => { setBrushStart(e.startIndex); setBrushEnd(e.endIndex); }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Bottom legend strip */}
      <div className="px-5 py-3 border-t border-gray-100 text-xs text-gray-500 flex flex-wrap gap-x-5 gap-y-1">
        <span><span style={{ color: BLUE }}>●</span> {primaryColumn} (5-period smoothed)</span>
        {hasEnough50 && <span><span style={{ color: ORANGE }}>- -</span> 50 DMA</span>}
        {hasEnough200 && <span><span style={{ color: GRAY }}>—</span> 200 DMA</span>}
        {forecastEnabled && showForecast && <span><span style={{ color: FORECAST }}>- -</span> Linear Regression Forecast</span>}
        {volumeColumn && <span><span style={{ color: VOL_CLR }}>█</span> Volume</span>}
      </div>
    </motion.div>
  );
}
