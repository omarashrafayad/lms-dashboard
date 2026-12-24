"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  Radio,
  ChevronRight,
  Clock,
  Users,
  GraduationCap,
  UserCheck,
  CreditCard,
  Star,
  CheckCircle2,
  Calendar,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  OverviewLiveAndUpcomingSessions,
  OverviewRecentDirectoryAndBilling,
  OverviewRecentTeacher,
} from "../types/overview.types"

const API_BASE = "https://lmssiteapi.runasp.net/api/v1"

const AVATAR_TONES = [
  "bg-[#243B53] text-[#FFB543]",
  "bg-amber-100 text-[#B45309]",
  "bg-teal-50 text-[#0D9488]",
  "bg-[#243B53]/12 text-[#243B53]",
]

function getInitials(name?: string | null, fallback = "U"): string {
  const parts = (name || fallback).trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return fallback
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

function resolveTeacherPhotoUrl(teacher: OverviewRecentTeacher): string | null {
  const raw = teacher.profilePhotoUrl?.trim()
  if (!raw) return null
  if (/^https?:\/\//i.test(raw) || raw.startsWith("/")) {
    return raw
  }
  if (teacher.id) {
    return `${API_BASE}/users/${teacher.id}/profile-image`
  }
  return null
}

function formatDateShort(iso?: string | null): string | null {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function formatStatusLabel(status?: string | null): string {
  if (!status) return "Unknown"
  return status.replace(/([a-z])([A-Z])/g, "$1 $2")
}

function getInvoiceStatusClass(status?: string | null): string {
  const s = (status || "").toLowerCase()
  if (s === "paid" || s === "completed" || s === "settled") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200/80"
  }
  if (s === "refunded" || s === "failed" || s === "rejected" || s === "cancelled") {
    return "bg-rose-50 text-rose-600 border-rose-200/80"
  }
  if (s === "pending" || s === "awaitingreview" || s === "awaiting review") {
    return "bg-amber-50 text-[#B45309] border-amber-200/80"
  }
  return "bg-zinc-100 text-zinc-600 border-zinc-200"
}

function TeacherAvatar({
  teacher,
  toneClass,
}: {
  teacher: OverviewRecentTeacher
  toneClass: string
}) {
  const [failed, setFailed] = React.useState(false)
  const photoUrl = !failed ? resolveTeacherPhotoUrl(teacher) : null

  if (photoUrl) {
    return (
      <div className="relative size-9.5 rounded-full overflow-hidden shrink-0 border border-zinc-200 bg-zinc-100">
        <Image
          src={photoUrl}
          alt={teacher.fullName || "Teacher"}
          fill
          sizes="38px"
          onError={() => setFailed(true)}
          className="object-cover"
        />
      </div>
    )
  }

  return (
    <div
      className={cn(
        "size-9.5 rounded-full flex items-center justify-center font-bold text-xs shrink-0",
        toneClass
      )}
    >
      {getInitials(teacher.fullName, "TC")}
    </div>
  )
}

export interface OverviewRecentListsProps {
  liveAndUpcomingSessions?: OverviewLiveAndUpcomingSessions | null
  recentDirectoryAndBilling?: OverviewRecentDirectoryAndBilling | null
  currency?: string | null
}

type DirectoryTab = "students" | "teachers" | "invoices"

export function OverviewRecentLists({
  liveAndUpcomingSessions,
  recentDirectoryAndBilling,
  currency,
}: OverviewRecentListsProps) {
  const [activeTab, setActiveTab] = React.useState<DirectoryTab>("students")

  const resolvedCurrency = currency || "EGP"
  const sessions = liveAndUpcomingSessions?.items ?? []
  const activeRoomsCount = liveAndUpcomingSessions?.activeLiveRoomsCount ?? 0

  const students = recentDirectoryAndBilling?.students ?? []
  const teachers = recentDirectoryAndBilling?.teachers ?? []
  const invoices = recentDirectoryAndBilling?.invoices ?? []

  const footerMeta: Record<
    DirectoryTab,
    { label: string; href: string; cta: string }
  > = {
    students: {
      label: `Showing ${students.length} recent ${
        students.length === 1 ? "student" : "students"
      }`,
      href: "/student/student_list",
      cta: "All Students",
    },
    teachers: {
      label: `Showing ${teachers.length} ${
        teachers.length === 1 ? "teacher" : "teachers"
      }`,
      href: "/teacher/teacher_list",
      cta: "All Teachers",
    },
    invoices: {
      label: `Showing ${invoices.length} recent ${
        invoices.length === 1 ? "invoice" : "invoices"
      }`,
      href: "/subscriptions",
      cta: "All Transactions",
    },
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* LEFT (6 cols): Live & Upcoming LiveKit Classrooms */}
      <div className="xl:col-span-6 p-5 sm:p-6 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-zinc-100">
            <div className="flex items-center gap-2.5">
              <span className="size-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Radio className="size-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#243B53] leading-tight">
                  Live &amp; Upcoming Sessions
                </h2>
                <p className="text-[11px] sm:text-xs text-zinc-400">
                  Real-time LiveKit rooms &amp; scheduled bookings
                </p>
              </div>
            </div>

            <Link
              href="/sessions"
              className="text-xs font-bold text-[#D97706] hover:text-[#B45309] inline-flex items-center gap-1 transition-colors"
            >
              <span>All Sessions</span>
              <ChevronRight className="size-3.5" />
            </Link>
          </div>

          {sessions.length === 0 ? (
            <div className="py-12 px-4 text-center flex flex-col items-center justify-center gap-2.5">
              <div className="size-12 rounded-2xl bg-[#243B53]/6 text-[#243B53]/60 flex items-center justify-center">
                <Calendar className="size-5" />
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="text-xs font-bold text-[#243B53]">
                  No live or upcoming sessions
                </p>
                <p className="text-[11px] text-zinc-400 max-w-xs">
                  Scheduled LiveKit rooms and upcoming 1:1 sessions will appear
                  here automatically.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 mt-4">
              {sessions.map((session) => {
                const statusStr = session.status || (session.isLive ? "Live" : "Scheduled")
                const isLive =
                  Boolean(session.isLive) ||
                  statusStr.toLowerCase().includes("live") ||
                  statusStr.toLowerCase().includes("progress")
                const subjectLabel =
                  session.subjectName || session.subject || "SES"
                const codeLabel =
                  session.sessionCode ||
                  (session.sessionNumber ? `#${session.sessionNumber}` : null)
                const timeLabel =
                  session.timeSlot ||
                  session.formattedDateTime ||
                  formatDateShort(session.scheduledStart)
                const participants =
                  session.participantsCount ?? session.bookedCount
                const audience = [session.teacherName, session.studentName || session.audience]
                  .filter(Boolean)
                  .join(" • ")

                return (
                  <Link
                    key={session.id}
                    href={`/sessions/${session.id}`}
                    className="p-3.5 rounded-xl bg-[#FAFBFD] hover:bg-[#FFF9EE]/70 border border-zinc-200/70 hover:border-[#FFB543]/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={cn(
                          "mt-0.5 size-9 rounded-xl flex items-center justify-center shrink-0 text-[10px] font-extrabold border",
                          isLive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-[#243B53]/8 text-[#243B53] border-[#243B53]/15"
                        )}
                      >
                        {subjectLabel.slice(0, 3).toUpperCase()}
                      </span>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold text-[#243B53] group-hover:text-[#D97706] transition-colors truncate">
                            {session.title || subjectLabel}
                          </span>
                          {codeLabel && (
                            <span className="text-[10px] font-mono font-semibold text-zinc-400">
                              {codeLabel}
                            </span>
                          )}
                        </div>
                        {audience && (
                          <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
                            {audience}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[10px] font-semibold text-zinc-400">
                          {timeLabel && (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="size-3 text-[#F59E0B]" />
                              {timeLabel}
                            </span>
                          )}
                          {typeof participants === "number" && (
                            <span className="inline-flex items-center gap-1">
                              <Users className="size-3 text-[#243B53]" />
                              {participants} joined
                            </span>
                          )}
                          {session.sessionType && (
                            <span className="px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600">
                              {session.sessionType}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 shrink-0">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold border",
                          isLive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-[#243B53]/8 text-[#243B53] border-[#243B53]/15"
                        )}
                      >
                        {isLive && (
                          <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        )}
                        {formatStatusLabel(statusStr)}
                      </span>

                      {session.isPaid && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0D9488]">
                          <CheckCircle2 className="size-3" />
                          {session.paymentStatus || "Paid"}
                        </span>
                      )}
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-400">
          <span className="tabular-nums">
            {activeRoomsCount.toLocaleString()} LiveKit{" "}
            {activeRoomsCount === 1 ? "room" : "rooms"} active right now
          </span>
          <Link
            href="/sessions"
            className="font-semibold text-[#243B53] hover:text-[#D97706] transition-colors"
          >
            Open Schedule →
          </Link>
        </div>
      </div>

      {/* RIGHT (6 cols): Tabbed Activity Hub (Students / Teachers / Invoices) */}
      <div className="xl:col-span-6 p-5 sm:p-6 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-4">
        <div>
          {/* Header + Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#243B53] leading-tight">
                Recent Directory &amp; Billing
              </h2>
              <p className="text-[11px] sm:text-xs text-zinc-400">
                Latest activity across users &amp; subscription invoices
              </p>
            </div>

            <div className="inline-flex items-center p-1 rounded-xl bg-zinc-100/90 border border-zinc-200/70 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setActiveTab("students")}
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer",
                  activeTab === "students"
                    ? "bg-[#243B53] text-white shadow-2xs"
                    : "text-zinc-500 hover:text-[#243B53]"
                )}
              >
                <GraduationCap className="size-3.5" />
                <span>Students</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("teachers")}
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer",
                  activeTab === "teachers"
                    ? "bg-[#243B53] text-white shadow-2xs"
                    : "text-zinc-500 hover:text-[#243B53]"
                )}
              >
                <UserCheck className="size-3.5" />
                <span>Teachers</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("invoices")}
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer",
                  activeTab === "invoices"
                    ? "bg-[#243B53] text-white shadow-2xs"
                    : "text-zinc-500 hover:text-[#243B53]"
                )}
              >
                <CreditCard className="size-3.5" />
                <span>Invoices</span>
              </button>
            </div>
          </div>

          {/* Tab Body */}
          <div className="divide-y divide-zinc-100 mt-2">
            {activeTab === "students" &&
              (students.length === 0 ? (
                <div className="py-10 text-center text-xs text-zinc-400">
                  No recent students found.
                </div>
              ) : (
                students.map((student, idx) => {
                  const academicMeta = [
                    student.grade,
                    student.academicStage,
                    student.educationSystem,
                  ]
                    .filter(Boolean)
                    .join(" • ")

                  return (
                    <Link
                      key={student.id}
                      href={`/student/${student.id}`}
                      className="py-3.5 flex items-center justify-between gap-3 hover:bg-zinc-50/70 -mx-2 px-2 rounded-xl transition-colors group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={cn(
                            "size-9.5 rounded-full flex items-center justify-center font-bold text-xs shrink-0",
                            AVATAR_TONES[idx % AVATAR_TONES.length]
                          )}
                        >
                          {getInitials(student.fullName, "ST")}
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-[#243B53] group-hover:text-[#D97706] transition-colors block truncate">
                            {student.fullName || student.email || "Student"}
                          </span>
                          <span className="text-[11px] text-zinc-400 block truncate capitalize">
                            {academicMeta || student.email || "—"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        {(student.planName || student.studentCode) && (
                          <div className="hidden sm:flex flex-col items-end">
                            {student.planName && (
                              <span className="text-[11px] font-semibold text-zinc-700">
                                {student.planName}
                              </span>
                            )}
                            {student.studentCode && (
                              <span className="text-[10px] font-mono text-zinc-400">
                                {student.studentCode}
                              </span>
                            )}
                          </div>
                        )}
                        <span
                          className={cn(
                            "px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                            student.isActive
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200/80"
                              : "bg-zinc-100 text-zinc-500 border-zinc-200"
                          )}
                        >
                          {student.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </Link>
                  )
                })
              ))}

            {activeTab === "teachers" &&
              (teachers.length === 0 ? (
                <div className="py-10 text-center text-xs text-zinc-400">
                  No teachers found.
                </div>
              ) : (
                teachers.map((teacher, idx) => {
                  const statusLabel = !teacher.isActive
                    ? "Inactive"
                    : teacher.isAvailable
                      ? "Available"
                      : "Unavailable"

                  return (
                    <Link
                      key={teacher.id}
                      href={`/teacher/${teacher.id}`}
                      className="py-3.5 flex items-center justify-between gap-3 hover:bg-zinc-50/70 -mx-2 px-2 rounded-xl transition-colors group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <TeacherAvatar
                          teacher={teacher}
                          toneClass={AVATAR_TONES[idx % AVATAR_TONES.length]}
                        />
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-[#243B53] group-hover:text-[#D97706] transition-colors block truncate">
                            {teacher.fullName || "Teacher"}
                          </span>
                          {teacher.email && (
                            <span className="text-[11px] text-zinc-400 block truncate">
                              {teacher.email}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        {teacher.rating != null && (
                          <span className="hidden sm:inline-flex items-center gap-1 text-xs font-extrabold text-[#243B53] tabular-nums">
                            <Star className="size-3 fill-[#FFB543] text-[#FFB543]" />
                            {teacher.rating.toFixed(1)}
                          </span>
                        )}
                        <span
                          className={cn(
                            "px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                            teacher.isActive && teacher.isAvailable
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200/80"
                              : !teacher.isActive
                                ? "bg-zinc-100 text-zinc-500 border-zinc-200"
                                : "bg-amber-50 text-[#B45309] border-amber-200/80"
                          )}
                        >
                          {statusLabel}
                        </span>
                      </div>
                    </Link>
                  )
                })
              ))}

            {activeTab === "invoices" &&
              (invoices.length === 0 ? (
                <div className="py-10 text-center text-xs text-zinc-400">
                  No recent invoices found.
                </div>
              ) : (
                invoices.map((inv) => {
                  const paidDate = formatDateShort(inv.paidAt)
                  const metaLine = [
                    inv.itemDescription,
                    inv.method,
                    paidDate,
                  ]
                    .filter(Boolean)
                    .join(" • ")

                  return (
                    <div
                      key={inv.id}
                      className="py-3.5 flex items-center justify-between gap-3 hover:bg-zinc-50/70 -mx-2 px-2 rounded-xl transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[#243B53] truncate">
                            {inv.payerName || inv.studentName || "Customer"}
                          </span>
                          {inv.invoiceNumber && (
                            <span className="text-[10px] font-mono text-zinc-400 hidden sm:inline">
                              {inv.invoiceNumber}
                            </span>
                          )}
                        </div>
                        {metaLine && (
                          <span className="text-[11px] text-zinc-400 block truncate mt-0.5">
                            {metaLine}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="text-xs font-extrabold text-[#243B53] tabular-nums">
                          {(inv.amount ?? 0).toLocaleString()} {resolvedCurrency}
                        </span>
                        <span
                          className={cn(
                            "px-2.5 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap",
                            getInvoiceStatusClass(inv.status)
                          )}
                        >
                          {formatStatusLabel(inv.status)}
                        </span>
                      </div>
                    </div>
                  )
                })
              ))}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-400">
          <span className="truncate">{footerMeta[activeTab].label}</span>
          <Link
            href={footerMeta[activeTab].href}
            className="font-semibold text-[#D97706] hover:text-[#B45309] inline-flex items-center gap-1 shrink-0 transition-colors"
          >
            <span>{footerMeta[activeTab].cta}</span>
            <ChevronRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </div>
  )
}
