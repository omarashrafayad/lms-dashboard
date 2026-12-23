"use client"

import * as React from "react"
import { ExamItem } from "../../types/exam.types"
import { useTeacherSubjects } from "@/features/admin/teacher/hooks/useTeachers"

interface ExamOverviewTabProps {
  exam: ExamItem
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function formatDate(dateStr?: string | null): string | null {
  if (!dateStr) return null
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return null
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function ExamOverviewTab({ exam }: ExamOverviewTabProps) {
  const { data: subjectsCatalog = [] } = useTeacherSubjects()

  const resolvedType = exam.examType || exam.type
  const typeDisplay =
    resolvedType === "Monthly"
      ? "Monthly Exam"
      : resolvedType === "Subject"
      ? "Subject Exam"
      : resolvedType === "Course"
      ? "Course Exam"
      : resolvedType

  const resolvedSubjects = React.useMemo(() => {
    if (!exam.subjects || exam.subjects.length === 0) return null
    const names = exam.subjects
      .map((s) => {
        if (!UUID_RE.test(s)) return s
        return subjectsCatalog.find((sub) => sub.id === s)?.name || null
      })
      .filter(Boolean) as string[]
    return names.length > 0 ? names.join(", ") : null
  }, [exam.subjects, subjectsCatalog])

  const fields: { label: string; value: string | number }[] = []
  const pushIfPresent = (label: string, val: string | number | null | undefined) => {
    if (val === null || val === undefined) return
    if (typeof val === "string" && !val.trim()) return
    fields.push({ label, value: val })
  }

  pushIfPresent("Exam Title", exam.title)
  pushIfPresent("Description", exam.description)
  pushIfPresent("Exam Type", typeDisplay)
  pushIfPresent("Level", exam.level)
  pushIfPresent("Status", exam.status)
  pushIfPresent("Subjects", resolvedSubjects)
  pushIfPresent("Course", exam.courseName)
  pushIfPresent("Education Stage", exam.educationStage)
  pushIfPresent("Academic Year", exam.academicYear)
  pushIfPresent("Term", exam.term)
  pushIfPresent("Month", exam.month)
  if (exam.durationMinutes !== undefined && exam.durationMinutes !== null) {
    pushIfPresent("Duration", `${exam.durationMinutes} minutes`)
  }
  if (exam.attemptsAllowed !== undefined && exam.attemptsAllowed !== null) {
    pushIfPresent("Attempts Allowed", exam.attemptsAllowed)
  }
  if (exam.passingScore !== undefined && exam.passingScore !== null) {
    pushIfPresent("Passing Score", `${exam.passingScore}%`)
  }
  pushIfPresent("Availability", exam.availability)
  pushIfPresent("Available From", formatDate(exam.availableFrom))
  pushIfPresent("Available To", formatDate(exam.availableTo))
  if (exam.questionCount !== undefined && exam.questionCount !== null) {
    pushIfPresent("Questions", exam.questionCount)
  }
  if (exam.totalPoints !== undefined && exam.totalPoints !== null) {
    pushIfPresent("Total Points", exam.totalPoints)
  }
  if (exam.studentCount !== undefined && exam.studentCount !== null) {
    pushIfPresent("Students", exam.studentCount)
  }
  if (exam.passedCount !== undefined && exam.passedCount !== null) {
    pushIfPresent("Passed Students", exam.passedCount)
  }
  if (exam.passRate !== undefined && exam.passRate !== null && exam.passRate !== "") {
    pushIfPresent(
      "Pass Rate",
      typeof exam.passRate === "number" ? `${exam.passRate}%` : exam.passRate
    )
  }
  pushIfPresent("Created At", formatDate(exam.createdAt))
  pushIfPresent("Updated At", formatDate(exam.updatedAt))

  return (
    <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-2xs p-6 md:p-8 max-w-5xl">
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-zinc-100">
        <div>
          <h2 className="text-base font-bold text-[#243B53]">Exam Information</h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Active configuration and properties returned for this exam
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#243B53]/10 text-[#243B53]">
          {fields.length} Fields
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {fields.map((field) => (
          <div
            key={field.label}
            className="p-4 rounded-xl bg-zinc-50/80 border border-zinc-100 flex flex-col gap-1"
          >
            <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
              {field.label}
            </span>
            <span className="text-sm font-bold text-[#243B53] break-words">
              {field.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
