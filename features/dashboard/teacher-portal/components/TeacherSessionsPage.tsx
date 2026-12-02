"use client"

import * as React from "react"
import Link from "next/link"
import {
  Video,
  Clock,
  Calendar,
  Play,
  Users,
  Radio,
  RefreshCw,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  X,
  User,
  BookOpen,
  Info,
} from "lucide-react"
import { useTeacherMobileSessions } from "../hooks/useTeacherPortal"
import { TeacherApiSessionItem } from "../types/teacherApi.types"

export function TeacherSessionsPage() {
  const [page, setPage] = React.useState(1)
  const pageSize = 8
  const [statusFilter, setStatusFilter] = React.useState<
    "all" | "live" | "upcoming" | "completed"
  >("all")
  const [selectedSession, setSelectedSession] =
    React.useState<TeacherApiSessionItem | null>(null)

  const { data, isLoading, isError, refetch, isFetching } =
    useTeacherMobileSessions({ page, pageSize })

  const sessions = data?.sessions || []
  const counts = data?.counts || { upcoming: 0, live: 0, completed: 0 }
  const totalCount = data?.totalCount ?? sessions.length
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))

  const filteredSessions = React.useMemo(() => {
    if (statusFilter === "all") return sessions
    return sessions.filter((s) => {
      const st = `${s.status} ${s.displayStatus}`.toLowerCase()
      if (statusFilter === "live") return s.isJoinable || st.includes("live") || st.includes("active")
      if (statusFilter === "upcoming") return st.includes("upcoming") || st.includes("scheduled")
      if (statusFilter === "completed") return st.includes("completed") || st.includes("ended")
      return true
    })
  }, [sessions, statusFilter])

  const formatDateTime = (iso?: string) => {
    if (!iso) return { date: "—", time: "—" }
    try {
      const d = new Date(iso)
      return {
        date: d.toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        }),
        time: d.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      }
    } catch {
      return { date: "Scheduled", time: "—" }
    }
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
              <Video className="size-5" />
            </span>
            <h1 className="text-xl font-extrabold text-zinc-900 tracking-tight">
              My Sessions
            </h1>
            {data?.period && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200/60">
                {data.period}
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-500">
            Manage live interactive sessions, join active classrooms, and review completed classes
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs shadow-2xs transition-all cursor-pointer w-fit"
        >
          <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
          <span>Refresh Sessions</span>
        </button>
      </div>

      {/* Counts Summary & Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-zinc-100 border border-zinc-200/70 max-w-fit">
        {[
          { key: "all", label: "All Sessions", count: totalCount },
          { key: "live", label: "Live Now", count: counts.live },
          { key: "upcoming", label: "Upcoming", count: counts.upcoming },
          { key: "completed", label: "Completed", count: counts.completed },
        ].map((tab) => {
          const isActive = statusFilter === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? "bg-brand-orange text-white shadow-2xs"
                  : "bg-zinc-800/80 text-white hover:bg-zinc-900"
              }`}
            >
              <span>{tab.label}</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/20 text-white font-bold">
                {tab.count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="p-16 rounded-3xl bg-white border border-zinc-200/80 flex flex-col items-center justify-center gap-3">
          <Loader2 className="size-8 animate-spin text-brand-orange" />
          <p className="text-xs font-semibold text-zinc-500">
            Loading scheduled sessions...
          </p>
        </div>
      )}

      {/* Error */}
      {isError && !isLoading && (
        <div className="p-10 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3 shadow-2xs">
          <AlertCircle className="size-10 text-rose-500" />
          <h3 className="text-base font-bold text-zinc-900">
            Failed to load sessions
          </h3>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-5 py-2.5 rounded-xl bg-brand-orange text-white font-bold text-xs cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Sessions Grid */}
      {!isLoading && !isError && filteredSessions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredSessions.map((session) => {
            const start = formatDateTime(session.scheduledStart)
            const end = formatDateTime(session.scheduledEnd)
            const st = `${session.status} ${session.displayStatus}`.toLowerCase()
            const isFinished =
              st.includes("completed") || st.includes("ended") || st.includes("cancelled")
            const roomHref = `/live-sessions/${session.sessionId}?title=${encodeURIComponent(
              session.title || "Live Session"
            )}&subject=${encodeURIComponent(session.subjectName || session.courseName || "")}`

            return (
              <div
                key={session.sessionId}
                className={`p-6 rounded-3xl border flex flex-col justify-between gap-5 transition-all shadow-2xs hover:shadow-md ${
                  session.isJoinable
                    ? "bg-amber-50/40 border-brand-orange ring-2 ring-brand-orange/20"
                    : "bg-white border-zinc-200/80"
                }`}
              >
                <div className="flex flex-col gap-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-200/60">
                      {session.subjectName || session.courseName || "Session"}
                    </span>

                    <div className="flex items-center gap-2">
                      {session.isJoinable && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-red-600 text-white flex items-center gap-1 animate-pulse">
                          <Radio className="size-3" />
                          LIVE
                        </span>
                      )}
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-zinc-100 text-zinc-700 capitalize">
                        {session.displayStatus || session.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <h3 className="text-base font-extrabold text-zinc-900 leading-snug">
                      {session.title}
                    </h3>
                    {session.courseName && session.subjectName && (
                      <span className="text-xs text-zinc-500">
                        {session.courseName}
                      </span>
                    )}
                  </div>

                  <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100 flex flex-col gap-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-bold text-zinc-800">
                        <Users className="size-4 text-brand-orange" />
                        {session.studentName || "Students"}
                        {session.studentCount > 0 && ` (${session.studentCount})`}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-amber-100 text-amber-900 font-bold text-[11px]">
                        {session.durationMinutes} mins • {session.sessionType}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-zinc-600 pt-2 border-t border-zinc-200/60">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Calendar className="size-3.5 text-zinc-400" />
                        {start.date}
                      </span>
                      <span className="flex items-center gap-1.5 font-medium">
                        <Clock className="size-3.5 text-zinc-400" />
                        {start.time} - {end.time}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2.5 pt-2 border-t border-zinc-100">
                  <button
                    type="button"
                    onClick={() => setSelectedSession(session)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs transition-colors cursor-pointer"
                  >
                    <Info className="size-3.5" />
                    <span>Details</span>
                  </button>

                  {!isFinished && session.sessionId ? (
                    <Link
                      href={roomHref}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
                    >
                      <Play className="size-3.5 fill-current" />
                      <span>{session.isJoinable ? "Join Live Room" : "Start & Join"}</span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-zinc-200 text-zinc-500 font-bold text-xs disabled:cursor-not-allowed"
                    >
                      <CheckCircle2 className="size-3.5" />
                      <span>Completed</span>
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && filteredSessions.length === 0 && (
        <div className="p-12 rounded-3xl bg-white border border-zinc-200/80 text-center flex flex-col items-center gap-3 shadow-2xs">
          <div className="size-16 rounded-full bg-amber-50 text-brand-orange flex items-center justify-center">
            <Video className="size-8" />
          </div>
          <h3 className="text-base font-bold text-zinc-900">No sessions found</h3>
          <p className="text-xs text-zinc-500 max-w-sm">
            No sessions match the selected filter right now.
          </p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs">
          <p className="text-xs text-zinc-500 font-medium">
            Page <span className="font-bold text-zinc-900">{page}</span> of{" "}
            <span className="font-bold text-zinc-900">{totalPages}</span> ({totalCount}{" "}
            total)
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-zinc-900 text-white text-xs font-bold hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="size-3.5" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-brand-orange text-white text-xs font-bold hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Session Detail Modal */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 flex flex-col gap-5 border border-zinc-200">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-brand-orange text-white">
                  <Video className="size-4" />
                </span>
                <h3 className="text-base font-extrabold text-zinc-900">
                  Session Details
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSession(null)}
                className="size-8 rounded-full bg-zinc-900 hover:bg-zinc-800 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex flex-col gap-2.5 text-xs">
              <div className="flex justify-between p-3 rounded-xl bg-zinc-50">
                <span className="text-zinc-500">Title</span>
                <span className="font-bold text-zinc-900 text-right">
                  {selectedSession.title}
                </span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-zinc-50">
                <span className="text-zinc-500 flex items-center gap-1">
                  <BookOpen className="size-3.5" /> Subject / Course
                </span>
                <span className="font-bold text-zinc-900">
                  {selectedSession.subjectName || selectedSession.courseName || "—"}
                </span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-zinc-50">
                <span className="text-zinc-500 flex items-center gap-1">
                  <User className="size-3.5" /> Student(s)
                </span>
                <span className="font-bold text-zinc-900">
                  {selectedSession.studentName} ({selectedSession.studentCount})
                </span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-zinc-50">
                <span className="text-zinc-500">Type & Duration</span>
                <span className="font-bold text-zinc-900">
                  {selectedSession.sessionType} • {selectedSession.durationMinutes} mins
                </span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-zinc-50">
                <span className="text-zinc-500">Status</span>
                <span className="font-bold text-brand-orange capitalize">
                  {selectedSession.displayStatus || selectedSession.status}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-zinc-100">
              <button
                type="button"
                onClick={() => setSelectedSession(null)}
                className="flex-1 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs cursor-pointer"
              >
                Close
              </button>
              {(() => {
                const st = `${selectedSession.status} ${selectedSession.displayStatus}`.toLowerCase()
                const isFinished =
                  st.includes("completed") || st.includes("ended") || st.includes("cancelled")
                if (isFinished || !selectedSession.sessionId) return null
                return (
                  <Link
                    href={`/live-sessions/${selectedSession.sessionId}?title=${encodeURIComponent(
                      selectedSession.title || "Live Session"
                    )}&subject=${encodeURIComponent(
                      selectedSession.subjectName || selectedSession.courseName || ""
                    )}`}
                    className="flex-1 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs text-center"
                  >
                    {selectedSession.isJoinable ? "Join Live Room" : "Start & Join Room"}
                  </Link>
                )
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
