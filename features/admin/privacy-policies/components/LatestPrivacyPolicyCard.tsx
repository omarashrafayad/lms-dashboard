"use client"

import * as React from "react"
import Link from "next/link"
import {
  ShieldCheck,
  Calendar,
  Tag,
  Eye,
  Pencil,
  Globe,
  FileText,
} from "lucide-react"
import { PrivacyPolicyItem } from "../types/privacyPolicy.types"

export interface LatestPrivacyPolicyCardProps {
  policy?: PrivacyPolicyItem | null
  isLoading?: boolean
  onEdit?: (policy: PrivacyPolicyItem) => void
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

function formatDate(iso?: string | null): string | null {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function LatestPrivacyPolicyCard({
  policy,
  isLoading = false,
  onEdit,
}: LatestPrivacyPolicyCardProps) {
  if (isLoading) {
    return (
      <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs animate-pulse flex flex-col gap-3">
        <div className="h-4 w-44 rounded bg-zinc-200/80" />
        <div className="h-5 w-72 rounded bg-zinc-200/80" />
        <div className="h-3 w-full max-w-xl rounded bg-zinc-100" />
      </div>
    )
  }

  if (!policy) {
    return (
      <div className="p-5 rounded-2xl bg-gradient-to-r from-[#FAFBFD] to-[#FFF9EE]/60 border border-dashed border-[#243B53]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="size-10 rounded-xl bg-[#243B53]/8 text-[#243B53] flex items-center justify-center shrink-0">
            <FileText className="size-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
              Latest Active Policy
            </span>
            <h2 className="text-sm font-bold text-[#243B53] mt-0.5">
              No published privacy policy yet
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Create and publish a privacy policy to make it active across web
              and mobile portals.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const effectiveFormatted = formatDate(policy.effectiveDate)
  const publishedFormatted = formatDate(policy.publishedAt || policy.createdAt)

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-white via-white to-[#FFF9EE]/80 border border-[#FFB543]/40 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-5">
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <div className="size-11 rounded-2xl bg-[#243B53] text-[#FFB543] flex items-center justify-center shrink-0 shadow-xs">
          <ShieldCheck className="size-5" />
        </div>

        <div className="min-w-0 flex-1 flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[10px] font-extrabold uppercase tracking-wider">
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Latest Active Policy
            </span>

            {policy.version && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#243B53]/8 text-[#243B53] border border-[#243B53]/15 text-[10px] font-extrabold">
                <Tag className="size-3 text-[#F59E0B]" />
                {policy.version}
              </span>
            )}

            <span className="text-[11px] font-mono text-zinc-400">
              Order #{policy.order}
            </span>
          </div>

          <Link
            href={`/privacy-policies/${policy.id}`}
            className="text-base font-extrabold text-[#243B53] hover:text-[#D97706] transition-colors truncate"
          >
            {policy.title || "Untitled Privacy Policy"}
          </Link>

          {(policy.summary || policy.content) && (
            <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed max-w-3xl">
              {policy.summary || stripHtmlPreview(policy.content)}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[11px] font-medium text-zinc-400">
            {effectiveFormatted && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="size-3.5 text-[#F59E0B]" />
                Effective: <strong className="text-[#243B53]">{effectiveFormatted}</strong>
              </span>
            )}
            {publishedFormatted && (
              <span className="inline-flex items-center gap-1">
                <Globe className="size-3.5 text-[#0D9488]" />
                Published: <strong className="text-[#243B53]">{publishedFormatted}</strong>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <Link
          href={`/privacy-policies/${policy.id}`}
          className="inline-flex items-center justify-center gap-1.5 h-9.5 px-4 rounded-xl bg-[#243B53] hover:bg-[#1E3348] text-white text-xs font-bold shadow-xs transition-colors"
        >
          <Eye className="size-3.5 text-[#FFB543]" />
          <span>View Document</span>
        </Link>

        {onEdit && (
          <button
            type="button"
            onClick={() => onEdit(policy)}
            className="inline-flex items-center justify-center gap-1.5 h-9.5 px-4 rounded-xl border border-zinc-200 bg-white hover:bg-amber-50 hover:border-[#FFB543] text-[#243B53] hover:text-[#D97706] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Pencil className="size-3.5" />
            <span>Edit</span>
          </button>
        )}
      </div>
    </div>
  )
}
