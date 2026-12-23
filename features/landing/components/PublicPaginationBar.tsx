"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface PublicPaginationBarProps {
  currentPage: number
  totalPages: number
  totalItems: number
  pageSize: number
  pageSizeOptions?: number[]
  itemLabel?: string
  onPageChange: (page: number) => void
  onPageSizeChange?: (pageSize: number) => void
  isFetching?: boolean
}

function getVisiblePages(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const pages: (number | "ellipsis")[] = [1]

  if (current > 3) {
    pages.push("ellipsis")
  }

  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  for (let p = start; p <= end; p++) {
    pages.push(p)
  }

  if (current < total - 2) {
    pages.push("ellipsis")
  }

  pages.push(total)
  return pages
}

export function PublicPaginationBar({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  pageSizeOptions = [9, 18, 27],
  itemLabel = "items",
  onPageChange,
  onPageSizeChange,
  isFetching = false,
}: PublicPaginationBarProps) {
  const safeTotalPages = Math.max(1, totalPages)
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endItem = Math.min(totalItems, currentPage * pageSize)
  const pages = getVisiblePages(currentPage, safeTotalPages)

  return (
    <div className="p-4 sm:p-5 rounded-3xl bg-white border border-[#243B53]/12 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
      {/* Left: Range summary + Page size */}
      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-[#627D98]">
        <span>
          Showing{" "}
          <strong className="font-extrabold text-[#243B53]">
            {startItem}–{endItem}
          </strong>{" "}
          of{" "}
          <strong className="font-extrabold text-[#243B53]">
            {totalItems.toLocaleString()}
          </strong>{" "}
          {itemLabel}
        </span>

        {onPageSizeChange && (
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold">Per page:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="h-8 px-2.5 rounded-xl bg-[#F7F9FC] border border-[#243B53]/15 text-xs font-bold text-[#243B53] focus:outline-none focus:border-[#FFB543] cursor-pointer"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Right: Page Controls */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          disabled={currentPage <= 1 || isFetching}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
          className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl bg-white border border-[#243B53]/15 hover:border-[#FFB543] hover:bg-[#FFF9EE] text-xs font-bold text-[#243B53] inline-flex items-center gap-1 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="size-4" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {pages.map((p, idx) =>
          p === "ellipsis" ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-1.5 sm:px-2 text-xs font-bold text-[#829AB1]"
            >
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              disabled={isFetching}
              onClick={() => onPageChange(p)}
              className={`size-8 sm:size-9 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                p === currentPage
                  ? "bg-gradient-to-r from-[#FFB543] to-[#F59E0B] text-white shadow-sm shadow-[#FFB543]/30"
                  : "bg-[#F7F9FC] hover:bg-[#FFF4DE] text-[#243B53] border border-[#243B53]/10"
              }`}
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          disabled={currentPage >= safeTotalPages || isFetching}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
          className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl bg-[#243B53] hover:bg-[#1D3145] text-xs font-bold text-white inline-flex items-center gap-1 shadow-xs transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="size-4 text-[#FFB543]" />
        </button>
      </div>
    </div>
  )
}
