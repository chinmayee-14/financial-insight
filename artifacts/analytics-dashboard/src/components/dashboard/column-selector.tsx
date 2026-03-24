import { useState } from "react";
import { ChevronDown, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ColumnSelectorProps {
  columns: string[];
  selected: string;
  onChange: (col: string) => void;
  label?: string;
}

export function ColumnSelector({ columns, selected, onChange, label = "Primary Column" }: ColumnSelectorProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:border-blue-300 hover:bg-blue-50/40 transition-all shadow-sm"
      >
        <BarChart3 className="w-4 h-4 text-blue-500" />
        <span className="max-w-[140px] truncate">{selected || label}</span>
        <ChevronDown className={cn("w-4 h-4 text-gray-400 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1.5 w-52 bg-white border border-gray-200 rounded-xl shadow-xl z-30 py-1.5 max-h-64 overflow-y-auto">
          <p className="px-3 py-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
          {columns.map((col) => (
            <button
              key={col}
              onClick={() => { onChange(col); setOpen(false); }}
              className={cn(
                "w-full text-left px-3 py-2 text-sm transition-colors",
                selected === col
                  ? "bg-blue-50 text-blue-700 font-semibold"
                  : "text-gray-600 hover:bg-gray-50",
              )}
            >
              {col}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
