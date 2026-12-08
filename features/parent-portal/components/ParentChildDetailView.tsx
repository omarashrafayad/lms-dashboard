"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  GraduationCap,
  BookOpen,
  Award,
  BarChart3,
  FileCheck,
  TrendingUp,
  TrendingDown,
  Calendar,
  CheckCircle2,
  User,
  ArrowRight,
} from "lucide-react"
import {
  MOCK_EXAM_RESULTS,
  MOCK_PARENT_CHILDREN,
  MOCK_UPCOMING_EXAMS,
} from "../data/mockParentData"
import { useParentPortalStore } from "../stores/useParentPortalStore"

interface ParentChildDetailViewProps {
  childId: string
}

export function ParentChildDetailView({ childId }: ParentChildDetailViewProps) {
  const setSelectedChildId = useParentPortalStore((s) => s.setSelectedChildId)

  const child =
    MOCK_PARENT_CHILDREN.find((c) => c.id === childId) ||
    MOCK_PARENT_CHILDREN[0]

  React.useEffect(() => {
    setSelectedChildId(child.id)
  }, [child.id, setSelectedChildId])

  const examResults = MOCK_EXAM_RESULTS.filter((r) => r.childId === child.id)
  const upcomingExams = MOCK_UPCOMING_EXAMS.filter((e) => e.childId === child.id)

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Excellent":
        return "bg-emerald-100 text-emerald-700 border-emerald-200/70"
      case "Very Good":
        return "bg-blue-100 text-blue-700 border-blue-200/70"
      case "Good":
        return "bg-amber-100 text-amber-800 border-amber-200/70"
      default:
        return "bg-rose-100 text-rose-700 border-rose-200/70"
    }
  }

  return (
    <div className="flex flex-col gap-7">
      {/* Back Navigation */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/parent/children"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-zinc-200/80 hover:border-brand-orange text-xs font-bold text-zinc-700 transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to My Children</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/parent/performance"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-orange hover:brightness-105 text-white text-xs font-bold shadow-sm transition-all"
          >
            <BarChart3 className="size-4" />
            <span>Academic Performance</span>
          </Link>
          <Link
            href="/parent/exams"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold transition-all"
          >
            <FileCheck className="size-4" />
            <span>Exam Results</span>
          </Link>
        </div>
      </div>

      {/* Child Profile Hero Header */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-amber-950 p-6 md:p-8 text-white shadow-lg">
        <div className="absolute -right-14 -top-14 size-64 rounded-full bg-brand-orange/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="size-20 rounded-2xl overflow-hidden border-2 border-brand-orange shadow-md shrink-0 bg-zinc-800">
              <img
                src={child.profilePhotoUrl}
                alt={child.fullName}
                className="size-full object-cover"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-orange/20 text-[#FFB543] border border-brand-orange/30">
                  {child.studentId}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-zinc-200 border border-white/10">
                  {child.educationStage}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  {child.classRank}
                </span>
              </div>

              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                {child.fullName}
              </h1>

              <p className="text-xs text-zinc-300">
                {child.grade} • {child.educationSystem} • Academic Year{" "}
                {child.academicYear}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:min-w-[300px]">
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 text-center">
              <span className="text-xl font-extrabold text-amber-300 block">
                {child.overallAverage}%
              </span>
              <span className="text-[10px] text-zinc-300 font-semibold">
                Overall Avg
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 text-center">
              <span className="text-xl font-extrabold text-white block">
                {child.subjectCount}
              </span>
              <span className="text-[10px] text-zinc-300 font-semibold">
                Subjects
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 text-center">
              <span className="text-xl font-extrabold text-emerald-300 block">
                {child.attendanceRate}%
              </span>
              <span className="text-[10px] text-zinc-300 font-semibold">
                Attendance
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Subject Grades Grid */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
              <BookOpen className="size-4" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-zinc-900">
                Subject Grades & Standing
              </h2>
              <p className="text-xs text-zinc-500">
                Current term grades across all {child.subjectCount} enrolled subjects
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {child.subjects.map((subject) => {
            const pct = Math.round((subject.grade / subject.maxGrade) * 100)
            return (
              <div
                key={subject.id}
                className="p-5 rounded-3xl bg-white border border-zinc-200/80 hover:border-brand-orange shadow-2xs transition-all flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <h3 className="text-sm font-extrabold text-zinc-900 truncate">
                      {subject.subjectName}
                    </h3>
                    <span className="text-[11px] text-zinc-500 flex items-center gap-1 truncate">
                      <User className="size-3 text-zinc-400" />
                      {subject.teacherName}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${getStatusBadge(
                      subject.status
                    )}`}
                  >
                    {subject.status}
                  </span>
                </div>

                <div className="flex items-end justify-between">
                  <div>
                    <span className="text-2xl font-extrabold text-zinc-900">
                      {subject.grade}
                    </span>
                    <span className="text-xs font-semibold text-zinc-400">
                      {" "}
                      / {subject.maxGrade}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                      subject.trend >= 0 ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {subject.trend >= 0 ? (
                      <TrendingUp className="size-3.5" />
                    ) : (
                      <TrendingDown className="size-3.5" />
                    )}
                    {subject.trend >= 0 ? `+${subject.trend}%` : `${subject.trend}%`}
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      pct >= 90
                        ? "bg-emerald-500"
                        : pct >= 80
                        ? "bg-brand-orange"
                        : "bg-rose-500"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <span className="text-[10px] text-zinc-400">
                  Updated {subject.lastUpdated}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      {/* Bottom Two Columns: Recent Exam Results & Upcoming Exams */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/60">
                <Award className="size-4" />
              </span>
              <div>
                <h3 className="text-base font-extrabold text-zinc-900">
                  Completed Exam Results
                </h3>
                <p className="text-[11px] text-zinc-500">
                  Click any card to view full exam breakdown
                </p>
              </div>
            </div>
            <Link
              href="/parent/exams"
              className="text-xs font-bold text-brand-orange hover:underline"
            >
              All Exams
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            {examResults.map((res) => (
              <Link
                key={res.id}
                href={`/parent/exams/${res.id}`}
                className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 hover:border-brand-orange transition-all flex items-center justify-between gap-3 group"
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[11px] font-bold text-brand-orange">
                    {res.subjectName} • {res.date}
                  </span>
                  <h4 className="text-sm font-extrabold text-zinc-900 truncate group-hover:text-brand-orange transition-colors">
                    {res.examName}
                  </h4>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <div className="text-right">
                    <span className="text-sm font-extrabold text-zinc-900 block">
                      {res.percentage}%
                    </span>
                    <span className="text-[10px] text-zinc-500">
                      {res.obtainedGrade}/{res.totalGrade}
                    </span>
                  </div>
                  <ArrowRight className="size-4 text-zinc-400 group-hover:text-brand-orange" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
                <Calendar className="size-4" />
              </span>
              <div>
                <h3 className="text-base font-extrabold text-zinc-900">
                  Upcoming Schedule
                </h3>
                <p className="text-[11px] text-zinc-500">
                  Next scheduled assessments
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {upcomingExams.length > 0 ? (
              upcomingExams.map((ex) => (
                <div
                  key={ex.id}
                  className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex items-center justify-between gap-3"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-[11px] font-bold text-amber-700">
                      {ex.subjectName} • {ex.date} at {ex.time}
                    </span>
                    <h4 className="text-sm font-extrabold text-zinc-900 truncate">
                      {ex.examName}
                    </h4>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-white border border-zinc-200 text-[11px] font-bold text-zinc-700 shrink-0">
                    {ex.durationMinutes}m
                  </span>
                </div>
              ))
            ) : (
              <div className="p-8 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
                <CheckCircle2 className="size-6 text-emerald-500 mx-auto mb-2" />
                All exams completed for now!
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
