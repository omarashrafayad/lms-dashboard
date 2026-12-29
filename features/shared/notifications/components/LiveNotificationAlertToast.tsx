"use client"

import * as React from "react"
import { BellRing, CheckCircle2, ExternalLink, X } from "lucide-react"
import { cn } from "@/lib/utils"

export interface LiveNotificationAlertToastProps {
  title: string
  body?: string | null
  categoryLabel?: string | null
  priority?: string | null
  actionUrl?: string | null
  canMarkRead?: boolean
  onView?: () => void
  onMarkRead?: () => void
  onDismiss: () => void
}

export function LiveNotificationAlertToast({
  title,
  body,
  categoryLabel,
  priority,
  actionUrl,
  canMarkRead,
  onView,
  onMarkRead,
  onDismiss,
}: LiveNotificationAlertToastProps) {
  const normalizedPriority = (priority || "").toLowerCase()
  const isUrgent =
    normalizedPriority === "urgent" || normalizedPriority === "high"
  const isImportant =
    normalizedPriority === "important" || normalizedPriority === "medium"

  return (
    <div className="w-[350px] sm:w-[385px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl bg-white border border-[#243B53]/18 shadow-2xl shadow-[#243B53]/18 ring-1 ring-[#FFB543]/30 animate-in slide-in-from-right-4 fade-in duration-300">
      {/* Top Navy Accent Strip */}
      <div className="flex items-center justify-between gap-2 px-4 py-2 bg-gradient-to-r from-[#243B53] via-[#2B4662] to-[#1E344B] text-white">
        <div className="flex items-center gap-2 min-w-0">
          <span className="relative flex size-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FFB543] opacity-80" />
            <span className="relative inline-flex rounded-full size-2.5 bg-[#FFB543]" />
          </span>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFD27D] truncate">
            New Notification
          </span>
          {categoryLabel && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/12 text-slate-100 capitalize truncate">
              {categoryLabel}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification alert"
          className="size-6 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/12 transition-colors cursor-pointer shrink-0"
        >
          <X className="size-3.5" />
        </button>
      </div>

      {/* Main Content */}
      <div className="p-4 flex items-start gap-3">
        <div
          className={cn(
            "size-10 rounded-xl flex items-center justify-center shrink-0 border",
            isUrgent
              ? "bg-rose-50 border-rose-200 text-rose-600"
              : "bg-[#FFF4DE] border-[#FFB543]/50 text-[#D97706]"
          )}
        >
          <BellRing className="size-5 animate-bounce" />
        </div>

        <div className="flex flex-col gap-1 min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h4 className="text-[13px] font-extrabold text-[#243B53] leading-snug line-clamp-2">
              {title}
            </h4>
            {isUrgent && (
              <span className="px-1.5 py-0.5 rounded-md text-[9px] font-extrabold uppercase bg-rose-100 text-rose-700">
                Urgent
              </span>
            )}
            {isImportant && (
              <span className="px-1.5 py-0.5 rounded-md text-[9px] font-extrabold uppercase bg-amber-100 text-amber-800">
                Important
              </span>
            )}
          </div>

          {body && (
            <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2">
              {body}
            </p>
          )}

          {/* Quick Actions */}
          <div className="flex items-center gap-2 mt-2">
            <button
              type="button"
              onClick={() => {
                onView?.()
                onDismiss()
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white text-[11px] font-bold shadow-2xs transition-all cursor-pointer"
            >
              <span>{actionUrl ? "Open" : "View Inbox"}</span>
              <ExternalLink className="size-3" />
            </button>

            {canMarkRead && onMarkRead && (
              <button
                type="button"
                onClick={() => {
                  onMarkRead()
                  onDismiss()
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200/80 text-[#243B53] text-[11px] font-semibold transition-colors cursor-pointer"
              >
                <CheckCircle2 className="size-3 text-emerald-600" />
                <span>Mark Read</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
