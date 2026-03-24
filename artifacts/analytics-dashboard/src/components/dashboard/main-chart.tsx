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
} from "recharts";
import { formatNumber } from "@/lib/utils";
import { motion } from "framer-motion";
import { Bell, ChevronDown, RotateCcw } from "lucide-react";

interface MainChartProps {
  data: Record<string, unknown>[];
  dateColumn: string | null;
  primaryColumn: string;
  numericColumns?: string[];
}

type FilterKey = "1M" | "3M" | "6M" | "10M" | "MAX";

const TIME_FILTERS: { label: FilterKey; days: number }[] = [
  { label: "1M", days: 30 },
  { label: "3M", days: 90 },
  { label: "6M", days: 180 },
  { label: "10M", days: 300 },
  { label: "MAX", days: Infinity },
];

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

const BLUE = "#4f6ef7";
const ORANGE = "#f59e0b";
const GRAY = "#9ca3af";
const VOL_CLR = "#c7d2fe";
const MAX_POINTS = 350;

export function MainChart({ data, dateColumn, primaryColumn, numericColumns = [] }: MainChartProps) {
  const [activeFilter, setActiveFilter] = useState<FilterKey>("MAX");
  const [showMore, setShowMore] = useState(false);
  const [brushStart, setBrushStart] = useState<number | undefined>(undefined);
  const [brushEnd, setBrushEnd] = useState<number | undefined>(undefined);

  const volumeColumn = useMemo(() => numericColumns.find((c) => /vol/i.test(c)) ?? null, [numericColumns]);
  const peColumn = useMemo(() => numericColumns.find((c) => /pe|ratio/i.test(c)) ?? null, [numericColumns]);

  const fullChartData = useMemo(() => {
    if (!data.length) return [];
    let rows = [...data].sort((a, b) => {
      const da = parseDate(a[dateColumn ?? ""]);
      const db = parseDate(b[dateColumn ?? ""]);
      return da && db ? da.getTime() - db.getTime() : 0;
    });
    if (dateColumn && activeFilter !== "MAX") {
      const days = TIME_FILTERS.find((f) => f.label === activeFilter)!.days;
      const latest = parseDate(rows.at(-1)?.[dateColumn]);
      if (latest) {
        const cutoff = new Date(latest.getTime() - days * 86_400_000);
        rows = rows.filter((r) => { const d = parseDate(r[dateColumn]); return d && d >= cutoff; });
      }
    }
    const rawVals = rows.map((r) => {
      const v = parseFloat(String(r[primaryColumn] ?? "").replace(/[$,%]/g, ""));
      return isNaN(v) ? 0 : v;
    });
    const full = rows.map((r, i) => {
      const date = dateColumn ? parseDate(r[dateColumn]) : null;
      const raw = rawVals[i];
      const s5 = sma(rawVals, 5, i) ?? raw;
      const s50 = sma(rawVals, 50, i);
      const s200 = sma(rawVals, 200, i);
      const vol = volumeColumn
        ? ((v) => (isNaN(v) ? null : v))(parseFloat(String(r[volumeColumn] ?? "").replace(/[$,%]/g, "")))
        : null;
      return {
        _rawVal: raw,
        displayDate: fmtXLabel(date, i),
        Price: s5,
        "50 DMA": s50,
        "200 DMA": s200,
        Volume: vol,
      };
    });
    if (full.length <= MAX_POINTS) return full;
    const indices = lttb(rawVals, MAX_POINTS);
    return indices.map((i) => full[i]);
  }, [data, dateColumn, primaryColumn, activeFilter, volumeColumn]);

  const yDomain = useMemo<[number, number] | ["auto", "auto"]>(() => {
    const vals = fullChartData.map((d) => d.Price as number | null).filter((v): v is number => v != null);
    if (!vals.length) return ["auto", "auto"];
    const lo = Math.min(...vals), hi = Math.max(...vals);
    const pad = (hi - lo) * 0.06;
    return [Math.max(0, lo - pad), hi + pad];
  }, [fullChartData]);

  const hasEnough50 = useMemo(() => fullChartData.some((d) => d["50 DMA"] != null), [fullChartData]);
  const hasEnough200 = useMemo(() => fullChartData.some((d) => d["200 DMA"] != null), [fullChartData]);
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
      className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-visible"
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 flex-wrap gap-2">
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
        <div className="flex items-center gap-1.5">
          <div className="relative">
            <button
              onClick={() => setShowMore((v) => !v)}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md border border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50 hover:border-gray-200"
            >
              Overlay <ChevronDown className={`w-3 h-3 transition-transform ${showMore ? "rotate-180" : ""}`} />
            </button>
            {showMore && (
              <div className="absolute right-0 top-full mt-1 w-36 bg-white border border-gray-200 rounded-lg shadow-lg z-20 py-1">
                {["50 DMA", "200 DMA", peColumn ?? "PE Ratio"].filter(Boolean).map((opt) => (
                  <button key={opt} className="w-full text-left px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50" onClick={() => setShowMore(false)}>
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
          {(brushStart != null || brushEnd != null) && (
            <button onClick={resetZoom} className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 transition-all">
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          )}
          <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-600 bg-amber-50 border border-amber-200 rounded-md hover:bg-amber-100 transition-all">
            <Bell className="w-3 h-3" /> Alerts
          </button>
        </div>
      </div>

      <div className="px-2 pt-4 pb-0" style={{ height: 420 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={fullChartData} margin={{ top: 8, right: 60, left: 8, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
            <XAxis dataKey="displayDate" tick={{ fill: "#9ca3af", fontSize: 10 }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" interval="preserveStartEnd" height={44} dy={4} />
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
              width={56}
            />
            <Tooltip content={<CustomTooltip />} />
            {volumeColumn && (
              <Bar yAxisId="vol" dataKey="Volume" fill={VOL_CLR} opacity={0.5} radius={[2, 2, 0, 0]} maxBarSize={12} />
            )}
            <Line yAxisId="price" type="monotone" dataKey="Price" stroke={BLUE} strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 0 }} name={primaryColumn} />
            {hasEnough50 && (
              <Line yAxisId="price" type="monotone" dataKey="50 DMA" stroke={ORANGE} strokeWidth={1.5} strokeDasharray="4 4" dot={false} activeDot={false} />
            )}
            {hasEnough200 && (
              <Line yAxisId="price" type="monotone" dataKey="200 DMA" stroke={GRAY} strokeWidth={1.5} dot={false} activeDot={false} />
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

      <div className="flex flex-wrap items-center justify-center gap-5 py-3 text-xs text-gray-500 border-t border-gray-100">
        <div className="flex items-center gap-1.5"><span className="w-4 h-0.5 rounded" style={{ background: BLUE }} />{primaryColumn}</div>
        {hasEnough50 && <div className="flex items-center gap-1.5"><span className="w-4 border-t-2 border-dashed" style={{ borderColor: ORANGE }} />50 DMA</div>}
        {hasEnough200 && <div className="flex items-center gap-1.5"><span className="w-4 h-0.5 rounded" style={{ background: GRAY }} />200 DMA</div>}
        {volumeColumn && <div className="flex items-center gap-1.5"><span className="w-4 h-3 rounded" style={{ background: VOL_CLR }} />Volume</div>}
      </div>
    </motion.div>
  );
}
