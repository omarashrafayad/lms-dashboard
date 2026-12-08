"use client"

import * as React from "react"
import Link from "next/link"
import {
  Video,
  Clock,
  CheckCircle2,
  Wallet,
  Radio,
  Play,
  Users,
  Calendar,
  ArrowRight,
  RefreshCw,
  Loader2,
  AlertCircle,
  User,
  Sparkles,
  Receipt,
  ExternalLink,
} from "lucide-react"
import { useTeacherHome } from "../hooks/useTeacherPortal"
import { TeacherTransactionDetailModal } from "./TeacherTransactionDetailModal"

export function TeacherOverviewContent() {
  const { data, isLoading, isError, refetch, isFetching } = useTeacherHome()
  const [selectedTxSessionId, setSelectedTxSessionId] = React.useState<
    string | null
  >(null)

  const getGreeting = () => {
    const h = new Date().getHours()
    if (h < 12) return "Good Morning"
    if (h < 18) return "Good Afternoon"
    return "Good Evening"
  }

  const formatDateTime = (iso?: string) => {
    if (!iso) return { date: "—", time: "—" }
    try {
      const d = new Date(iso)
      return {
        date: d.toLocaleDateString("en-US", {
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

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-40 rounded-3xl bg-zinc-200/70 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 rounded-3xl bg-zinc-200/70 animate-pulse" />
          ))}
        </div>
        <div className="p-12 rounded-3xl bg-white border border-zinc-200/80 flex items-center justify-center gap-2 text-xs font-semibold text-zinc-500">
          <Loader2 className="size-5 animate-spin text-brand-orange" />
          <span>Loading instructor dashboard...</span>
        </div>
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3 shadow-2xs">
        <AlertCircle className="size-10 text-rose-500" />
        <h3 className="text-base font-bold text-zinc-900">
          Unable to load instructor overview
        </h3>
        <p className="text-xs text-zinc-500 max-w-md">
          We could not retrieve your teaching dashboard data. Please check your connection and try again.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="px-5 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs cursor-pointer"
        >
          Retry
        </button>
      </div>
    )
  }

  const teacher = data.teacher
  const liveSession = data.liveSession
  const stats = data.stats
  const activeSessions = data.activeAndUpcomingSessions || []
  const latestTransactions = data.latestTransactions || []

  const statCards = [
    {
      label: "Upcoming Sessions",
      value: stats?.upcomingSessions ?? 0,
      icon: Calendar,
      href: "/teacher/sessions",
      accent: "bg-amber-50 text-brand-orange border-amber-200/60",
    },
    {
      label: "Completed Sessions",
      value: stats?.completedSessions ?? 0,
      icon: CheckCircle2,
      href: "/teacher/sessions",
      accent: "bg-emerald-50 text-emerald-600 border-emerald-200/60",
    },
    {
      label: "Available Balance",
      value: `${Number(stats?.availableBalance ?? 0).toLocaleString()} EGP`,
      icon: Wallet,
      href: "/teacher/earnings",
      accent: "bg-amber-50 text-amber-700 border-amber-200/60",
    },
  ]

  return (
    <div className="flex flex-col gap-7">
      {/* 1. Welcome Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-amber-950 p-6 md:p-8 text-white shadow-lg">
        <div className="absolute -right-14 -top-14 size-64 rounded-full bg-brand-orange/15 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="size-18 rounded-2xl overflow-hidden bg-zinc-800 border-2 border-brand-orange shadow-md shrink-0 flex items-center justify-center">
              {teacher?.profilePhotoUrl ? (
                <img
                  src={teacher.profilePhotoUrl}
                  alt={teacher.fullName}
                  className="size-full object-cover"
                />
              ) : (
                <User className="size-8 text-brand-orange" />
              )}
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-brand-orange">
                <Sparkles className="size-4" />
                <span>{getGreeting()}</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                Welcome back, {teacher?.firstName || teacher?.fullName || "Instructor"}!
              </h1>
              <p className="text-xs text-zinc-300">
                Manage your live tutoring sessions, join active classrooms, and track your earnings.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/teacher/sessions"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs shadow-md transition-all"
            >
              <Video className="size-4" />
              <span>My Sessions</span>
            </Link>
            <Link
              href="/teacher/earnings"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs border border-white/10 transition-all"
            >
              <Wallet className="size-4" />
              <span>Earnings</span>
            </Link>
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white border border-white/10 transition-all cursor-pointer"
              title="Refresh dashboard"
            >
              <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
      </section>

      {/* 2. Live Session Spotlight (when active) */}
      {liveSession && (
        <section className="p-6 rounded-3xl bg-gradient-to-r from-amber-50 via-orange-50/70 to-white border-2 border-brand-orange shadow-md flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="size-12 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0 animate-pulse shadow-sm">
              <Radio className="size-6" />
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-red-600 text-white">
                  {liveSession.displayStatus || "LIVE NOW"}
                </span>
                <span className="text-xs font-bold text-amber-900">
                  {liveSession.subjectName || liveSession.courseName}
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-zinc-900">
                {liveSession.title}
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-600">
                <span className="flex items-center gap-1">
                  <Users className="size-3.5 text-brand-orange" />
                  {liveSession.studentName}
                  {liveSession.studentCount > 1
                    ? ` (+${liveSession.studentCount - 1} more)`
                    : ""}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="size-3.5 text-brand-orange" />
                  {liveSession.durationMinutes} mins • {liveSession.sessionType}
                </span>
              </div>
            </div>
          </div>

          {liveSession.sessionId && (
            <Link
              href={`/live-sessions/${liveSession.sessionId}?title=${encodeURIComponent(
                liveSession.title || "Live Session"
              )}&subject=${encodeURIComponent(
                liveSession.subjectName || liveSession.courseName || ""
              )}`}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs shadow-md shrink-0 transition-all"
            >
              <Play className="size-4 fill-current" />
              <span>{liveSession.isJoinable ? "Join Live Room Now" : "Start & Join Room"}</span>
            </Link>
          )}
        </section>
      )}

      {/* 3. Stats Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group p-6 rounded-3xl bg-white border border-zinc-200/80 hover:border-brand-orange shadow-2xs hover:shadow-md transition-all flex items-center justify-between gap-4"
            >
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-zinc-500">{card.label}</span>
                <span className="text-2xl font-extrabold text-zinc-900 tracking-tight">
                  {card.value}
                </span>
                <span className="text-[11px] font-bold text-brand-orange flex items-center gap-1 mt-1 group-hover:translate-x-0.5 transition-transform">
                  <span>View Details</span>
                  <ArrowRight className="size-3.5" />
                </span>
              </div>
              <div
                className={`size-13 rounded-2xl border flex items-center justify-center shrink-0 ${card.accent}`}
              >
                <Icon className="size-6" />
              </div>
            </Link>
          )
        })}
      </section>

      {/* 4. Two-Column Section: Active & Upcoming Sessions + Latest Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active & Upcoming Sessions */}
        <section className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
                <Video className="size-4" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-zinc-900">
                  Active & Upcoming Sessions
                </h2>
                <p className="text-[11px] text-zinc-500">
                  Scheduled tutoring classes and webinars
                </p>
              </div>
            </div>

            <Link
              href="/teacher/sessions"
              className="px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-[11px] font-bold"
            >
              View All
            </Link>
          </div>

          {activeSessions.length > 0 ? (
            <div className="flex flex-col gap-3">
              {activeSessions.map((sess) => {
                const start = formatDateTime(sess.scheduledStart)
                const end = formatDateTime(sess.scheduledEnd)
                return (
                  <div
                    key={sess.sessionId}
                    className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">
                          {sess.displayStatus || sess.status}
                        </span>
                        <span className="text-[11px] font-semibold text-zinc-500 truncate">
                          {sess.subjectName || sess.courseName}
                        </span>
                      </div>
                      <h4 className="text-xs font-extrabold text-zinc-900 truncate">
                        {sess.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-500">
                        <span className="flex items-center gap-1">
                          <User className="size-3 text-zinc-400" />
                          {sess.studentName || `${sess.studentCount} students`}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="size-3 text-zinc-400" />
                          {start.date} • {start.time} - {end.time}
                        </span>
                      </div>
                    </div>

                    {sess.sessionId ? (
                      <Link
                        href={`/live-sessions/${sess.sessionId}?title=${encodeURIComponent(
                          sess.title || "Live Session"
                        )}&subject=${encodeURIComponent(
                          sess.subjectName || sess.courseName || ""
                        )}`}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-brand-orange hover:brightness-105 text-white text-xs font-bold shrink-0"
                      >
                        <Play className="size-3.5 fill-current" />
                        <span>{sess.isJoinable ? "Join" : "Start"}</span>
                      </Link>
                    ) : (
                      <span className="px-3 py-1.5 rounded-xl bg-zinc-200 text-zinc-700 text-[11px] font-bold shrink-0 text-center">
                        {sess.durationMinutes} mins
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
              No active or upcoming sessions scheduled right now.
            </div>
          )}
        </section>

        {/* Latest Transactions */}
        <section className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
                <Receipt className="size-4" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-zinc-900">
                  Latest Transactions
                </h2>
                <p className="text-[11px] text-zinc-500">
                  Recent session earnings and payouts
                </p>
              </div>
            </div>

            <Link
              href="/teacher/earnings"
              className="px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-[11px] font-bold"
            >
              View Finance
            </Link>
          </div>

          {latestTransactions.length > 0 ? (
            <div className="flex flex-col gap-3">
              {latestTransactions.map((tx) => {
                const start = formatDateTime(tx.scheduledStart)
                return (
                  <div
                    key={tx.sessionId}
                    onClick={() => setSelectedTxSessionId(tx.sessionId)}
                    className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 hover:border-brand-orange transition-all flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex flex-col gap-1 min-w-0">
                      <h4 className="text-xs font-extrabold text-zinc-900 truncate">
                        {tx.title}
                      </h4>
                      <span className="text-[11px] text-zinc-500 truncate">
                        {tx.subjectName || tx.courseName} • {start.date} •{" "}
                        {tx.durationMinutes} mins
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <span className="text-sm font-extrabold text-zinc-900 block">
                          +{Number(tx.amount ?? 0).toLocaleString()} EGP
                        </span>
                        <span className="text-[10px] font-bold text-emerald-700 capitalize">
                          {tx.status}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
              No recent financial transactions recorded yet.
            </div>
          )}
        </section>
      </div>

      {/* Transaction Detail Modal */}
      <TeacherTransactionDetailModal
        sessionId={selectedTxSessionId}
        isOpen={!!selectedTxSessionId}
        onClose={() => setSelectedTxSessionId(null)}
      />
    </div>
  )
}
