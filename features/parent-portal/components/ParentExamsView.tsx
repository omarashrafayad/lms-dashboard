"use client"

import * as React from "react"
import Link from "next/link"
import {
  Calendar,
  Clock,
  FileCheck,
  Search,
  Award,
  ArrowRight,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  useParentChildExams,
  useParentChildren,
} from "../hooks/useParentPortal"
import { useParentPortalStore } from "../stores/useParentPortalStore"
import { ParentChildSelector } from "./ParentChildSelector"

function formatDateTime(iso?: string | null) {
  if (!iso) return { date: "TBD", time: "—" }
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
    return { date: iso, time: "—" }
  }
}

export function ParentExamsView() {
  const selectedChildId = useParentPortalStore((s) => s.selectedChildId)
  const [activeTab, setActiveTab] = React.useState<
    "all" | "upcoming" | "results"
  >("all")
  const [search, setSearch] = React.useState("")

  const { data: children = [] } = useParentChildren()
  const activeStudentId = selectedChildId || children[0]?.studentId || null
  const activeChild = children.find((c) => c.studentId === activeStudentId)

  const {
    data: exams,
    isLoading,
    isError,
    refetch,
  } = useParentChildExams(activeStudentId)

  const upcoming = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = exams?.upcomingExams ?? []
    if (!q) return list
    return list.filter(
      (e) =>
        (e.title || "").toLowerCase().includes(q) ||
        (e.subjectName || "").toLowerCase().includes(q) ||
        (e.subjects || []).some((s) => s.toLowerCase().includes(q))
    )
  }, [exams?.upcomingExams, search])

  const results = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = exams?.previousResults ?? []
    if (!q) return list
    return list.filter(
      (r) =>
        (r.title || "").toLowerCase().includes(q) ||
        (r.subjectName || "").toLowerCase().includes(q) ||
        (r.subjects || []).some((s) => s.toLowerCase().includes(q))
    )
  }, [exams?.previousResults, search])

  return (
    <div className="flex flex-col gap-7">
      {/* Child Selector */}
      <ParentChildSelector
        childrenList={children}
        title="Exams & Results Context"
        subtitle="Select a child to view their upcoming exam schedule and graded assessments"
      />

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center p-1 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs self-start">
          {[
            { id: "all", label: "All Exams" },
            { id: "upcoming", label: `Upcoming (${upcoming.length})` },
            { id: "results", label: `Completed (${results.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer",
                activeTab === tab.id
                  ? "bg-[#243B53] text-white shadow-xs"
                  : "text-zinc-500 hover:text-zinc-900"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="size-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by exam or subject..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-zinc-200/90 text-xs font-medium text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15 transition-all"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="p-14 rounded-3xl bg-white border border-zinc-200/80 flex items-center justify-center gap-2 text-xs font-semibold text-zinc-500">
          <Loader2 className="size-5 animate-spin text-brand-orange" />
          <span>Loading exams and results...</span>
        </div>
      ) : isError ? (
        <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3 shadow-2xs">
          <AlertCircle className="size-10 text-rose-500" />
          <h3 className="text-base font-bold text-zinc-900">
            Unable to load exams
          </h3>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-5 py-2.5 rounded-xl bg-brand-orange text-white font-bold text-xs cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* Upcoming Exams Section */}
          {(activeTab === "all" || activeTab === "upcoming") && (
            <section className="flex flex-col gap-4">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
                  <Calendar className="size-4" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-zinc-900">
                    Upcoming Exams
                  </h2>
                  <p className="text-[11px] text-zinc-500">
                    Scheduled assessments for{" "}
                    {activeChild?.fullName || "selected child"}
                  </p>
                </div>
              </div>

              {upcoming.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {upcoming.map((exam) => {
                    const start = formatDateTime(exam.startsAt)
                    const subjectLabel =
                      exam.subjectName ||
                      exam.subjects?.join(", ") ||
                      "Subject"
                    return (
                      <div
                        key={exam.id}
                        className="p-5 rounded-3xl bg-white border border-zinc-200/80 hover:border-brand-orange shadow-2xs transition-all flex flex-col justify-between gap-4"
                      >
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                              {exam.examType || "Upcoming"}
                            </span>
                            <span className="text-[11px] font-bold text-zinc-500">
                              {exam.totalPoints} Points
                            </span>
                          </div>
                          <span className="text-xs font-bold text-brand-orange">
                            {subjectLabel}
                          </span>
                          <h3 className="text-sm font-extrabold text-zinc-900 leading-snug">
                            {exam.title || "Scheduled Exam"}
                          </h3>
                        </div>

                        <div className="pt-3 border-t border-zinc-100 flex flex-col gap-1.5 text-[11px] text-zinc-500">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="size-3.5 text-zinc-400" />
                            {start.date} at {start.time}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock className="size-3.5 text-zinc-400" />
                            Duration: {exam.durationMinutes} minutes
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="p-10 rounded-3xl bg-white border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
                  No upcoming exams match your filter.
                </div>
              )}
            </section>
          )}

          {/* Completed Exam Results Section */}
          {(activeTab === "all" || activeTab === "results") && (
            <section className="flex flex-col gap-4">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/60">
                  <FileCheck className="size-4" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-zinc-900">
                    Completed Exam Results
                  </h2>
                  <p className="text-[11px] text-zinc-500">
                    Tap any exam card to inspect detailed results and answer
                    breakdown
                  </p>
                </div>
              </div>

              {results.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {results.map((result) => {
                    const completed = formatDateTime(result.completedAt)
                    const subjectLabel =
                      result.subjectName ||
                      result.subjects?.join(", ") ||
                      "Exam"
                    return (
                      <Link
                        key={result.attemptId || result.examId}
                        href={`/parent/exams/${result.examId}?studentId=${activeStudentId ?? ""}`}
                        className="group p-5 rounded-3xl bg-white border border-zinc-200/80 hover:border-brand-orange shadow-2xs hover:shadow-md transition-all flex items-center justify-between gap-4"
                      >
                        <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center gap-1">
                              <CheckCircle2 className="size-3" />
                              {result.performanceLabel || "Completed"}
                            </span>
                            <span className="text-[11px] font-bold text-brand-orange truncate">
                              {subjectLabel}
                            </span>
                            <span className="text-[11px] text-zinc-400">
                              • {completed.date}
                            </span>
                          </div>

                          <h3 className="text-sm font-extrabold text-zinc-900 truncate group-hover:text-brand-orange transition-colors">
                            {result.title || "Exam Result"}
                          </h3>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            <span className="text-xl font-extrabold text-zinc-900 block">
                              {Math.round(result.percentage)}%
                            </span>
                            <span className="text-[11px] font-semibold text-zinc-500">
                              {result.earnedPoints} / {result.totalPoints}
                            </span>
                          </div>
                          <div className="size-10 rounded-xl bg-zinc-50 group-hover:bg-brand-orange group-hover:text-white text-zinc-500 flex items-center justify-center transition-colors">
                            <ArrowRight className="size-4" />
                          </div>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              ) : (
                <div className="p-10 rounded-3xl bg-white border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
                  <Award className="size-7 text-zinc-300 mx-auto mb-2" />
                  No completed exam results found.
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  )
}
