"use client"

import * as React from "react"
import Link from "next/link"
import { Search, Inbox, ExternalLink } from "lucide-react"
import { ExamItem } from "../../types/exam.types"
import { useExamResults } from "../../hooks/useExams"
import { useDebounce } from "@/hooks/useDebounce"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import { cn } from "@/lib/utils"

interface ExamStudentsTabProps {
  exam: ExamItem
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

export function ExamStudentsTab({ exam }: ExamStudentsTabProps) {
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("")
  const [page, setPage] = React.useState(1)
  const pageSize = 10
  const debouncedSearch = useDebounce(search, 350)

  const { data, isLoading, isError } = useExamResults(exam.id, {
    page,
    pageSize,
    search: debouncedSearch,
    status: status || undefined,
  })

  const results = data?.items || []
  const totalCount = data?.totalCount ?? 0
  const totalPages = data?.totalPages ?? 1

  return (
    <div className="flex flex-col gap-5">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-zinc-200/80 p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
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
              placeholder="Search student results..."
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
            <option value="Passed">Passed</option>
            <option value="Failed">Failed</option>
            <option value="Not Attempted">Not Attempted</option>
          </select>
        </div>

        <span className="text-xs font-semibold text-[#243B53]">
          {totalCount} {totalCount === 1 ? "result" : "results"}
        </span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-2xs overflow-hidden">
        {isLoading ? (
          <div className="py-16">
            <LoadingSpinner title="Loading exam results..." />
          </div>
        ) : isError ? (
          <div className="py-12 text-center text-xs text-rose-600">
            Could not load exam results from server.
          </div>
        ) : results.length === 0 ? (
          <div className="py-14 px-6 flex flex-col items-center justify-center text-center gap-2">
            <div className="size-11 rounded-2xl bg-[#243B53]/10 text-[#243B53] flex items-center justify-center">
              <Inbox className="size-5" />
            </div>
            <h4 className="text-sm font-bold text-[#243B53]">
              No Student Results Found
            </h4>
            <p className="text-xs text-zinc-500">
              No student submissions were returned for this exam yet.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-zinc-50/70 border-b border-zinc-200/80 text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                    <th className="py-3.5 px-6">Student</th>
                    <th className="py-3.5 px-4">Level</th>
                    <th className="py-3.5 px-4">Score</th>
                    <th className="py-3.5 px-4">Correct / Wrong</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Attempts</th>
                    <th className="py-3.5 px-4">Time</th>
                    <th className="py-3.5 px-4">Completed</th>
                    <th className="py-3.5 px-6 text-right">Profile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {results.map((row) => {
                    const isPassed =
                      row.status?.toLowerCase() === "passed"
                    const isFailed =
                      row.status?.toLowerCase() === "failed"
                    return (
                      <tr
                        key={row.id || row.studentId}
                        className="hover:bg-zinc-50/60 transition-colors"
                      >
                        <td className="py-3.5 px-6 font-bold text-[#243B53] whitespace-nowrap">
                          {row.studentName || "Student"}
                        </td>
                        <td className="py-3.5 px-4 text-zinc-600 whitespace-nowrap">
                          {row.level || "—"}
                        </td>
                        <td className="py-3.5 px-4 font-extrabold text-[#243B53] whitespace-nowrap">
                          {row.score !== null && row.score !== undefined
                            ? `${row.score}%`
                            : "—"}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="text-emerald-700 font-bold">
                            {row.correctAnswers ?? 0}
                          </span>
                          <span className="text-zinc-300 mx-1">/</span>
                          <span className="text-rose-600 font-bold">
                            {row.wrongAnswers ?? 0}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={cn(
                              "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border",
                              isPassed
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : isFailed
                                ? "bg-rose-50 text-rose-700 border-rose-200"
                                : "bg-zinc-100 text-zinc-600 border-zinc-200"
                            )}
                          >
                            {row.status || "Pending"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-zinc-700 font-semibold">
                          {row.attempts ?? 0}
                        </td>
                        <td className="py-3.5 px-4 text-zinc-600 whitespace-nowrap">
                          {row.completionMinutes !== null &&
                          row.completionMinutes !== undefined
                            ? `${row.completionMinutes} min`
                            : "—"}
                        </td>
                        <td className="py-3.5 px-4 text-zinc-500 whitespace-nowrap">
                          {formatDate(row.completedAt)}
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          <Link
                            href={`/student/${row.studentId}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#243B53] hover:bg-[#1E3A54] text-white text-[11px] font-semibold"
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
                  Page {page} of {totalPages} ({totalCount} results)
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
