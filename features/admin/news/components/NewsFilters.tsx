"use client"

import * as React from "react"
import { Search, RotateCcw } from "lucide-react"
import { NewsFilterState } from "../types/news.types"
import { cn } from "@/lib/utils"

export interface NewsFiltersProps {
  filters: NewsFilterState
  onFilterChange: (updated: Partial<NewsFilterState>) => void
  onReset: () => void
}

const STATUS_TABS: { value: NewsFilterState["status"]; label: string }[] = [
  { value: "all", label: "All Articles" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
]

export function NewsFilters({
  filters,
  onFilterChange,
  onReset,
}: NewsFiltersProps) {
  const hasFilters = Boolean(filters.search.trim() || filters.status !== "all")

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-zinc-200/80 shadow-2xs">
      <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-400 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            placeholder="Search news by title, summary, or content..."
            className="w-full h-10 pl-9 pr-3 text-xs bg-zinc-50/70 border border-zinc-200/90 rounded-xl text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-[#F59E0B] focus:ring-2 focus:ring-[#F59E0B]/15 transition-all"
          />
        </div>

        {/* Status Segmented Tabs */}
        <div className="inline-flex items-center p-1 rounded-xl bg-zinc-100/80 border border-zinc-200/60">
          {STATUS_TABS.map((tab) => {
            const active = filters.status === tab.value
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => onFilterChange({ status: tab.value })}
                className={cn(
                  "px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                  active
                    ? "bg-[#243B53] text-white shadow-2xs"
                    : "text-zinc-600 hover:text-[#243B53]"
                )}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={onReset}
          className="h-10 px-3.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-600 hover:text-[#243B53] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <RotateCcw className="size-3.5" />
          <span>Reset</span>
        </button>
      )}
    </div>
  )
}
