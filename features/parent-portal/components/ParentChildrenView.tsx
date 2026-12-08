"use client"

import * as React from "react"
import Link from "next/link"
import {
  Users,
  GraduationCap,
  BookOpen,
  Award,
  BarChart3,
  FileCheck,
  ArrowRight,
  Search,
  Calendar,
  CheckCircle2,
} from "lucide-react"
import {
  MOCK_PARENT_CHILDREN,
  MOCK_UPCOMING_EXAMS,
} from "../data/mockParentData"
import { useParentPortalStore } from "../stores/useParentPortalStore"

export function ParentChildrenView() {
  const [search, setSearch] = React.useState("")
  const setSelectedChildId = useParentPortalStore((s) => s.setSelectedChildId)

  const filteredChildren = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return MOCK_PARENT_CHILDREN
    return MOCK_PARENT_CHILDREN.filter(
      (c) =>
        c.fullName.toLowerCase().includes(q) ||
        c.grade.toLowerCase().includes(q) ||
        c.studentId.toLowerCase().includes(q) ||
        c.educationStage.toLowerCase().includes(q)
    )
  }, [search])

  const familyAverage = (
    MOCK_PARENT_CHILDREN.reduce((acc, c) => acc + c.overallAverage, 0) /
    MOCK_PARENT_CHILDREN.length
  ).toFixed(1)

  const totalSubjects = MOCK_PARENT_CHILDREN.reduce(
    (acc, c) => acc + c.subjectCount,
    0
  )

  return (
    <div className="flex flex-col gap-7">
      {/* Top Family Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-zinc-500">
              Enrolled Children
            </span>
            <span className="text-2xl font-extrabold text-zinc-900">
              {MOCK_PARENT_CHILDREN.length}
            </span>
          </div>
          <div className="size-11 rounded-2xl bg-amber-50 text-brand-orange border border-amber-200/60 flex items-center justify-center">
            <Users className="size-5" />
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-zinc-500">
              Family Average Score
            </span>
            <span className="text-2xl font-extrabold text-zinc-900">
              {familyAverage}%
            </span>
          </div>
          <div className="size-11 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/60 flex items-center justify-center">
            <Award className="size-5" />
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-zinc-500">
              Total Enrolled Subjects
            </span>
            <span className="text-2xl font-extrabold text-zinc-900">
              {totalSubjects}
            </span>
          </div>
          <div className="size-11 rounded-2xl bg-blue-50 text-blue-600 border border-blue-200/60 flex items-center justify-center">
            <BookOpen className="size-5" />
          </div>
        </div>
      </section>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-zinc-900">
            Children Profiles
          </h2>
          <p className="text-xs text-zinc-500">
            Select a child to inspect their full academic profile, subjects, and grades
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="size-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, grade, or ID..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-zinc-200/90 text-xs font-medium text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15 transition-all"
          />
        </div>
      </div>

      {/* Children Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredChildren.map((child) => {
          const upcomingCount = MOCK_UPCOMING_EXAMS.filter(
            (e) => e.childId === child.id
          ).length

          return (
            <div
              key={child.id}
              className="rounded-3xl bg-white border border-zinc-200/80 hover:border-brand-orange shadow-2xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
            >
              {/* Card Header */}
              <div className="p-6 flex flex-col gap-5">
                <div className="flex items-start gap-4">
                  <div className="size-16 rounded-2xl overflow-hidden border-2 border-brand-orange/70 shrink-0 bg-zinc-100">
                    <img
                      src={child.profilePhotoUrl}
                      alt={child.fullName}
                      className="size-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200/60">
                        {child.educationStage}
                      </span>
                      <span className="text-[11px] font-semibold text-zinc-400">
                        {child.studentId}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-zinc-900 truncate mt-0.5">
                      {child.fullName}
                    </h3>
                    <p className="text-xs text-zinc-500 truncate">
                      {child.grade}
                    </p>
                  </div>
                </div>

                {/* Education System & Rank */}
                <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-zinc-50 border border-zinc-100">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                      System
                    </span>
                    <span className="text-xs font-bold text-zinc-800 truncate">
                      {child.educationSystem}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                      Standing
                    </span>
                    <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="size-3.5" />
                      {child.classRank}
                    </span>
                  </div>
                </div>

                {/* Overall Average Progress Bar */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-600">
                      Overall Academic Average
                    </span>
                    <span className="font-extrabold text-zinc-900">
                      {child.overallAverage}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-zinc-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        child.overallAverage >= 90
                          ? "bg-emerald-500"
                          : child.overallAverage >= 80
                          ? "bg-brand-orange"
                          : "bg-rose-500"
                      }`}
                      style={{ width: `${child.overallAverage}%` }}
                    />
                  </div>
                </div>

                {/* Quick Metrics */}
                <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-500 pt-1">
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="size-3.5 text-brand-orange" />
                    {child.subjectCount} Subjects
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="size-3.5 text-brand-orange" />
                    {upcomingCount} Upcoming Exams
                  </span>
                  <span className="flex items-center gap-1.5">
                    <GraduationCap className="size-3.5 text-emerald-600" />
                    {child.attendanceRate}% Attend.
                  </span>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="px-6 py-4 bg-zinc-50/80 border-t border-zinc-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Link
                    href="/parent/performance"
                    onClick={() => setSelectedChildId(child.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-zinc-200 hover:border-brand-orange text-zinc-700 text-[11px] font-bold transition-colors"
                  >
                    <BarChart3 className="size-3.5 text-brand-orange" />
                    <span>Performance</span>
                  </Link>
                  <Link
                    href="/parent/exams"
                    onClick={() => setSelectedChildId(child.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-zinc-200 hover:border-brand-orange text-zinc-700 text-[11px] font-bold transition-colors"
                  >
                    <FileCheck className="size-3.5 text-brand-orange" />
                    <span>Exams</span>
                  </Link>
                </div>

                <Link
                  href={`/parent/children/${child.id}`}
                  onClick={() => setSelectedChildId(child.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-brand-orange text-white text-[11px] font-bold transition-colors"
                >
                  <span>Details</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
