"use client"

import * as React from "react"
import { Search, RotateCcw } from "lucide-react"
import { PrivacyPolicyFilterState } from "../types/privacyPolicy.types"
import { cn } from "@/lib/utils"

export interface PrivacyPolicyFiltersProps {
  filters: PrivacyPolicyFilterState
  onFilterChange: (updated: Partial<PrivacyPolicyFilterState>) => void
  onReset: () => void
}

const STATUS_TABS: {
  value: PrivacyPolicyFilterState["status"]
  label: string
}[] = [
  { value: "all", label: "All Policies" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
]

export function PrivacyPolicyFilters({
  filters,
  onFilterChange,
  onReset,
}: PrivacyPolicyFiltersProps) {
  const hasFilters = Boolean(filters.search.trim() || filters.status !== "all")

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-zinc-200/80 shadow-2xs">
      <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
        {/* Search Input */}
        <div className="relative w-full sm:w-72 md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-400 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            placeholder="Search by title, version, or summary..."
            className="w-full h-10 pl-9 pr-3 text-xs bg-zinc-50/70 border border-zinc-200/90 rounded-xl text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-[#F59E0B] focus:ring-2 focus:ring-[#F59E0B]/15 transition-all"
          />
        </div>

        {/* Status Segmented Tabs */}
        <div className="inline-flex flex-wrap items-center p-1 rounded-xl bg-zinc-100/80 border border-zinc-200/60">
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
