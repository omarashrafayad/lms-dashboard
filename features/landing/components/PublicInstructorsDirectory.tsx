"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ArrowLeft,
  ArrowRight,
  Search,
  GraduationCap,
  Calendar,
  RotateCcw,
  CheckCircle2,
  Clock,
  Briefcase,
  Loader2,
} from "lucide-react"
import { LandingNavbar } from "./LandingNavbar"
import { LandingFooter } from "./LandingFooter"
import { PublicPaginationBar } from "./PublicPaginationBar"
import { FilterDropdown, type FilterOption } from "@/components/shared/FilterDropdown"
import { useDebounce } from "@/hooks/useDebounce"
import { gsap, useGSAP, registerGsapPlugins, EASE } from "../motion/gsapConfig"
import {
  useLandingData,
  usePublicSubjects,
  usePublicTeachers,
} from "../hooks/useLandingData"
import type { LandingPageResponse } from "../types/landing.types"
import type {
  ApiTeacher,
  TeacherFilterState,
} from "@/features/admin/teacher/types/teacher.types"
import type { PaginatedResponse } from "@/types/pagination"

const INITIAL_FILTERS: TeacherFilterState = {
  search: "",
  subject: "",
  academicStageId: "",
  status: "",
  availability: "",
}

const AVATAR_GRADIENTS = [
  "from-[#FFF4DE] to-[#FFE2A8] text-[#B45309]",
  "from-[#EBF1F6] to-[#D9E2EC] text-[#243B53]",
  "from-[#CCFBF1] to-[#99F6E4] text-[#0F766E]",
]

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "IN"
  )
}

interface PublicInstructorsDirectoryProps {
  initialData?: LandingPageResponse | null
  initialTeachersPage?: PaginatedResponse<ApiTeacher> | null
}

export function PublicInstructorsDirectory({
  initialData,
  initialTeachersPage,
}: PublicInstructorsDirectoryProps = {}) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const gridTopRef = React.useRef<HTMLDivElement>(null)
  const [filters, setFilters] =
    React.useState<TeacherFilterState>(INITIAL_FILTERS)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(9)
  const [openDropdown, setOpenDropdown] = React.useState<string | null>(null)

  const debouncedSearch = useDebounce(filters.search, 400)

  const { data: landingData } = useLandingData(initialData)
  const config = (landingData ?? initialData)?.config ?? null

  const { data: subjectsData } = usePublicSubjects()

  const {
    data: teachersResponse,
    isLoading,
    isFetching,
    isError,
  } = usePublicTeachers(
    {
      page,
      pageSize,
      search: debouncedSearch,
      subject: filters.subject,
      status: filters.status,
      availability: filters.availability,
    },
    initialTeachersPage
  )

  const teachers = teachersResponse?.items ?? []
  const totalCount = teachersResponse?.totalCount ?? 0
  const totalPages = teachersResponse?.totalPages ?? 1

  const handleFilterChange = (updated: Partial<TeacherFilterState>) => {
    setFilters((prev) => ({ ...prev, ...updated }))
    setPage(1)
  }

  const handleReset = () => {
    setFilters(INITIAL_FILTERS)
    setPage(1)
    setOpenDropdown(null)
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
    gridTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const subjectOptions: FilterOption[] = React.useMemo(() => {
    const names = new Set<string>()
    if (Array.isArray(subjectsData)) {
      subjectsData.forEach((s) => {
        if (s.name?.trim()) names.add(s.name.trim())
      })
    }
    teachers.forEach((t) => {
      t.specializations?.forEach((sp) => {
        if (sp.subjectName?.trim()) names.add(sp.subjectName.trim())
      })
    })
    return [
      { label: "All Subjects", value: "all" },
      ...Array.from(names)
        .sort()
        .map((subjectName) => ({
          label: subjectName,
          value: subjectName,
        })),
    ]
  }, [subjectsData, teachers])

  const statusOptions: FilterOption[] = [
    { label: "All Status", value: "all" },
    { label: "Active", value: "Active" },
    { label: "Inactive", value: "Inactive" },
  ]

  const availabilityOptions: FilterOption[] = [
    { label: "All Availability", value: "all" },
    { label: "Available", value: "Available" },
    { label: "Unavailable", value: "Unavailable" },
  ]

  const hasActiveFilters = Boolean(
    filters.search.trim() ||
      filters.subject ||
      filters.status ||
      filters.availability
  )

  useGSAP(
    () => {
      if (isLoading || teachers.length === 0) return
      registerGsapPlugins()
      gsap.fromTo(
        ".dir-inst-card",
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.05,
          ease: EASE.editorial,
          clearProps: "transform",
        }
      )
    },
    {
      scope: containerRef,
      dependencies: [
        page,
        pageSize,
        debouncedSearch,
        filters.subject,
        filters.status,
        filters.availability,
        teachers.length,
        isLoading,
      ],
    }
  )

  const pageTitle =
    config?.instructorsAllPageTitle?.trim() ||
    "Meet All Innovation LMS Instructors"
  const pageSubtitle =
    config?.instructorsAllPageSubtitle?.trim() ||
    "Explore verified subject specialists across National, IGCSE, and American tracks. Filter by subject, status, or availability and click any instructor to view their full profile."

  return (
    <div
      ref={containerRef}
      className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#243B53]"
    >
      <LandingNavbar config={config} />

      <main className="flex-1 pt-24 pb-14 sm:pt-28 sm:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-6 sm:gap-8">
          {/* Top Breadcrumb & Header */}
          <div className="flex flex-col gap-4 sm:gap-5">
            <Link
              href="/#instructors"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#243B53]/12 hover:border-[#FFB543] text-xs font-bold text-[#243B53] self-start transition-colors"
            >
              <ArrowLeft className="size-4" />
              <span>Back to Home</span>
            </Link>

            <div className="p-5 sm:p-8 lg:p-10 rounded-3xl sm:rounded-[2rem] bg-gradient-to-br from-[#FFF6E5] via-white to-[#EBF1F6] border border-[#FFB543]/40 shadow-sm flex flex-col gap-3.5 sm:gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#243B53] text-white text-xs font-bold">
                  <GraduationCap className="size-3.5 text-[#FFB543]" />
                  <span>
                    All Verified Faculty ({totalCount.toLocaleString()})
                  </span>
                </span>
                {isFetching && !isLoading && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D97706]">
                    <Loader2 className="size-3.5 animate-spin" />
                    Updating results...
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#243B53] tracking-tight">
                {pageTitle}
              </h1>
              <p className="text-xs sm:text-sm text-[#486581] leading-relaxed max-w-3xl">
                {pageSubtitle}
              </p>
            </div>
          </div>

          {/* Admin-Matching Search & Filter Bar */}
          <div
            ref={gridTopRef}
            className="scroll-mt-24 p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white border border-[#243B53]/12 shadow-2xs flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
              {/* Search Teachers */}
              <div className="relative w-full sm:w-64 md:w-72">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#627D98] pointer-events-none" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) =>
                    handleFilterChange({ search: e.target.value })
                  }
                  placeholder="Search instructors..."
                  className="w-full h-10 pl-9 pr-3 text-xs bg-white border border-zinc-200/90 rounded-xl text-[#243B53] placeholder:text-[#829AB1] focus:outline-none focus:border-[#FFB543] focus:ring-1 focus:ring-[#FFB543] transition-colors shadow-2xs"
                />
              </div>

              {/* Subject Dropdown */}
              <FilterDropdown
                id="subject"
                label="Subject"
                value={filters.subject}
                options={subjectOptions}
                openDropdown={openDropdown}
                setOpenDropdown={setOpenDropdown}
                onSelect={(val) =>
                  handleFilterChange({ subject: val === "all" ? "" : val })
                }
                minWidth="min-w-[130px]"
                dropdownWidth="w-52"
              />

              {/* Status Dropdown */}
              <FilterDropdown
                id="status"
                label="Status"
                value={filters.status}
                options={statusOptions}
                openDropdown={openDropdown}
                setOpenDropdown={setOpenDropdown}
                onSelect={(val) =>
                  handleFilterChange({ status: val === "all" ? "" : val })
                }
                minWidth="min-w-[115px]"
                dropdownWidth="w-40"
              />

              {/* Availability Dropdown */}
              <FilterDropdown
                id="availability"
                label="Availability"
                value={filters.availability}
                options={availabilityOptions}
                openDropdown={openDropdown}
                setOpenDropdown={setOpenDropdown}
                onSelect={(val) =>
                  handleFilterChange({
                    availability: val === "all" ? "" : val,
                  })
                }
                minWidth="min-w-[135px]"
                dropdownWidth="w-44"
              />
            </div>

            {/* Reset Button */}
            <button
              type="button"
              onClick={handleReset}
              disabled={!hasActiveFilters}
              className="h-10 px-3.5 bg-white border border-zinc-200/90 rounded-xl text-xs font-bold text-[#486581] hover:text-[#243B53] hover:bg-[#FFF9EE] hover:border-[#FFB543] flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <RotateCcw className="size-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {/* Instructors Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
              {Array.from({ length: pageSize > 9 ? 9 : pageSize }).map((_, i) => (
                <div
                  key={i}
                  className="h-80 rounded-[2rem] bg-white border border-[#243B53]/10"
                />
              ))}
            </div>
          ) : isError ? (
            <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3">
              <p className="text-sm font-extrabold text-[#243B53]">
                Unable to load instructors right now
              </p>
              <p className="text-xs text-[#627D98]">
                Please try resetting filters or refreshing the page.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 rounded-xl bg-[#243B53] text-white text-xs font-bold cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : teachers.length > 0 ? (
            <>
              <div
                className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-opacity duration-200 ${
                  isFetching ? "opacity-75" : "opacity-100"
                }`}
              >
                {teachers.map((teacher, idx) => {
                  const uniqueSubjects = Array.from(
                    new Set(
                      (teacher.specializations ?? [])
                        .map((s) => s.subjectName?.trim())
                        .filter(Boolean) as string[]
                    )
                  )
                  const uniqueStages = Array.from(
                    new Set(
                      (teacher.specializations ?? [])
                        .map((s) => s.academicStageName?.trim())
                        .filter(Boolean) as string[]
                    )
                  )
                  const uniqueLevels = Array.from(
                    new Set(
                      (teacher.specializations ?? [])
                        .map((s) => s.teachingLevelName?.trim())
                        .filter(Boolean) as string[]
                    )
                  )

                  const primarySubject =
                    uniqueSubjects[0] || teacher.educationStage || "Instructor"
                  const availabilityLabel =
                    teacher.isAvailable === false
                      ? "Unavailable"
                      : !teacher.isActive
                      ? "Inactive"
                      : "Available"
                  const slotsCount = teacher.availabilitySlots?.length ?? 0
                  const avatarGradient =
                    AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length]

                  return (
                    <Link
                      key={teacher.id}
                      href={`/instructors/${teacher.id}`}
                      className="dir-inst-card group rounded-[2rem] bg-white border border-[#243B53]/12 hover:border-[#FFB543] shadow-2xs hover:shadow-xl hover:shadow-[#243B53]/[0.08] transition-all overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        {/* Header Banner / Photo */}
                        <div
                          className={`relative h-44 bg-gradient-to-br ${avatarGradient} overflow-hidden flex items-center justify-center`}
                        >
                          {teacher.profilePhotoUrl ? (
                            <Image
                              src={teacher.profilePhotoUrl}
                              alt={teacher.fullName}
                              fill
                              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                              className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="size-20 rounded-3xl bg-white/90 border border-white shadow-md flex items-center justify-center text-2xl font-black tracking-tight text-[#243B53] group-hover:scale-105 transition-transform">
                              {getInitials(teacher.fullName || "Instructor")}
                            </div>
                          )}

                          {/* Primary Subject Pill */}
                          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[10px] font-extrabold text-[#B45309] shadow-xs max-w-[55%] truncate">
                            {primarySubject}
                          </span>

                          {/* Availability Pill */}
                          <span
                            className={`absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold shadow-xs ${
                              availabilityLabel === "Available"
                                ? "bg-[#0D9488] text-white"
                                : "bg-[#243B53]/85 text-[#D9E2EC]"
                            }`}
                          >
                            <CheckCircle2 className="size-3" />
                            {availabilityLabel}
                          </span>
                        </div>

                        {/* Card Body */}
                        <div className="p-6 flex flex-col gap-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <h2 className="text-lg font-extrabold text-[#243B53] group-hover:text-[#D97706] transition-colors truncate">
                              {teacher.fullName}
                            </h2>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                teacher.isActive
                                  ? "bg-[#CCFBF1]/80 text-[#0F766E]"
                                  : "bg-zinc-100 text-zinc-500"
                              }`}
                            >
                              {teacher.isActive ? "Active" : "Inactive"}
                            </span>
                          </div>

                          {teacher.qualifications && (
                            <p className="text-xs font-semibold text-[#627D98] truncate">
                              {teacher.qualifications}
                            </p>
                          )}

                          <p className="text-xs text-[#486581] leading-relaxed line-clamp-2 min-h-[2.25rem]">
                            {teacher.bio?.trim() ||
                              (uniqueSubjects.length > 0
                                ? `Specializing in ${uniqueSubjects.join(", ")}${
                                    uniqueStages.length > 0
                                      ? ` across ${uniqueStages.join(", ")}`
                                      : ""
                                  }.`
                                : "Verified Innovation LMS instructor available for structured courses and live classes.")}
                          </p>

                          {/* Stage & Teaching Level Tags */}
                          {(uniqueStages.length > 0 ||
                            uniqueLevels.length > 0) && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {uniqueStages.slice(0, 2).map((st) => (
                                <span
                                  key={st}
                                  className="px-2.5 py-0.5 rounded-lg bg-[#FFF4DE] text-[#B45309] text-[10px] font-bold"
                                >
                                  {st}
                                </span>
                              ))}
                              {uniqueLevels.slice(0, 2).map((lvl) => (
                                <span
                                  key={lvl}
                                  className="px-2.5 py-0.5 rounded-lg bg-[#F0F4F8] text-[#334E68] text-[10px] font-bold"
                                >
                                  {lvl}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className="px-6 py-4 bg-[#FAFBFD] border-t border-[#243B53]/10 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-3 text-[11px] font-bold text-[#486581]">
                          {typeof teacher.yearsOfExperience === "number" &&
                          teacher.yearsOfExperience > 0 ? (
                            <span className="flex items-center gap-1">
                              <Briefcase className="size-3.5 text-[#0D9488]" />
                              {teacher.yearsOfExperience} yrs
                            </span>
                          ) : (
                            <span className="flex items-center gap-1">
                              <Clock className="size-3.5 text-[#0D9488]" />
                              {teacher.specializations?.length || 0} specs
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Calendar className="size-3.5 text-[#F59E0B]" />
                            {slotsCount} {slotsCount === 1 ? "slot" : "slots"}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 font-extrabold text-[#D97706]">
                          <span>Profile</span>
                          <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </Link>
                  )
                })}
              </div>

              {/* Server Pagination Bar */}
              <PublicPaginationBar
                currentPage={page}
                totalPages={totalPages}
                totalItems={totalCount}
                pageSize={pageSize}
                pageSizeOptions={[9, 18, 27]}
                itemLabel="instructors"
                isFetching={isFetching}
                onPageChange={handlePageChange}
                onPageSizeChange={(newSize) => {
                  setPageSize(newSize)
                  setPage(1)
                }}
              />
            </>
          ) : (
            <div className="p-12 rounded-3xl bg-white border border-dashed border-[#243B53]/20 text-center flex flex-col items-center gap-3">
              <p className="text-sm font-bold text-[#243B53]">
                No instructors matched your filter criteria.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 rounded-xl bg-[#FFF4DE] text-[#B45309] border border-[#FFB543]/50 text-xs font-bold cursor-pointer hover:bg-[#FFE9BE] transition-colors"
                >
                  Reset Filters
                </button>
              )}
            </div>
          )}
        </div>
      </main>

      <LandingFooter config={config} />
    </div>
  )
}
