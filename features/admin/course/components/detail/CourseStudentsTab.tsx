"use client"

import * as React from "react"
import Link from "next/link"
import { Search, Users, ExternalLink, Inbox } from "lucide-react"
import { useCourseStudents } from "../../hooks/useCourses"
import { useDebounce } from "@/hooks/useDebounce"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import { cn } from "@/lib/utils"

export interface CourseStudentsTabProps {
  courseId: string
  totalEnrolled?: number
  avgCompletion?: string
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "—"
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return "—"
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function CourseStudentsTab({
  courseId,
  totalEnrolled,
  avgCompletion,
}: CourseStudentsTabProps) {
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("")
  const [page, setPage] = React.useState(1)
  const pageSize = 10
  const debouncedSearch = useDebounce(search, 350)

  const { data, isLoading, isError } = useCourseStudents(courseId, {
    page,
    pageSize,
    search: debouncedSearch,
    status: status || undefined,
  })

  const students = data?.items || []
  const totalCount = data?.totalCount ?? totalEnrolled ?? 0
  const totalPages = data?.totalPages ?? 1

  const computedAvgProgress = React.useMemo(() => {
    if (avgCompletion) return avgCompletion
    if (students.length === 0) return "0%"
    const avg = Math.round(
      students.reduce((acc, s) => acc + (s.progressPercentage ?? 0), 0) /
        students.length
    )
    return `${avg}%`
  }, [avgCompletion, students])

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-200">
      {/* Top KPI Summary + Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-2xs">
        <div className="flex items-center gap-10">
          <div className="flex flex-col">
            <span className="text-2xl font-extrabold text-[#243B53] tracking-tight">
              {totalCount}
            </span>
            <span className="text-xs text-zinc-400">Enrolled students</span>
          </div>

          <div className="flex flex-col">
            <span className="text-2xl font-extrabold text-[#D97706] tracking-tight">
              {computedAvgProgress}
            </span>
            <span className="text-xs text-zinc-400">Avg. progress</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-zinc-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search enrolled students..."
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-zinc-200 bg-zinc-50/70 text-xs focus:outline-none focus:bg-white focus:border-[#F59E0B]"
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setPage(1)
            }}
            className="h-9 px-3 rounded-xl border border-zinc-200 bg-white text-xs text-zinc-700 focus:outline-none focus:border-[#F59E0B]"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Completed">Completed</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-2xs overflow-hidden">
        {isLoading ? (
          <div className="py-16">
            <LoadingSpinner title="Loading enrolled students..." />
          </div>
        ) : isError ? (
          <div className="py-12 text-center text-xs text-rose-600">
            Could not load enrolled students from server.
          </div>
        ) : students.length === 0 ? (
          <div className="py-14 px-6 flex flex-col items-center justify-center text-center gap-2">
            <div className="size-11 rounded-2xl bg-[#243B53]/10 text-[#243B53] flex items-center justify-center">
              <Inbox className="size-5" />
            </div>
            <h4 className="text-sm font-bold text-[#243B53]">
              No Enrolled Students Found
            </h4>
            <p className="text-xs text-zinc-500">
              No students match the current filter or no one has enrolled in this course yet.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-100 bg-zinc-50/70 text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                    <th className="py-3.5 px-6">Student</th>
                    <th className="py-3.5 px-6">Email</th>
                    <th className="py-3.5 px-6 w-64">Progress</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6">Enrolled At</th>
                    <th className="py-3.5 px-6 text-right">Profile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-xs">
                  {students.map((student) => {
                    const pct = Math.min(
                      100,
                      Math.max(0, student.progressPercentage ?? 0)
                    )
                    return (
                      <tr
                        key={student.enrollmentId || student.studentId}
                        className="hover:bg-zinc-50/60 transition-colors"
                      >
                        <td className="py-3.5 px-6 font-bold text-[#243B53] whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <div className="size-8 rounded-lg bg-[#243B53]/10 text-[#243B53] flex items-center justify-center shrink-0">
                              <Users className="size-3.5" />
                            </div>
                            <span>{student.studentName || "Student"}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-6 text-zinc-500">
                          {student.email || "—"}
                        </td>
                        <td className="py-3.5 px-6 whitespace-nowrap">
                          <div className="flex items-center gap-3 w-52">
                            <div className="flex-1 h-2 bg-zinc-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-[#FFB543] to-[#F59E0B] rounded-full transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-xs font-bold text-[#243B53] min-w-9 text-right">
                              {pct}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-6">
                          <span
                            className={cn(
                              "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border",
                              student.status === "Completed"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-amber-50 text-[#B45309] border-amber-200"
                            )}
                          >
                            {student.status || "Active"}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 text-zinc-500 whitespace-nowrap">
                          {formatDate(student.enrolledAt)}
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          <Link
                            href={`/student/${student.studentId}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#243B53] hover:bg-[#1E3A54] text-white text-[11px] font-semibold transition-colors"
                          >
                            <span>View</span>
                            <ExternalLink className="size-3" />
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="px-6 py-3.5 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
                <span>
                  Page {page} of {totalPages} ({totalCount} students)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 disabled:opacity-40 cursor-pointer"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="px-3 py-1.5 rounded-lg bg-[#243B53] text-white hover:bg-[#1E3A54] disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
