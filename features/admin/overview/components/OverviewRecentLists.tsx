"use client"

import * as React from "react"
import Link from "next/link"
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
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  LIVE_SESSIONS_FEED,
  RECENT_STUDENTS_DATA,
  RECENT_TRANSACTIONS_DATA,
  TOP_TEACHERS_DATA,
} from "../data/overviewMockData"

const AVATAR_TONES = [
  "bg-[#243B53] text-[#FFB543]",
  "bg-amber-100 text-[#B45309]",
  "bg-teal-50 text-[#0D9488]",
  "bg-[#243B53]/12 text-[#243B53]",
]

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "U"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

type DirectoryTab = "students" | "teachers" | "invoices"

export function OverviewRecentLists() {
  const [activeTab, setActiveTab] = React.useState<DirectoryTab>("students")

  const footerMeta: Record<
    DirectoryTab,
    { label: string; href: string; cta: string }
  > = {
    students: {
      label: "Showing latest student registrations",
      href: "/student/student_list",
      cta: "All Students",
    },
    teachers: {
      label: "Showing top active instructors this week",
      href: "/teacher/teacher_list",
      cta: "All Teachers",
    },
    invoices: {
      label: "Showing latest subscription payments (EGP)",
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
                  Real-time LiveKit rooms &amp; scheduled 1:1 bookings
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

          <div className="flex flex-col gap-2.5 mt-4">
            {LIVE_SESSIONS_FEED.map((session) => {
              const isLive = session.status === "LIVE NOW"
              const isSoon = session.status === "Starting Soon"

              return (
                <Link
                  key={session.id}
                  href="/sessions"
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
                      {session.subject.slice(0, 3).toUpperCase()}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-[#243B53] group-hover:text-[#D97706] transition-colors truncate">
                          {session.title}
                        </span>
                        <span className="text-[10px] font-mono font-semibold text-zinc-400">
                          {session.code}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
                        {session.teacher} • {session.audience}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[10px] font-semibold text-zinc-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3 text-[#F59E0B]" />
                          {session.timeSlot}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="size-3 text-[#243B53]" />
                          {session.participants} joined
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600">
                          {session.type}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 shrink-0">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold border",
                        isLive &&
                          "bg-emerald-50 text-emerald-700 border-emerald-200",
                        isSoon &&
                          "bg-amber-50 text-[#B45309] border-amber-200/80",
                        !isLive &&
                          !isSoon &&
                          "bg-[#243B53]/8 text-[#243B53] border-[#243B53]/15"
                      )}
                    >
                      {isLive && (
                        <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      )}
                      {session.status}
                    </span>

                    {session.paid && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0D9488]">
                        <CheckCircle2 className="size-3" />
                        Paid
                      </span>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-400">
          <span>2 LiveKit rooms active right now</span>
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
                Latest activity across users &amp; subscription payments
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
              RECENT_STUDENTS_DATA.map((student, idx) => (
                <div
                  key={student.id}
                  className="py-3.5 flex items-center justify-between gap-3 hover:bg-zinc-50/70 -mx-2 px-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={cn(
                        "size-9.5 rounded-full flex items-center justify-center font-bold text-xs shrink-0",
                        AVATAR_TONES[idx % AVATAR_TONES.length]
                      )}
                    >
                      {getInitials(student.name)}
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-[#243B53] block truncate">
                        {student.name}
                      </span>
                      <span className="text-[11px] text-zinc-400 block truncate">
                        {student.stage} • {student.system}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="hidden sm:flex flex-col items-end">
                      <span className="text-[11px] font-semibold text-zinc-700">
                        {student.plan}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-400">
                        {student.code}
                      </span>
                    </div>
                    <span
                      className={cn(
                        "px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                        student.status === "Active"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200/80"
                          : "bg-amber-50 text-[#B45309] border-amber-200/80"
                      )}
                    >
                      {student.status}
                    </span>
                  </div>
                </div>
              ))}

            {activeTab === "teachers" &&
              TOP_TEACHERS_DATA.map((teacher, idx) => (
                <div
                  key={teacher.id}
                  className="py-3.5 flex items-center justify-between gap-3 hover:bg-zinc-50/70 -mx-2 px-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={cn(
                        "size-9.5 rounded-full flex items-center justify-center font-bold text-xs shrink-0",
                        AVATAR_TONES[idx % AVATAR_TONES.length]
                      )}
                    >
                      {getInitials(teacher.name)}
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-[#243B53] block truncate">
                        {teacher.name}
                      </span>
                      <span className="text-[11px] text-zinc-400 block truncate">
                        {teacher.subject} • {teacher.stage}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="hidden sm:flex flex-col items-end">
                      <span className="text-xs font-extrabold text-[#243B53] inline-flex items-center gap-1">
                        <Star className="size-3 fill-[#FFB543] text-[#FFB543]" />
                        {teacher.rating.toFixed(1)}
                      </span>
                      <span className="text-[10px] text-zinc-400">
                        {teacher.sessionsWeek} sessions/wk
                      </span>
                    </div>
                    <span
                      className={cn(
                        "px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                        teacher.status === "Available"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200/80"
                          : "bg-amber-50 text-[#B45309] border-amber-200/80"
                      )}
                    >
                      {teacher.status}
                    </span>
                  </div>
                </div>
              ))}

            {activeTab === "invoices" &&
              RECENT_TRANSACTIONS_DATA.map((tx) => (
                <div
                  key={tx.id}
                  className="py-3.5 flex items-center justify-between gap-3 hover:bg-zinc-50/70 -mx-2 px-2 rounded-xl transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#243B53] truncate">
                        {tx.payer}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-400 hidden sm:inline">
                        {tx.invoiceNo}
                      </span>
                    </div>
                    <span className="text-[11px] text-zinc-400 block truncate mt-0.5">
                      {tx.plan} • {tx.method} • {tx.date}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-xs font-extrabold text-[#243B53] tabular-nums">
                      {tx.amountEgp.toLocaleString()} EGP
                    </span>
                    <span
                      className={cn(
                        "px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                        tx.status === "Paid"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200/80"
                          : "bg-amber-50 text-[#B45309] border-amber-200/80"
                      )}
                    >
                      {tx.status}
                    </span>
                  </div>
                </div>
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
