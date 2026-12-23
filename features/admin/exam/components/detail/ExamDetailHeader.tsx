"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Pencil,
  ChevronRight,
  FileCheck2,
  Link2,
} from "lucide-react"
import { ExamItem } from "../../types/exam.types"
import { ExamLevelBadge, ExamStatusBadge } from "../common/ExamBadges"
import { useTeacherSubjects } from "@/features/admin/teacher/hooks/useTeachers"
import { cn } from "@/lib/utils"

export type DetailTabType =
  | "overview"
  | "students"
  | "analytics"
  | "history"

interface ExamDetailHeaderProps {
  exam: ExamItem
  activeTab: DetailTabType
  onTabChange: (tab: DetailTabType) => void
  onPreview: () => void
  onDuplicate: () => void
  onArchive: () => void
  onEdit: () => void
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function ExamDetailHeader({
  exam,
  activeTab,
  onTabChange,
  onEdit,
}: ExamDetailHeaderProps) {
  const { data: subjectsCatalog = [] } = useTeacherSubjects()

  const tabs: { key: DetailTabType; label: string }[] = [
    { key: "overview", label: "Overview" },
    { key: "students", label: "Students & Results" },
    { key: "analytics", label: "Analytics" },
    { key: "history", label: "Activity History" },
  ]

  const resolvedExamType = exam.examType || exam.type
  const typeDisplay =
    resolvedExamType === "Monthly"
      ? "Monthly Exam"
      : resolvedExamType === "Subject"
      ? "Subject Exam"
      : "Course Exam"

  // Resolve subject names instead of showing raw UUIDs
  const linkedTargetLabel = React.useMemo(() => {
    if (exam.courseName && exam.courseName.trim()) return exam.courseName.trim()
    if (exam.linkedTo?.subject && !UUID_RE.test(exam.linkedTo.subject)) {
      return exam.linkedTo.subject
    }
    if (exam.subjects && exam.subjects.length > 0) {
      const names = exam.subjects
        .map((s) => {
          if (!UUID_RE.test(s)) return s
          return subjectsCatalog.find((sub) => sub.id === s)?.name || null
        })
        .filter(Boolean) as string[]
      if (names.length > 0) return names.join(", ")
    }
    if (exam.subject && !UUID_RE.test(exam.subject)) return exam.subject
    return null
  }, [exam, subjectsCatalog])

  const linkedSegments = [
    linkedTargetLabel,
    exam.educationStage?.trim() || null,
    exam.term?.trim() || null,
    exam.academicYear?.trim() || null,
  ].filter(Boolean) as string[]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/academic/exams"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#243B53]/75 hover:text-[#243B53] transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Exams</span>
        </Link>
      </div>

      {/* Navy + Orange Exam Hero Banner (No raw exam ID shown) */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] text-white p-6 md:p-8 shadow-md border border-[#243B53]/20 flex flex-col gap-5">
        <div className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-[#FFB543]/22 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 size-60 rounded-full bg-[#F59E0B]/14 blur-3xl" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F59E0B]/20 text-[#FFD27D] border border-[#FFB543]/35">
                <FileCheck2 className="size-3.5 text-[#FFB543]" />
                {typeDisplay}
              </span>

              {exam.level && <ExamLevelBadge level={exam.level} />}

              {exam.status && <ExamStatusBadge status={exam.status} />}
            </div>

            <h1 className="text-xl md:text-3xl font-extrabold text-white tracking-tight">
              {exam.title}
            </h1>

            {exam.description && exam.description.trim() && (
              <p className="text-xs md:text-sm text-slate-200/85 max-w-2xl">
                {exam.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onEdit}
              className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-xs font-bold text-[#1E3348] shadow-sm transition-all flex items-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <Pencil className="size-3.5" />
              <span>Edit Exam</span>
            </button>
          </div>
        </div>

        {/* "LINKED TO" Glass Bar — only show meaningful non-UUID values */}
        {linkedSegments.length > 0 && (
          <div className="relative z-10 w-full bg-white/10 rounded-xl border border-white/15 px-4 py-3 flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#FFD27D] uppercase">
              <Link2 className="size-3.5 text-[#FFB543]" />
              LINKED TO
            </span>

            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/15 text-white border border-white/20">
              {resolvedExamType || "Subject"}
            </span>

            <div className="flex flex-wrap items-center gap-2 text-slate-200">
              {linkedSegments.map((seg, idx) => (
                <React.Fragment key={`${seg}-${idx}`}>
                  {idx > 0 && <ChevronRight className="size-3.5 text-[#FFB543]" />}
                  <span className={idx === 0 ? "font-bold text-white" : ""}>
                    {seg}
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Modern Pill Navigation Tabs (Navy + Orange) */}
      <nav className="bg-white rounded-2xl border border-zinc-200/80 p-1.5 shadow-2xs flex items-center gap-1.5 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => onTabChange(tab.key)}
            className={cn(
              "px-4 py-2.5 rounded-xl text-xs whitespace-nowrap transition-all cursor-pointer font-semibold",
              activeTab === tab.key
                ? "bg-[#243B53] text-white shadow-xs"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-[#243B53]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  )
}
