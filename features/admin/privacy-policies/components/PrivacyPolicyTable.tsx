"use client"

import * as React from "react"
import Link from "next/link"
import {
  Eye,
  Pencil,
  Trash2,
  Globe,
  EyeOff,
  Loader2,
  Scale,
  Tag,
} from "lucide-react"
import UniTable, { type UniTableColumn } from "@/components/shared/uniTable"
import { PrivacyPolicyItem } from "../types/privacyPolicy.types"
import { cn } from "@/lib/utils"

export interface PrivacyPolicyTableProps {
  data: PrivacyPolicyItem[]
  pageSize?: number
  serverPagination?: {
    currentPage: number
    totalPages: number
    totalItems: number
    onPageChange: (page: number) => void
    pageSizeOptions?: number[]
    onPageSizeChange?: (pageSize: number) => void
  }
  onEdit: (item: PrivacyPolicyItem) => void
  onDelete: (item: PrivacyPolicyItem) => void
  onTogglePublish: (item: PrivacyPolicyItem) => void
  togglingId?: string | null
  deletingId?: string | null
}

function stripHtmlPreview(html?: string | null): string {
  if (!html) return ""
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "—"
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return "—"
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function PrivacyPolicyTable({
  data,
  pageSize = 20,
  serverPagination,
  onEdit,
  onDelete,
  onTogglePublish,
  togglingId,
  deletingId,
}: PrivacyPolicyTableProps) {
  const columns = React.useMemo<UniTableColumn<PrivacyPolicyItem>[]>(
    () => [
      {
        id: "policy",
        header: "POLICY DOCUMENT",
        headerClassName:
          "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, item) => (
          <div className="flex items-center gap-3 max-w-md">
            <Link
              href={`/privacy-policies/${item.id}`}
              className="size-10 rounded-xl bg-[#243B53]/8 border border-[#243B53]/12 text-[#243B53] hover:bg-[#243B53] hover:text-[#FFB543] flex items-center justify-center shrink-0 transition-colors"
            >
              <Scale className="size-4.5" />
            </Link>
            <div className="flex flex-col min-w-0">
              <Link
                href={`/privacy-policies/${item.id}`}
                className="text-sm font-bold text-[#243B53] hover:text-[#D97706] transition-colors truncate"
              >
                {item.title || "Untitled Privacy Policy"}
              </Link>
              <span className="text-xs text-zinc-500 truncate max-w-[260px] sm:max-w-[340px] mt-0.5">
                {item.summary || stripHtmlPreview(item.content) || "No summary provided"}
              </span>
            </div>
          </div>
        ),
      },
      {
        id: "version",
        header: "VERSION / ORDER",
        headerClassName:
          "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, item) => (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#243B53]/8 text-[#243B53] border border-[#243B53]/12 text-xs font-bold">
              <Tag className="size-3 text-[#F59E0B]" />
              {item.version?.trim() || "—"}
            </span>
            <span className="text-[11px] font-mono font-semibold text-zinc-400">
              #{item.order ?? 0}
            </span>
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
        id: "effectiveDate",
        header: "EFFECTIVE DATE",
        headerClassName:
          "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, item) => (
          <span className="text-xs font-medium text-zinc-700 whitespace-nowrap">
            {formatDate(item.effectiveDate)}
          </span>
        ),
      },
      {
        id: "publishedAt",
        header: "PUBLISHED / UPDATED",
        headerClassName:
          "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, item) => (
          <div className="flex flex-col text-xs whitespace-nowrap">
            <span className="font-medium text-zinc-600">
              {item.publishedAt ? formatDate(item.publishedAt) : "Not published"}
            </span>
            <span className="text-[11px] text-zinc-400">
              Created {formatDate(item.createdAt)}
            </span>
          </div>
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
                href={`/privacy-policies/${item.id}`}
                title="View Policy Document"
                className="size-8 rounded-lg border border-zinc-200 bg-white hover:bg-[#243B53] text-[#243B53] hover:text-white hover:border-[#243B53] flex items-center justify-center transition-colors"
              >
                <Eye className="size-3.5" />
              </Link>

              <button
                type="button"
                onClick={() => onTogglePublish(item)}
                disabled={isToggling}
                title={
                  item.isPublished
                    ? "Unpublish (Move to Draft)"
                    : "Publish Policy"
                }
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
                title="Edit Policy"
                className="size-8 rounded-lg border border-zinc-200 bg-white hover:bg-amber-50 text-zinc-600 hover:text-[#D97706] hover:border-amber-300 flex items-center justify-center transition-colors cursor-pointer"
              >
                <Pencil className="size-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onDelete(item)}
                disabled={isDeleting}
                title="Delete Policy"
                className="size-8 rounded-lg border border-rose-200/80 bg-white hover:bg-rose-50 text-rose-600 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Trash2 className="size-3.5" />
                )}
              </button>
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
        itemLabel="privacy policies"
        emptyMessage="No privacy policies found matching your filters."
        className="rounded-2xl border-zinc-200/80 shadow-2xs"
      />
    </div>
  )
}
