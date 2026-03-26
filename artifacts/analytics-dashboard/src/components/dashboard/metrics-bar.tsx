import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, BarChart3, Hash, Calendar, Tag } from "lucide-react";
import { formatNumber, formatPercent } from "@/lib/utils";
type DataMetrics = {
  total?: number | null;
  average?: number | null;
  max?: number | null;
  min?: number | null;
  growthRate?: number | null;
  cagr?: number | null;
  primaryColumn?: string | null;
  columnMetrics: Record<string, { total: number; average: number; max: number; min: number; growthRate?: number | null }>;
};

interface MetricsBarProps {
  metrics: DataMetrics;
  rows: number;
  numericColumns: string[];
  categoryColumns: string[];
  hasDateColumn: boolean;
}

export function MetricsBar({ metrics, rows, numericColumns, categoryColumns, hasDateColumn }: MetricsBarProps) {
  const primaryCol = metrics.primaryColumn;
  const growthRate = metrics.growthRate;

  const GrowthIcon = !growthRate
    ? Minus
    : growthRate > 0
      ? TrendingUp
      : TrendingDown;

  const growthColor = !growthRate
    ? "text-gray-500"
    : growthRate > 0
      ? "text-green-600"
      : "text-red-500";

  const statCards = [
    {
      label: "Total Rows",
      value: formatNumber(rows),
      icon: Hash,
      color: "blue",
    },
    {
      label: "Numeric Cols",
      value: `${numericColumns.length}`,
      icon: BarChart3,
      color: "indigo",
    },
    {
      label: "Category Cols",
      value: `${categoryColumns.length}`,
      icon: Tag,
      color: "violet",
    },
    {
      label: "Date Column",
      value: hasDateColumn ? "Yes" : "No",
      icon: Calendar,
      color: hasDateColumn ? "green" : "gray",
    },
    ...(primaryCol
      ? [
          {
            label: `${primaryCol} Avg`,
            value: formatNumber(metrics.average ?? 0),
            icon: BarChart3,
            color: "blue",
          },
          {
            label: `${primaryCol} Max`,
            value: formatNumber(metrics.max ?? 0),
            icon: TrendingUp,
            color: "green",
          },
          {
            label: `${primaryCol} Min`,
            value: formatNumber(metrics.min ?? 0),
            icon: TrendingDown,
            color: "orange",
          },
          {
            label: "Growth",
            value: formatPercent(growthRate ?? 0),
            icon: GrowthIcon,
            color: growthRate && growthRate > 0 ? "green" : "red",
            valueClass: growthColor,
          },
        ]
      : []),
  ];

  const colorMap: Record<string, string> = {
    blue: "bg-blue-100 text-blue-700",
    indigo: "bg-indigo-100 text-indigo-700",
    violet: "bg-violet-100 text-violet-700",
    green: "bg-green-100 text-green-700",
    orange: "bg-orange-100 text-orange-700",
    red: "bg-red-100 text-red-700",
    gray: "bg-gray-100 text-gray-500",
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
      {statCards.map((card, i) => {
        const Icon = card.icon;
        const iconClass = colorMap[card.color] ?? colorMap.gray;
        return (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide leading-tight">
                {card.label}
              </p>
              <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${iconClass}`}>
                <Icon className="w-3 h-3" />
              </div>
            </div>
            <p className={`text-lg font-bold font-display ${card.valueClass ?? "text-gray-900"}`}>
              {card.value}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}
