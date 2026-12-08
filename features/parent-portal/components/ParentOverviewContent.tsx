"use client"

import * as React from "react"
import Link from "next/link"
import {
  Sparkles,
  Users,
  BookOpen,
  Calendar,
  CreditCard,
  BarChart3,
  FileCheck,
  ArrowRight,
  Clock,
  Award,
  TrendingUp,
  User,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"
import {
  MOCK_EXAM_RESULTS,
  MOCK_PARENT_CHILDREN,
  MOCK_UPCOMING_EXAMS,
} from "../data/mockParentData"
import { useParentPortalStore } from "../stores/useParentPortalStore"
import { ParentChildSelector } from "./ParentChildSelector"

export function ParentOverviewContent() {
  const selectedChildId = useParentPortalStore((s) => s.selectedChildId)
  const profile = useParentPortalStore((s) => s.profile)
  const invoices = useParentPortalStore((s) => s.invoices)

  const selectedChild =
    MOCK_PARENT_CHILDREN.find((c) => c.id === selectedChildId) ||
    MOCK_PARENT_CHILDREN[0]

  const childUpcomingExams = MOCK_UPCOMING_EXAMS.filter(
    (e) => e.childId === selectedChild.id
  )
  const childRecentResults = MOCK_EXAM_RESULTS.filter(
    (r) => r.childId === selectedChild.id
  ).slice(0, 3)

  const remainingBalance = invoices
    .filter((i) => i.status !== "Paid")
    .reduce((sum, inv) => sum + inv.amount, 0)

  const getGreeting = () => {
    const h = new Date().getHours()
    if (h < 12) return "Good Morning"
    if (h < 18) return "Good Afternoon"
    return "Good Evening"
  }

  const statCards = [
    {
      label: "Overall Average",
      value: `${selectedChild.overallAverage}%`,
      supporting: `${selectedChild.classRank} in ${selectedChild.grade}`,
      icon: Award,
      href: "/parent/performance",
      accent: "bg-emerald-50 text-emerald-600 border-emerald-200/60",
    },
    {
      label: "Enrolled Subjects",
      value: selectedChild.subjectCount,
      supporting: `${selectedChild.attendanceRate}% attendance rate`,
      icon: BookOpen,
      href: `/parent/children/${selectedChild.id}`,
      accent: "bg-amber-50 text-brand-orange border-amber-200/60",
    },
    {
      label: "Upcoming Exams",
      value: childUpcomingExams.length,
      supporting: childUpcomingExams[0]
        ? `Next: ${childUpcomingExams[0].subjectName} (${childUpcomingExams[0].date})`
        : "No exams scheduled",
      icon: Calendar,
      href: "/parent/exams",
      accent: "bg-amber-50 text-amber-700 border-amber-200/60",
    },
    {
      label: "Remaining Balance",
      value: `${remainingBalance.toLocaleString()} EGP`,
      supporting:
        remainingBalance > 0
          ? `${invoices.filter((i) => i.status !== "Paid").length} open invoice(s)`
          : "All fees settled",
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
      badge: `${MOCK_PARENT_CHILDREN.length} Profiles`,
      color: "bg-amber-50 text-brand-orange border-amber-200/60",
    },
    // {
    //   title: "Academic Performance",
    //   description: "Subject grade bars & monthly progress trends",
    //   href: "/parent/performance",
    //   icon: BarChart3,
    //   badge: `${selectedChild.overallAverage}% Avg`,
    //   color: "bg-emerald-50 text-emerald-600 border-emerald-200/60",
    // },
    {
      title: "Exams & Results",
      description: "Upcoming exam schedules & detailed scorecards",
      href: "/parent/exams",
      icon: FileCheck,
      badge: `${childUpcomingExams.length} Upcoming`,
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
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-amber-950 p-6 md:p-8 text-white shadow-lg">
        <div className="absolute -right-14 -top-14 size-64 rounded-full bg-brand-orange/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-20 size-60 rounded-full bg-[#FFB543]/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="size-18 rounded-2xl overflow-hidden bg-zinc-800 border-2 border-brand-orange shadow-md shrink-0 flex items-center justify-center">
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt={profile.fullName}
                  className="size-full object-cover"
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
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-zinc-200 border border-white/10">
                  {selectedChild.academicYear}
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                Welcome back, {profile.fullName}!
              </h1>
              <p className="text-xs text-zinc-300 max-w-xl">
                Currently viewing academic progress for{" "}
                <span className="font-bold text-amber-300">
                  {selectedChild.fullName}
                </span>{" "}
                ({selectedChild.grade} • {selectedChild.educationSystem}).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/parent/children/${selectedChild.id}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs shadow-md transition-all"
            >
              <Users className="size-4" />
              <span>View {selectedChild.firstName}&apos;s Profile</span>
            </Link>
            <Link
              href="/parent/finance"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs border border-white/10 transition-all"
            >
              <CreditCard className="size-4" />
              <span>Finance</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Children Context Selector */}
      <ParentChildSelector />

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

      {/* 4. Two-Column Section: Upcoming Exams + Recent Results & Subject Snapshot */}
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
                  Scheduled exams for {selectedChild.firstName}
                </p>
              </div>
            </div>

            <Link
              href="/parent/exams"
              className="px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-[11px] font-bold transition-colors"
            >
              View All
            </Link>
          </div>

          {childUpcomingExams.length > 0 ? (
            <div className="flex flex-col gap-3">
              {childUpcomingExams.map((exam) => (
                <Link
                  key={exam.id}
                  href="/parent/exams"
                  className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 hover:border-brand-orange transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          exam.status === "Tomorrow" || exam.status === "Today"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {exam.status}
                      </span>
                      <span className="text-[11px] font-semibold text-zinc-500">
                        {exam.subjectName}
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-zinc-900 truncate group-hover:text-brand-orange transition-colors">
                      {exam.examName}
                    </h4>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="size-3 text-zinc-400" />
                        {exam.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="size-3 text-zinc-400" />
                        {exam.time} • {exam.durationMinutes} mins
                      </span>
                    </div>
                  </div>

                  <span className="px-3 py-1.5 rounded-xl bg-white border border-zinc-200 text-zinc-700 text-[11px] font-bold shrink-0 self-start sm:self-center">
                    {exam.totalMarks} Marks
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
              No upcoming exams scheduled for {selectedChild.firstName}.
            </div>
          )}
        </section>

        {/* Recent Exam Results */}
        <section className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/60">
                <TrendingUp className="size-4" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-zinc-900">
                  Recent Exam Results
                </h2>
                <p className="text-[11px] text-zinc-500">
                  Latest graded assessments for {selectedChild.firstName}
                </p>
              </div>
            </div>

            <Link
              href="/parent/performance"
              className="px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-[11px] font-bold transition-colors"
            >
              Performance
            </Link>
          </div>

          {childRecentResults.length > 0 ? (
            <div className="flex flex-col gap-3">
              {childRecentResults.map((result) => (
                <Link
                  key={result.id}
                  href={`/parent/exams/${result.id}`}
                  className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 hover:border-brand-orange transition-all flex items-center justify-between gap-3 group"
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-brand-orange">
                        {result.subjectName}
                      </span>
                      <span className="text-zinc-300">•</span>
                      <span className="text-[11px] text-zinc-500">
                        {result.date}
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-zinc-900 truncate group-hover:text-brand-orange transition-colors">
                      {result.examName}
                    </h4>
                    <span className="text-[11px] text-zinc-500">
                      {result.teacherName}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <span className="text-base font-extrabold text-zinc-900 block">
                        {result.percentage}%
                      </span>
                      <span className="text-[11px] font-semibold text-zinc-500">
                        {result.obtainedGrade}/{result.totalGrade}
                      </span>
                    </div>
                    <div
                      className={`size-9 rounded-xl flex items-center justify-center ${
                        result.percentage >= 85
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {result.percentage >= 85 ? (
                        <CheckCircle2 className="size-4" />
                      ) : (
                        <AlertCircle className="size-4" />
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
              No exam results recorded yet.
            </div>
          )}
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
    </div>
  )
}
