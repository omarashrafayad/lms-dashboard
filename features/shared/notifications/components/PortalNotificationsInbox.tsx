"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  Bell,
  BellRing,
  BellOff,
  CheckCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Search,
  Sparkles,
  AlertTriangle,
  Video,
  FileCheck2,
  BookOpen,
  CreditCard,
  Megaphone,
  Volume2,
  VolumeX,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import GlobalError from "@/components/shared/globalerror"
import { Pagination } from "@/components/shared/Pagination"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import {
  useNotificationInbox,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
} from "../hooks/useNotifications"
import { useFirebaseNotifications } from "./FirebaseNotificationsProvider"
import { NotificationInboxItem } from "../types/notifications.types"

export interface PortalNotificationsInboxProps {
  portalLabel?: string
}

function formatPublishedTime(iso?: string | null): string {
  if (!iso) return ""
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""

  const diffMs = Date.now() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  if (diffMins < 1) return "Just now"
  if (diffMins < 60) return `${diffMins}m ago`
  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  const diffDays = Math.floor(diffHours / 24)
  if (diffDays < 7) return `${diffDays}d ago`

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function getCategoryIcon(category?: string | null) {
  const key = (category || "").toLowerCase()
  if (key.includes("session") || key.includes("live")) {
    return <Video className="size-4.5 text-[#D97706]" />
  }
  if (key.includes("exam") || key.includes("quiz") || key.includes("grade")) {
    return <FileCheck2 className="size-4.5 text-[#243B53]" />
  }
  if (key.includes("course") || key.includes("lesson") || key.includes("subject")) {
    return <BookOpen className="size-4.5 text-[#0D9488]" />
  }
  if (key.includes("billing") || key.includes("payment") || key.includes("sub")) {
    return <CreditCard className="size-4.5 text-[#D97706]" />
  }
  if (key.includes("urgent") || key.includes("alert")) {
    return <AlertTriangle className="size-4.5 text-rose-600" />
  }
  return <Megaphone className="size-4.5 text-[#243B53]" />
}

function getPriorityBadge(priority?: string | null) {
  const p = (priority || "").toLowerCase()
  if (p === "urgent" || p === "high") {
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-rose-50 text-rose-600 border border-rose-200/80">
        Urgent
      </span>
    )
  }
  if (p === "important" || p === "medium") {
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-50 text-[#B45309] border border-amber-200/80">
        Important
      </span>
    )
  }
  return null
}

function isSafeImageSrc(url?: string | null): boolean {
  if (!url) return false
  const trimmed = url.trim()
  return /^https?:\/\//i.test(trimmed) || trimmed.startsWith("/")
}

export function PortalNotificationsInbox({
  portalLabel = "Portal",
}: PortalNotificationsInboxProps) {
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(20)
  const [activeFilter, setActiveFilter] = React.useState<string>("all")
  const [search, setSearch] = React.useState("")
  const [expandedId, setExpandedId] = React.useState<string | null>(null)
  const [markingId, setMarkingId] = React.useState<string | null>(null)

  const {
    data: inbox,
    isLoading,
    isError,
  } = useNotificationInbox({ page, pageSize })

  const markReadMutation = useMarkNotificationRead()
  const markAllReadMutation = useMarkAllNotificationsRead()
  const {
    status: pushStatus,
    isSyncing: isSyncingPush,
    statusMessage: pushMessage,
    soundEnabled,
    toggleSound,
    enablePushNotifications,
  } = useFirebaseNotifications()

  const items = inbox?.items ?? []
  const unreadCount = inbox?.unreadCount ?? 0
  const totalCount = inbox?.totalCount ?? 0
  const totalPages = inbox?.totalPages ?? 1

  // Build dynamic category tabs from real API items
  const categoryTabs = React.useMemo(() => {
    const map = new Map<string, string>()
    items.forEach((item) => {
      if (item.category) {
        const key = item.category.toLowerCase()
        if (!map.has(key)) {
          map.set(
            key,
            item.categoryLabel?.trim() ||
              item.category.replace(/[_-]+/g, " ")
          )
        }
      }
    })
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }))
  }, [items])

  const filteredItems = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((item) => {
      if (activeFilter === "unread" && item.isRead) return false
      if (
        activeFilter !== "all" &&
        activeFilter !== "unread" &&
        (item.category || "").toLowerCase() !== activeFilter
      ) {
        return false
      }
      if (!q) return true
      return (
        (item.title || "").toLowerCase().includes(q) ||
        (item.summary || "").toLowerCase().includes(q) ||
        (item.content || "").toLowerCase().includes(q) ||
        (item.categoryLabel || "").toLowerCase().includes(q)
      )
    })
  }, [items, activeFilter, search])

  const handleMarkSingleRead = async (item: NotificationInboxItem) => {
    if (item.isRead) return
    setMarkingId(item.id)
    try {
      await markReadMutation.mutateAsync(item.id)
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    } finally {
      setMarkingId(null)
    }
  }

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return
    try {
      await markAllReadMutation.mutateAsync()
      toast.success("All notifications marked as read")
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleCardExpand = (item: NotificationInboxItem) => {
    setExpandedId((prev) => (prev === item.id ? null : item.id))
    if (!item.isRead) {
      void handleMarkSingleRead(item)
    }
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Navy + Orange Hero Header */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1B3147] text-white p-5 sm:p-7 shadow-md border border-[#243B53]/25">
        <div className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-[#FFB543]/22 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 size-56 rounded-full bg-[#0D9488]/18 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5">
            <div className="size-12 rounded-2xl bg-[#F59E0B]/20 border border-[#FFB543]/35 text-[#FFB543] flex items-center justify-center shrink-0">
              <Bell className="size-5.5" />
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#FFD27D]">
                  <Sparkles className="size-3.5 text-[#FFB543]" />
                  {portalLabel} Inbox
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-white/12 border border-white/15 text-white tabular-nums">
                  {unreadCount.toLocaleString()} Unread
                </span>
                {pushStatus === "enabled" && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 border border-emerald-400/35 text-emerald-200">
                    <span className="relative flex size-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full size-2 bg-emerald-400" />
                    </span>
                    Live Listener
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                Notifications &amp; Live Alerts
              </h1>
              <p className="text-xs text-slate-200/85 max-w-xl">
                Real-time announcements, live classroom reminders, exam updates,
                and push alerts synced via Firebase.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* Sound Alert Toggle */}
            <button
              type="button"
              onClick={toggleSound}
              title={
                soundEnabled
                  ? "Mute notification chime"
                  : "Unmute notification chime"
              }
              className="inline-flex items-center justify-center gap-1.5 h-10 px-3.5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/20 text-white text-xs font-semibold transition-all cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="size-4 text-[#FFB543]" />
              ) : (
                <VolumeX className="size-4 text-slate-300" />
              )}
              <span className="hidden sm:inline">
                {soundEnabled ? "Sound On" : "Muted"}
              </span>
            </button>

            {/* Firebase Push Notification Control */}
            {pushStatus === "enabled" ? (
              <span className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-100 text-xs font-bold">
                <BellRing className="size-3.5 text-emerald-300" />
                <span>Push Alerts Active</span>
              </span>
            ) : pushStatus === "denied" ? (
              <span
                title="Enable notifications in your browser's site settings"
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-rose-500/20 border border-rose-400/35 text-rose-100 text-xs font-semibold"
              >
                <BellOff className="size-3.5 text-rose-300" />
                <span>Browser Push Blocked</span>
              </span>
            ) : pushStatus !== "unsupported" ? (
              <button
                type="button"
                onClick={enablePushNotifications}
                disabled={isSyncingPush}
                className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-bold text-xs shadow-sm transition-all cursor-pointer disabled:opacity-60"
              >
                {isSyncingPush ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <BellRing className="size-3.5" />
                )}
                <span>Enable Push Alerts</span>
              </button>
            ) : null}

            {/* Mark All Read */}
            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={unreadCount === 0 || markAllReadMutation.isPending}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {markAllReadMutation.isPending ? (
                <Loader2 className="size-3.5 animate-spin text-[#FFB543]" />
              ) : (
                <CheckCheck className="size-4 text-[#FFB543]" />
              )}
              <span>Mark All as Read</span>
            </button>
          </div>
        </div>

        {/* Optional Setup Hint if VAPID key is missing */}
        {pushStatus === "needs-vapid" && pushMessage && (
          <div className="relative z-10 mt-4 px-3.5 py-2.5 rounded-xl bg-amber-500/15 border border-[#FFB543]/35 text-[11px] text-[#FFE4B2]">
            {pushMessage}
          </div>
        )}
      </section>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 sm:p-4 rounded-2xl border border-zinc-200/80 shadow-2xs">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {[
            { key: "all", label: `All (${totalCount})` },
            { key: "unread", label: `Unread (${unreadCount})` },
            ...categoryTabs,
          ].map((tab) => {
            const active = activeFilter === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveFilter(tab.key)}
                className={cn(
                  "px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer capitalize",
                  active
                    ? "bg-[#243B53] text-white shadow-2xs"
                    : "bg-zinc-100/80 text-zinc-600 hover:text-[#243B53] hover:bg-zinc-200/60"
                )}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="relative w-full sm:w-64 md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notifications..."
            className="w-full h-9.5 pl-9 pr-3 text-xs bg-zinc-50/70 border border-zinc-200/90 rounded-xl text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-[#F59E0B] focus:ring-2 focus:ring-[#F59E0B]/15 transition-all"
          />
        </div>
      </div>

      {/* Inbox List */}
      {isLoading ? (
        <div className="py-16 flex items-center justify-center">
          <LoadingSpinner title="Loading notifications..." />
        </div>
      ) : isError ? (
        <GlobalError />
      ) : filteredItems.length === 0 ? (
        <div className="p-12 rounded-3xl bg-white border border-zinc-200/80 text-center flex flex-col items-center justify-center gap-2.5 shadow-2xs">
          <div className="size-13 rounded-2xl bg-[#243B53]/8 text-[#243B53]/60 flex items-center justify-center">
            <Bell className="size-6" />
          </div>
          <h3 className="text-sm font-bold text-[#243B53]">
            {activeFilter === "unread"
              ? "You're all caught up!"
              : "No notifications found"}
          </h3>
          <p className="text-xs text-zinc-500 max-w-xs">
            {activeFilter === "unread"
              ? "You have no unread notifications right now."
              : "New announcements, live class alerts, and updates will appear here."}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredItems.map((notif) => {
            const isExpanded = expandedId === notif.id
            const isMarking = markingId === notif.id
            const hasExtraContent =
              Boolean(notif.content?.trim()) &&
              notif.content?.trim() !== notif.summary?.trim()
            const timeLabel = formatPublishedTime(notif.publishedAt)

            return (
              <div
                key={notif.id}
                onClick={() => handleCardExpand(notif)}
                className={cn(
                  "p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer shadow-2xs flex flex-col gap-3",
                  !notif.isRead
                    ? "bg-gradient-to-r from-[#FFF9EE]/80 via-white to-white border-[#FFB543]/60 ring-1 ring-[#FFB543]/25"
                    : "bg-white border-zinc-200/80 hover:border-[#243B53]/25"
                )}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3.5">
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div
                      className={cn(
                        "size-10 rounded-xl border flex items-center justify-center shrink-0",
                        !notif.isRead
                          ? "bg-[#FFF4DE] border-[#FFB543]/45"
                          : "bg-zinc-50 border-zinc-200/80"
                      )}
                    >
                      {getCategoryIcon(notif.category)}
                    </div>

                    <div className="flex flex-col gap-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {!notif.isRead && (
                          <span className="size-2 rounded-full bg-[#F59E0B] shrink-0" />
                        )}
                        <h3 className="text-sm font-bold text-[#243B53] leading-snug">
                          {notif.title || "Notification"}
                        </h3>
                        {getPriorityBadge(notif.priority)}
                        {(notif.categoryLabel || notif.category) && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#243B53]/8 text-[#243B53] capitalize">
                            {notif.categoryLabel ||
                              notif.category?.replace(/[_-]+/g, " ")}
                          </span>
                        )}
                      </div>

                      {(notif.summary || notif.content) && (
                        <p
                          className={cn(
                            "text-xs text-zinc-600 leading-relaxed",
                            !isExpanded && "line-clamp-2"
                          )}
                        >
                          {notif.summary || notif.content}
                        </p>
                      )}

                      {timeLabel && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400 mt-0.5">
                          <Clock className="size-3" />
                          {timeLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div
                    className="flex items-center gap-2 shrink-0 self-end sm:self-start"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {notif.actionUrl && (
                      /^https?:\/\//i.test(notif.actionUrl) ? (
                        <a
                          href={notif.actionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            if (!notif.isRead) void handleMarkSingleRead(notif)
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#243B53] hover:bg-[#1D3145] text-white text-xs font-semibold transition-colors"
                        >
                          <span>Open</span>
                          <ExternalLink className="size-3 text-[#FFB543]" />
                        </a>
                      ) : (
                        <Link
                          href={notif.actionUrl}
                          onClick={() => {
                            if (!notif.isRead) void handleMarkSingleRead(notif)
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#243B53] hover:bg-[#1D3145] text-white text-xs font-semibold transition-colors"
                        >
                          <span>View</span>
                          <ExternalLink className="size-3 text-[#FFB543]" />
                        </Link>
                      )
                    )}

                    {!notif.isRead && (
                      <button
                        type="button"
                        onClick={() => handleMarkSingleRead(notif)}
                        disabled={isMarking}
                        title="Mark as read"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-[#B45309] text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isMarking ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="size-3.5" />
                        )}
                        <span>Mark Read</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Expanded Body & Image */}
                {isExpanded && (hasExtraContent || isSafeImageSrc(notif.imageUrl)) && (
                  <div className="pt-3 border-t border-zinc-100 flex flex-col gap-3">
                    {hasExtraContent && (
                      <p className="text-xs text-zinc-700 leading-relaxed whitespace-pre-line">
                        {notif.content}
                      </p>
                    )}
                    {isSafeImageSrc(notif.imageUrl) && notif.imageUrl && (
                      <div className="relative w-full max-w-md h-44 rounded-xl overflow-hidden border border-zinc-200">
                        <Image
                          src={notif.imageUrl}
                          alt={notif.title || "Notification attachment"}
                          fill
                          sizes="(max-width: 768px) 100vw, 448px"
                          className="object-cover"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}

          {totalCount > pageSize && (
            <div className="rounded-2xl border border-zinc-200/80 overflow-hidden shadow-2xs">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                totalItems={totalCount}
                pageSize={pageSize}
                itemLabel="notifications"
                pageSizeOptions={[10, 20, 50]}
                onPageChange={(newPage) => setPage(newPage)}
                onPageSizeChange={(newSize) => {
                  setPageSize(newSize)
                  setPage(1)
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
