"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  Sparkles,
  Users,
  BookOpen,
  Calendar,
  CreditCard,
  FileCheck,
  ArrowRight,
  Clock,
  Award,
  TrendingUp,
  User,
  CheckCircle2,
  AlertCircle,
  Loader2,
  UserPlus,
} from "lucide-react"
import { useParentFinance, useParentHome } from "../hooks/useParentPortal"
import { useParentPortalStore } from "../stores/useParentPortalStore"
import { ParentChildSelector } from "./ParentChildSelector"
import { AddParentChildModal } from "./AddParentChildModal"

function formatDateTime(iso?: string | null) {
  if (!iso) return { date: "TBD", time: "â€”" }
  try {
    const d = new Date(iso)
    return {
      date: d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      time: d.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    }
  } catch {
    return { date: iso, time: "â€”" }
  }
}

export function ParentOverviewContent() {
  const [addChildOpen, setAddChildOpen] = React.useState(false)
  const selectedChildId = useParentPortalStore((s) => s.selectedChildId)
  const setSelectedChildId = useParentPortalStore((s) => s.setSelectedChildId)

  const {
    data: home,
    isLoading,
    isError,
    refetch,
  } = useParentHome({
    studentId: selectedChildId ?? undefined,
    previewSize: 5,
  })

  const activeStudentId =
    selectedChildId ||
    home?.selectedStudentId ||
    home?.children?.[0]?.studentId ||
    undefined

  const { data: finance } = useParentFinance({
    studentId: activeStudentId,
  })

  // Sync default selected child from backend response
  React.useEffect(() => {
    if (!selectedChildId && home) {
      const fallbackId =
        home.selectedStudentId || home.children?.[0]?.studentId || null
      if (fallbackId) setSelectedChildId(fallbackId)
    }
  }, [selectedChildId, home, setSelectedChildId])

  const getGreeting = () => {
    const h = new Date().getHours()
    if (h < 12) return "Good Morning"
    if (h < 18) return "Good Afternoon"
    return "Good Evening"
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-44 rounded-3xl bg-zinc-200/70 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-3xl bg-zinc-200/70 animate-pulse"
            />
          ))}
        </div>
        <div className="p-12 rounded-3xl bg-white border border-zinc-200/80 flex items-center justify-center gap-2 text-xs font-semibold text-zinc-500">
          <Loader2 className="size-5 animate-spin text-brand-orange" />
          <span>Loading parent dashboard...</span>
        </div>
      </div>
    )
  }

  if (isError || !home) {
    return (
      <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3 shadow-2xs">
        <AlertCircle className="size-10 text-rose-500" />
        <h3 className="text-base font-bold text-zinc-900">
          Unable to load parent overview
        </h3>
        <p className="text-xs text-zinc-500 max-w-md">
          We could not retrieve your family dashboard data from the server.
          Please check your connection and try again.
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

  const parent = home.parent
  const childrenList = home.children ?? []
  const selectedChild =
    childrenList.find((c) => c.studentId === activeStudentId) ||
    childrenList[0] ||
    null

  const summary = home.academicSummary
  const upcomingExams = home.upcomingExams ?? []
  const rawCurrency = finance?.summary?.currency
  const currency =
    !rawCurrency || rawCurrency.trim().toUpperCase() === "SAR"
      ? "EGP"
      : rawCurrency
  const remainingBalance = finance?.summary?.remainingAmount ?? 0
  const openInvoicesCount =
    finance?.invoices?.filter(
      (i) => (i.status || "").toLowerCase() !== "paid"
    ).length ?? 0

  const overallAvgDisplay =
    summary?.overallAveragePercent !== null &&
    summary?.overallAveragePercent !== undefined
      ? `${Number(summary.overallAveragePercent).toFixed(1)}%`
      : "â€”"

  const statCards = [
    {
      label: "Overall Average",
      value: overallAvgDisplay,
      supporting: summary?.performanceLabel || "Academic standing",
      icon: Award,
      href: "/parent/exams",
      accent: "bg-emerald-50 text-emerald-600 border-emerald-200/60",
    },
    {
      label: "Enrolled Subjects",
      value: summary?.subjectsCount ?? 0,
      supporting: `${summary?.completedExamsCount ?? 0} completed exam(s)`,
      icon: BookOpen,
      href: selectedChild
        ? `/parent/children/${selectedChild.studentId}`
        : "/parent/children",
      accent: "bg-amber-50 text-brand-orange border-amber-200/60",
    },
    {
      label: "Upcoming Exams",
      value: home.totalUpcomingExamsCount ?? upcomingExams.length,
      supporting: upcomingExams[0]
        ? `Next: ${upcomingExams[0].subjectName || upcomingExams[0].title}`
        : "No exams scheduled",
      icon: Calendar,
      href: "/parent/exams",
      accent: "bg-amber-50 text-amber-700 border-amber-200/60",
    },
    {
      label: "Remaining Balance",
      value: `${Number(remainingBalance).toLocaleString()} ${currency}`,
      supporting:
        remainingBalance > 0
          ? `${openInvoicesCount} open invoice(s)`
          : finance?.summary?.paymentStatus || "All fees settled",
      icon: CreditCard,
      href: "/parent/finance",
      accent:
        remainingBalance > 0
          ? "bg-rose-50 text-rose-600 border-rose-200/60"
          : "bg-emerald-50 text-emerald-600 border-emerald-200/60",
    },
  ]

  const quickAccessItems = [
    {
      title: "My Children",
      description: "View child profiles, subjects & class details",
      href: "/parent/children",
      icon: Users,
      badge: `${childrenList.length} Profiles`,
      color: "bg-amber-50 text-brand-orange border-amber-200/60",
    },
    {
      title: "Exams & Results",
      description: "Upcoming exam schedules & detailed scorecards",
      href: "/parent/exams",
      icon: FileCheck,
      badge: `${home.totalUpcomingExamsCount ?? 0} Upcoming`,
      color: "bg-blue-50 text-blue-600 border-blue-200/60",
    },
    {
      title: "Finance & Invoices",
      description: "Tuition overview, payment history & receipts",
      href: "/parent/finance",
      icon: CreditCard,
      badge: remainingBalance > 0 ? "Action Needed" : "Up to Date",
      color: "bg-purple-50 text-purple-600 border-purple-200/60",
    },
  ]

  return (
    <div className="flex flex-col gap-7">
      {/* 1. Welcome Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] p-6 md:p-8 text-white shadow-lg">
        <div className="absolute -right-14 -top-14 size-64 rounded-full bg-brand-orange/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-20 size-60 rounded-full bg-[#FFB543]/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative size-18 rounded-2xl overflow-hidden bg-[#2F4B68] border-2 border-brand-orange shadow-md shrink-0 flex items-center justify-center">
              {parent?.profilePhotoUrl ? (
                <Image
                  src={parent.profilePhotoUrl}
                  alt={parent.fullName || "Parent"}
                  fill
                  sizes="72px"
                  className="object-cover"
                />
              ) : (
                <User className="size-8 text-brand-orange" />
              )}
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-orange">
                  <Sparkles className="size-4" />
                  <span>{getGreeting()}</span>
                </span>
                {summary?.performanceLabel && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-zinc-200 border border-white/10">
                    {summary.performanceLabel}
                  </span>
                )}
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                Welcome back, {parent?.firstName || parent?.fullName || "Parent"}!
              </h1>
              {selectedChild ? (
                <p className="text-xs text-zinc-300 max-w-xl">
                  Currently viewing academic progress for{" "}
                  <span className="font-bold text-amber-300">
                    {selectedChild.fullName}
                  </span>{" "}
                  {selectedChild.grade || selectedChild.educationSystem
                    ? `(${[selectedChild.grade, selectedChild.educationSystem]
                        .filter(Boolean)
                        .join(" â€¢ ")})`
                    : ""}
                  .
                </p>
              ) : (
                <p className="text-xs text-zinc-300 max-w-xl">
                  Monitor your children&apos;s academic progress, exam schedules,
                  and tuition invoices from one place.
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setAddChildOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              <UserPlus className="size-4" />
              <span>Add / Link Child</span>
            </button>
            {selectedChild && (
              <Link
                href={`/parent/children/${selectedChild.studentId}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 text-white font-bold text-xs border border-white/15 transition-all"
              >
                <Users className="size-4 text-[#FFB543]" />
                <span>
                  View {(selectedChild.fullName || "Child").split(" ")[0]}&apos;s
                  Profile
                </span>
              </Link>
            )}
            <Link
              href="/parent/finance"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2F4B68] hover:bg-[#385879] text-white font-bold text-xs border border-white/10 transition-all"
            >
              <CreditCard className="size-4" />
              <span>Finance</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Children Context Selector */}
      <ParentChildSelector childrenList={childrenList} />

      {/* 3. Academic Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group p-5 rounded-3xl bg-white border border-zinc-200/80 hover:border-brand-orange shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-xs font-semibold text-zinc-500">
                    {card.label}
                  </span>
                  <span className="text-2xl font-extrabold text-zinc-900 tracking-tight">
                    {card.value}
                  </span>
                </div>
                <div
                  className={`size-11 rounded-2xl border flex items-center justify-center shrink-0 ${card.accent}`}
                >
                  <Icon className="size-5" />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-zinc-100">
                <span className="text-[11px] text-zinc-500 truncate">
                  {card.supporting}
                </span>
                <ArrowRight className="size-3.5 text-brand-orange shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          )
        })}
      </section>

      {/* 4. Two-Column Section: Upcoming Exams + Latest Academic Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Exams Section */}
        <section className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
                <Calendar className="size-4" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-zinc-900">
                  Upcoming Exams
                </h2>
                <p className="text-[11px] text-zinc-500">
                  Scheduled exams for{" "}
                  {(selectedChild?.fullName || "selected child").split(" ")[0]}
                </p>
              </div>
            </div>

            <Link
              href="/parent/exams"
              className="px-3.5 py-1.5 rounded-xl bg-[#243B53] hover:bg-[#1E3348] text-white text-[11px] font-bold transition-colors"
            >
              View All
            </Link>
          </div>

          {upcomingExams.length > 0 ? (
            <div className="flex flex-col gap-3">
              {upcomingExams.map((exam) => {
                const start = formatDateTime(exam.startsAt)
                const subjectLabel =
                  exam.subjectName ||
                  exam.subjects?.join(", ") ||
                  "General Subject"
                return (
                  <Link
                    key={exam.id}
                    href="/parent/exams"
                    className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 hover:border-brand-orange transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                  >
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {exam.examType && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">
                            {exam.examType}
                          </span>
                        )}
                        <span className="text-[11px] font-semibold text-zinc-500 truncate">
                          {subjectLabel}
                        </span>
                      </div>
                      <h4 className="text-sm font-extrabold text-zinc-900 truncate group-hover:text-brand-orange transition-colors">
                        {exam.title || "Scheduled Exam"}
                      </h4>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="size-3 text-zinc-400" />
                          {start.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="size-3 text-zinc-400" />
                          {start.time} â€¢ {exam.durationMinutes} mins
                        </span>
                      </div>
                    </div>

                    <span className="px-3 py-1.5 rounded-xl bg-white border border-zinc-200 text-zinc-700 text-[11px] font-bold shrink-0 self-start sm:self-center">
                      {exam.totalPoints} pts
                    </span>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
              No upcoming exams scheduled right now.
            </div>
          )}
        </section>

        {/* Latest Exam Snapshot */}
        <section className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/60">
                <TrendingUp className="size-4" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-zinc-900">
                  Academic Snapshot
                </h2>
                <p className="text-[11px] text-zinc-500">
                  Latest graded exam &amp; academic summary
                </p>
              </div>
            </div>

            <Link
              href="/parent/exams"
              className="px-3.5 py-1.5 rounded-xl bg-[#243B53] hover:bg-[#1E3348] text-white text-[11px] font-bold transition-colors"
            >
              Exams
            </Link>
          </div>

          <div className="flex flex-col gap-3 flex-1">
            {summary?.latestResultExamTitle ? (
              <Link
                href="/parent/exams"
                className="p-5 rounded-2xl bg-[#FFF9F2] border border-amber-200/70 hover:border-brand-orange transition-all flex items-center justify-between gap-4 group"
              >
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-orange">
                    Latest Completed Exam
                  </span>
                  <h4 className="text-sm font-extrabold text-zinc-900 truncate group-hover:text-brand-orange transition-colors">
                    {summary.latestResultExamTitle}
                  </h4>
                  <span className="text-xs text-zinc-500">
                    {summary.completedExamsCount} total completed exam(s)
                  </span>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-2xl font-extrabold text-zinc-900">
                    {summary.latestResultPercent !== null &&
                    summary.latestResultPercent !== undefined
                      ? `${Number(summary.latestResultPercent).toFixed(0)}%`
                      : "â€”"}
                  </span>
                  <div className="size-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <CheckCircle2 className="size-4" />
                  </div>
                </div>
              </Link>
            ) : (
              <div className="p-6 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
                No completed exam results recorded yet.
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 mt-auto">
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                <span className="text-[11px] font-semibold text-zinc-500 block">
                  Performance Tier
                </span>
                <span className="text-base font-extrabold text-zinc-900 mt-0.5 block">
                  {summary?.performanceLabel || summary?.performanceTier || "â€”"}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                <span className="text-[11px] font-semibold text-zinc-500 block">
                  Subjects Tracked
                </span>
                <span className="text-base font-extrabold text-zinc-900 mt-0.5 block">
                  {summary?.subjectsCount ?? 0} Subjects
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 5. Quick Access Grid */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-zinc-900">
              Quick Access
            </h2>
            <p className="text-xs text-zinc-500">
              Jump directly to key parent portal sections
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickAccessItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.title}
                href={item.href}
                className="group p-5 rounded-3xl bg-white border border-zinc-200/80 hover:border-brand-orange shadow-2xs hover:shadow-md transition-all flex flex-col gap-4"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`size-11 rounded-2xl border flex items-center justify-center ${item.color}`}
                  >
                    <Icon className="size-5" />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-700 text-[10px] font-bold">
                    {item.badge}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-sm font-extrabold text-zinc-900 group-hover:text-brand-orange transition-colors flex items-center justify-between">
                    <span>{item.title}</span>
                    <ArrowRight className="size-4 opacity-60 group-hover:translate-x-0.5 group-hover:opacity-100 transition-all" />
                  </h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <AddParentChildModal
        open={addChildOpen}
        onOpenChange={setAddChildOpen}
        onChildAdded={(updatedChildren) => {
          const existingIds = new Set(childrenList.map((c) => c.studentId))
          const newlyAdded = updatedChildren.find(
            (c) => !existingIds.has(c.studentId)
          )
          if (newlyAdded) {
            setSelectedChildId(newlyAdded.studentId)
          }
        }}
      />
    </div>
  )
}
