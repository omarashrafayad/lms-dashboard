"use client"

import * as React from "react"
import { Search, RotateCcw, ChevronDown, Check, Loader2, X } from "lucide-react"
import { FilterDropdown, FilterOption } from "@/components/shared/FilterDropdown"
import { SessionFilterState } from "../../types/session.types"
import { useTeachers } from "@/features/admin/teacher/hooks/useTeachers"
import { useStudents } from "@/features/admin/student/hooks/useStudents"
import { useDebounce } from "@/hooks/useDebounce"
import { cn } from "@/lib/utils"

export interface SessionFiltersProps {
  filters: SessionFilterState
  onChange: (key: keyof SessionFilterState, value: string) => void
  onReset: () => void
}

interface SearchableFilterPopoverProps {
  id: string
  label: string
  allLabel: string
  placeholder: string
  value: string
  search: string
  onSearchChange: (val: string) => void
  options: { label: string; sub?: string; value: string }[]
  isLoading?: boolean
  openDropdown: string | null
  setOpenDropdown: (id: string | null) => void
  onSelect: (val: string) => void
}

function SearchableFilterPopover({
  id,
  label,
  allLabel,
  placeholder,
  value,
  search,
  onSearchChange,
  options,
  isLoading,
  openDropdown,
  setOpenDropdown,
  onSelect,
}: SearchableFilterPopoverProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const isOpen = openDropdown === id
  const hasSelection = Boolean(value && value !== "all")

  React.useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        if (isOpen) setOpenDropdown(null)
      }
    }
    document.addEventListener("mousedown", handleOutside)
    return () => document.removeEventListener("mousedown", handleOutside)
  }, [isOpen, setOpenDropdown])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpenDropdown(isOpen ? null : id)}
        className={cn(
          "h-10 px-3.5 rounded-xl border text-xs font-medium inline-flex items-center justify-between gap-2 min-w-[140px] max-w-[200px] shadow-2xs transition-colors cursor-pointer",
          hasSelection
            ? "bg-amber-50/70 border-amber-300 text-[#243B53] font-semibold"
            : "bg-white border-zinc-200/90 text-zinc-700 hover:bg-zinc-50"
        )}
      >
        <span className="truncate">{hasSelection ? value : label}</span>
        <ChevronDown
          className={cn(
            "size-3.5 text-zinc-400 shrink-0 transition-transform",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full mt-1.5 w-64 max-w-[calc(100vw-2rem)] bg-white rounded-xl border border-zinc-200 shadow-lg z-40 overflow-hidden">
          {/* Search Input */}
          <div className="p-2 border-b border-zinc-100 bg-zinc-50/60">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-zinc-400 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={placeholder}
                autoFocus
                className="w-full h-8 pl-8 pr-7 rounded-lg border border-zinc-200 bg-white text-xs text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:border-[#F59E0B]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>
          </div>

          {/* Options */}
          <div className="max-h-56 overflow-y-auto p-1">
            <button
              type="button"
              onClick={() => {
                onSelect("all")
                setOpenDropdown(null)
              }}
              className={cn(
                "w-full px-3 py-2 rounded-lg text-left text-xs flex items-center justify-between transition-colors cursor-pointer",
                !hasSelection
                  ? "bg-[#243B53]/8 text-[#243B53] font-bold"
                  : "text-zinc-600 hover:bg-zinc-50"
              )}
            >
              <span>{allLabel}</span>
              {!hasSelection && <Check className="size-3.5 text-[#F59E0B]" />}
            </button>

            {isLoading ? (
              <div className="py-5 flex items-center justify-center gap-2 text-xs text-zinc-400">
                <Loader2 className="size-3.5 animate-spin text-[#F59E0B]" />
                <span>Searching...</span>
              </div>
            ) : options.length === 0 ? (
              <div className="py-5 text-center text-xs text-zinc-400">
                No matches found
              </div>
            ) : (
              options.map((opt) => {
                const isSelected = value === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onSelect(opt.value)
                      setOpenDropdown(null)
                    }}
                    className={cn(
                      "w-full px-3 py-2 rounded-lg text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer",
                      isSelected
                        ? "bg-amber-50 text-[#243B53] font-bold"
                        : "text-zinc-700 hover:bg-zinc-50"
                    )}
                  >
                    <div className="min-w-0">
                      <span className="block truncate">{opt.label}</span>
                      {opt.sub && (
                        <span className="block text-[10px] text-zinc-400 truncate">
                          {opt.sub}
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <Check className="size-3.5 text-[#F59E0B] shrink-0" />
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

export function SessionFilters({
  filters,
  onChange,
  onReset,
}: SessionFiltersProps) {
  const [openDropdown, setOpenDropdown] = React.useState<string | null>(null)
  const [teacherSearch, setTeacherSearch] = React.useState("")
  const [studentSearch, setStudentSearch] = React.useState("")

  const debouncedTeacherSearch = useDebounce(teacherSearch, 300)
  const debouncedStudentSearch = useDebounce(studentSearch, 300)

  const { data: teachersData, isLoading: isLoadingTeachers } = useTeachers({
    page: 1,
    pageSize: 10,
    search: debouncedTeacherSearch || undefined,
  })
  const teachers = teachersData?.items || []

  const { data: studentsData, isLoading: isLoadingStudents } = useStudents({
    page: 1,
    pageSize: 10,
    search: debouncedStudentSearch || undefined,
  })
  const students = studentsData?.items || []

  const dateOptions: FilterOption[] = [
    { label: "All Dates", value: "all" },
    { label: "Today", value: "today" },
    { label: "This Week", value: "this-week" },
    { label: "Next Week", value: "next-week" },
  ]

  const statusOptions: FilterOption[] = [
    { label: "All Statuses", value: "all" },
    { label: "In Progress", value: "In Progress" },
    { label: "Upcoming", value: "Upcoming" },
    { label: "Completed", value: "Completed" },
    { label: "Missed", value: "Missed" },
    { label: "Cancelled", value: "Cancelled" },
  ]

  const teacherOptions = React.useMemo(
    () =>
      teachers
        .filter((t) => t.fullName || t.email)
        .map((t) => ({
          label: t.fullName || t.email,
          sub: t.email,
          value: t.fullName || t.email,
        })),
    [teachers]
  )

  const studentOptions = React.useMemo(
    () =>
      students
        .filter((s) => s.fullName || s.email)
        .map((s) => ({
          label: s.fullName || s.email,
          sub: s.email,
          value: s.fullName || s.email,
        })),
    [students]
  )

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
        <div className="relative w-full sm:w-64 md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-400 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange("search", e.target.value)}
            placeholder="Search by student, teacher, or session..."
            className="w-full h-10 pl-9 pr-3 text-xs bg-white border border-zinc-200/90 rounded-xl text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors shadow-2xs"
          />
        </div>

        <FilterDropdown
          id="date"
          label="Date"
          value={filters.date}
          options={dateOptions}
          openDropdown={openDropdown}
          setOpenDropdown={setOpenDropdown}
          onSelect={(val) => onChange("date", val === "all" ? "" : val)}
          minWidth="min-w-[105px]"
          dropdownWidth="w-36"
        />

        <FilterDropdown
          id="status"
          label="Status"
          value={filters.status}
          options={statusOptions}
          openDropdown={openDropdown}
          setOpenDropdown={setOpenDropdown}
          onSelect={(val) => onChange("status", val === "all" ? "" : val)}
          minWidth="min-w-[110px]"
          dropdownWidth="w-40"
        />

        {/* Searchable Teacher Dropdown */}
        <SearchableFilterPopover
          id="teacher"
          label="Teacher"
          allLabel="All Teachers"
          placeholder="Search teachers..."
          value={filters.teacher}
          search={teacherSearch}
          onSearchChange={setTeacherSearch}
          options={teacherOptions}
          isLoading={isLoadingTeachers}
          openDropdown={openDropdown}
          setOpenDropdown={setOpenDropdown}
          onSelect={(val) => onChange("teacher", val)}
        />

        {/* Searchable Student Dropdown */}
        <SearchableFilterPopover
          id="student"
          label="Student"
          allLabel="All Students"
          placeholder="Search students..."
          value={filters.student}
          search={studentSearch}
          onSearchChange={setStudentSearch}
          options={studentOptions}
          isLoading={isLoadingStudents}
          openDropdown={openDropdown}
          setOpenDropdown={setOpenDropdown}
          onSelect={(val) => onChange("student", val)}
        />
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setTeacherSearch("")
            setStudentSearch("")
            onReset()
          }}
          className="h-10 px-3 bg-white border border-zinc-200/90 rounded-xl text-xs font-medium text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50 flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
        >
          <RotateCcw className="size-3.5" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  )
}
