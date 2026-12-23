"use client"

import * as React from "react"
import { Search, ChevronDown, Check, Loader2, X, User } from "lucide-react"
import { useStudents } from "@/features/admin/student/hooks/useStudents"
import { ApiStudent } from "@/features/admin/student/types/student.types"
import { useDebounce } from "@/hooks/useDebounce"
import { UniInput } from "@/components/shared/UniInput"
import { cn } from "@/lib/utils"

export interface StudentSearchSelectProps {
  label?: string
  required?: boolean
  selectedStudentId: string
  selectedStudentName?: string
  onSelect: (student: ApiStudent | null) => void
  error?: string
  placeholder?: string
}

function getInitials(name?: string): string {
  const parts = (name || "ST").trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "ST"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

export function StudentSearchSelect({
  label = "Select Student",
  required = false,
  selectedStudentId,
  selectedStudentName,
  onSelect,
  error,
  placeholder = "Search and choose a student (top 10 results)...",
}: StudentSearchSelectProps) {
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const debouncedSearch = useDebounce(search, 300)
  const containerRef = React.useRef<HTMLDivElement>(null)

  const { data: studentsResp, isLoading, isFetching } = useStudents({
    page: 1,
    pageSize: 10,
    search: debouncedSearch.trim() || undefined,
  })

  const students = studentsResp?.items || []
  const selectedObj = students.find((s) => s.id === selectedStudentId)
  const displayLabel = selectedObj?.fullName || selectedStudentName || ""

  React.useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleOutside)
    return () => document.removeEventListener("mousedown", handleOutside)
  }, [])

  return (
    <div ref={containerRef} className="flex flex-col gap-1.5 relative">
      <label className="text-xs font-semibold text-[#243B53]">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>

      {/* Trigger */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            setOpen((prev) => !prev)
          }
        }}
        className={cn(
          "w-full h-11 px-3.5 rounded-xl border bg-white flex items-center justify-between gap-2 text-xs transition-all cursor-pointer",
          open
            ? "border-[#F59E0B] ring-2 ring-[#F59E0B]/15"
            : error
            ? "border-rose-400"
            : "border-zinc-200 hover:border-[#243B53]/40"
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {selectedStudentId ? (
            <>
              <div className="size-7 rounded-lg bg-[#243B53] text-[#FFB543] font-bold text-[10px] flex items-center justify-center shrink-0">
                {getInitials(displayLabel)}
              </div>
              <span className="font-semibold text-[#243B53] truncate">
                {displayLabel || "Selected Student"}
              </span>
            </>
          ) : (
            <>
              <User className="size-4 text-zinc-400 shrink-0" />
              <span className="text-zinc-400 truncate">{placeholder}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {selectedStudentId && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onSelect(null)
              }}
              className="p-1 rounded-md text-zinc-400 hover:text-rose-500 hover:bg-rose-50 cursor-pointer"
              title="Clear selection"
            >
              <X className="size-3.5" />
            </button>
          )}
          <ChevronDown
            className={cn(
              "size-4 text-zinc-400 transition-transform",
              open && "rotate-180"
            )}
          />
        </div>
      </div>

      {error && <span className="text-[11px] text-rose-600 font-medium">{error}</span>}

      {/* Popover */}
      {open && (
        <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-zinc-200 rounded-2xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Search Input */}
          <div className="p-2.5 border-b border-zinc-100 bg-zinc-50/70">
            <div className="relative">
              <UniInput
                value={search}
                onValueChange={setSearch}
                placeholder="Type student name or email..."
                autoFocus
                leftIcon={<Search className="size-3.5" />}
                inputClassName="h-9 pr-8"
              />
              {(isLoading || isFetching) ? (
                <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 size-3.5 text-[#F59E0B] animate-spin" />
              ) : search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              ) : null}
            </div>
            <div className="flex items-center justify-between px-1 pt-1.5 text-[10px] text-zinc-400">
              <span>Showing up to 10 matching students</span>
              {studentsResp?.totalCount !== undefined && (
                <span>{studentsResp.totalCount} total</span>
              )}
            </div>
          </div>

          {/* Results */}
          <div className="max-h-60 overflow-y-auto p-1.5 divide-y divide-zinc-50">
            {isLoading ? (
              <div className="py-7 flex items-center justify-center gap-2 text-xs text-zinc-400">
                <Loader2 className="size-4 animate-spin text-[#F59E0B]" />
                <span>Loading students...</span>
              </div>
            ) : students.length === 0 ? (
              <div className="py-7 text-center text-xs text-zinc-400">
                {search.trim()
                  ? `No students found for "${search}"`
                  : "No students available."}
              </div>
            ) : (
              students.map((student) => {
                const isSelected = student.id === selectedStudentId
                const meta = [student.grade, student.educationStage, student.email]
                  .filter(Boolean)
                  .join(" · ")
                return (
                  <button
                    key={student.id}
                    type="button"
                    onClick={() => {
                      onSelect(student)
                      setOpen(false)
                    }}
                    className={cn(
                      "w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer",
                      isSelected
                        ? "bg-amber-50/80 text-[#243B53]"
                        : "hover:bg-zinc-50 text-zinc-800"
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="size-8 rounded-lg bg-[#243B53]/10 text-[#243B53] font-bold text-[11px] flex items-center justify-center shrink-0">
                        {getInitials(student.fullName)}
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-[#243B53] block truncate">
                          {student.fullName || "Unnamed Student"}
                        </span>
                        {meta && (
                          <span className="text-[10px] text-zinc-400 block truncate">
                            {meta}
                          </span>
                        )}
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="size-4 text-[#F59E0B] shrink-0" />
                    )}
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
