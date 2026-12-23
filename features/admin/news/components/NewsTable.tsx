"use client"

import * as React from "react"
import Link from "next/link"
import { Eye, Pencil, Trash2, Globe, EyeOff, Loader2 } from "lucide-react"
import UniTable, { type UniTableColumn } from "@/components/shared/uniTable"
import { PermissionGate } from "@/components/shared/PermissionGate"
import { NewsItem } from "../types/news.types"
import { NewsCoverImage } from "./NewsCoverImage"
import { cn } from "@/lib/utils"

export interface NewsTableProps {
  data: NewsItem[]
  pageSize?: number
  serverPagination?: {
    currentPage: number
    totalPages: number
    totalItems: number
    onPageChange: (page: number) => void
    pageSizeOptions?: number[]
    onPageSizeChange?: (pageSize: number) => void
  }
  onEdit: (item: NewsItem) => void
  onDelete: (item: NewsItem) => void
  onTogglePublish: (item: NewsItem) => void
  togglingId?: string | null
  deletingId?: string | null
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "—"
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return "—"
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function NewsTable({
  data,
  pageSize = 20,
  serverPagination,
  onEdit,
  onDelete,
  onTogglePublish,
  togglingId,
  deletingId,
}: NewsTableProps) {
  const columns = React.useMemo<UniTableColumn<NewsItem>[]>(
    () => [
      {
        id: "article",
        header: "ARTICLE",
        headerClassName:
          "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, item) => (
          <div className="flex items-center gap-3.5 max-w-md">
            <Link
              href={`/news/${item.id}`}
              className="size-12 rounded-xl overflow-hidden shrink-0 border border-zinc-200/80 block"
            >
              <NewsCoverImage
                newsId={item.id}
                imageUrl={item.imageUrl}
                alt={item.title}
                className="size-full"
                iconClassName="size-5"
              />
            </Link>
            <div className="flex flex-col min-w-0">
              <Link
                href={`/news/${item.id}`}
                className="text-sm font-bold text-[#243B53] hover:text-[#D97706] transition-colors truncate"
              >
                {item.title || "Untitled Article"}
              </Link>
              <span className="text-xs text-zinc-500 line-clamp-1 mt-0.5">
                {item.summary || item.content || "No summary provided"}
              </span>
            </div>
          </div>
        ),
      },
      {
        id: "status",
        header: "STATUS",
        headerClassName:
          "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, item) => (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border",
              item.isPublished
                ? "text-emerald-700 bg-emerald-50 border-emerald-200/70"
                : "text-[#B45309] bg-amber-50 border-amber-200/70"
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                item.isPublished ? "bg-emerald-500" : "bg-[#F59E0B]"
              )}
            />
            {item.isPublished ? "Published" : "Draft"}
          </span>
        ),
      },
      {
        id: "publishedAt",
        header: "PUBLISHED AT",
        headerClassName:
          "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, item) => (
          <span className="text-xs font-medium text-zinc-600 whitespace-nowrap">
            {item.publishedAt ? formatDate(item.publishedAt) : "Not published"}
          </span>
        ),
      },
      {
        id: "createdAt",
        header: "CREATED",
        headerClassName:
          "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, item) => (
          <span className="text-xs text-zinc-500 whitespace-nowrap">
            {formatDate(item.createdAt)}
          </span>
        ),
      },
      {
        id: "actions",
        header: "ACTIONS",
        headerClassName:
          "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase text-right",
        className: "text-right",
        cell: (_, item) => {
          const isToggling = togglingId === item.id
          const isDeleting = deletingId === item.id
          return (
            <div className="flex items-center justify-end gap-1.5">
              <Link
                href={`/news/${item.id}`}
                title="View Details"
                className="size-8 rounded-lg border border-zinc-200 bg-white hover:bg-[#243B53] text-[#243B53] hover:text-white hover:border-[#243B53] flex items-center justify-center transition-colors"
              >
                <Eye className="size-3.5" />
              </Link>

              <PermissionGate permission="content.news.update">
                <button
                  type="button"
                  onClick={() => onTogglePublish(item)}
                  disabled={isToggling}
                  title={item.isPublished ? "Unpublish (Move to Draft)" : "Publish Now"}
                  className={cn(
                    "size-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50",
                    item.isPublished
                      ? "border-amber-200 bg-amber-50 text-[#B45309] hover:bg-amber-100"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  )}
                >
                  {isToggling ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : item.isPublished ? (
                    <EyeOff className="size-3.5" />
                  ) : (
                    <Globe className="size-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  title="Edit Article"
                  className="size-8 rounded-lg border border-zinc-200 bg-white hover:bg-amber-50 text-zinc-600 hover:text-[#D97706] hover:border-amber-300 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Pencil className="size-3.5" />
                </button>
              </PermissionGate>

              <PermissionGate permission="content.news.delete">
                <button
                  type="button"
                  onClick={() => onDelete(item)}
                  disabled={isDeleting}
                  title="Delete Article"
                  className="size-8 rounded-lg border border-rose-200/80 bg-white hover:bg-rose-50 text-rose-600 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isDeleting ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="size-3.5" />
                  )}
                </button>
              </PermissionGate>
            </div>
          )
        },
      },
    ],
    [onEdit, onDelete, onTogglePublish, togglingId, deletingId]
  )

  return (
    <div className="w-full">
      <UniTable
        data={data}
        columns={columns}
        enablePagination={false}
        serverPagination={serverPagination}
        pageSize={pageSize}
        itemLabel="news articles"
        emptyMessage="No news articles found matching your filters."
        className="rounded-2xl border-zinc-200/80 shadow-2xs"
      />
    </div>
  )
}
