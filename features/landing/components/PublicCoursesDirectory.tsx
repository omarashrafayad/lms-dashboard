"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ArrowLeft,
  ArrowRight,
  Search,
  Clock,
  BookOpen,
  Globe,
  RotateCcw,
  GraduationCap,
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
  usePublicCourses,
  usePublicTeachingLevels,
} from "../hooks/useLandingData"
import type { LandingPageResponse } from "../types/landing.types"
import type { ApiCourse } from "@/features/admin/course/types/course.types"
import type { PaginatedResponse } from "@/types/pagination"

const FALLBACK_COVERS = [
  "/landing-hero-4.jpg",
  "/landing-hero-2.jpg",
  "/landing-hero.jpg",
  "/landing-hero-3.jpg",
]

interface PublicCourseFiltersState {
  search: string
  category: string
  level: string
  status: string
}

const INITIAL_FILTERS: PublicCourseFiltersState = {
  search: "",
  category: "",
  level: "",
  status: "",
}

interface PublicCoursesDirectoryProps {
  initialData?: LandingPageResponse | null
  initialCoursesPage?: PaginatedResponse<ApiCourse> | null
}

export function PublicCoursesDirectory({
  initialData,
  initialCoursesPage,
}: PublicCoursesDirectoryProps = {}) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const gridTopRef = React.useRef<HTMLDivElement>(null)
  const [filters, setFilters] =
    React.useState<PublicCourseFiltersState>(INITIAL_FILTERS)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(9)
  const [openDropdown, setOpenDropdown] = React.useState<string | null>(null)

  const debouncedSearch = useDebounce(filters.search, 400)

  const { data: landingData } = useLandingData(initialData)
  const config = (landingData ?? initialData)?.config ?? null

  const { data: teachingLevelsData } = usePublicTeachingLevels()

  const {
    data: coursesResponse,
    isLoading,
    isFetching,
    isError,
  } = usePublicCourses(
    {
      page,
      pageSize,
      search: debouncedSearch,
      category: filters.category,
      level: filters.level,
      status: filters.status,
    },
    initialCoursesPage
  )

  const courses = coursesResponse?.items ?? []
  const totalCount = coursesResponse?.totalCount ?? 0
  const totalPages = coursesResponse?.totalPages ?? 1

  const handleFilterChange = (updated: Partial<PublicCourseFiltersState>) => {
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

  const categoryOptions: FilterOption[] = [
    { label: "All Categories", value: "all" },
    { label: "Computer Science", value: "Computer Science" },
    { label: "Mathematics", value: "Mathematics" },
    { label: "Sciences", value: "Sciences" },
    { label: "Languages", value: "Languages" },
    { label: "Business & Management", value: "Business & Management" },
    { label: "Design & Arts", value: "Design & Arts" },
    { label: "Humanities", value: "Humanities" },
  ]

  const levelOptions: FilterOption[] = React.useMemo(() => {
    const dynamicOptions = (teachingLevelsData ?? [])
      .filter((lvl) => lvl.isActive !== false && Boolean(lvl.name?.trim()))
      .map((lvl) => ({
        label: lvl.name.trim(),
        value: lvl.name.trim(),
      }))

    if (dynamicOptions.length > 0) {
      return [{ label: "All Levels", value: "all" }, ...dynamicOptions]
    }

    return [
      { label: "All Levels", value: "all" },
      { label: "Beginner", value: "Beginner" },
      { label: "Intermediate", value: "Intermediate" },
      { label: "Advanced", value: "Advanced" },
    ]
  }, [teachingLevelsData])

  const statusOptions: FilterOption[] = [
    { label: "All Statuses", value: "all" },
    { label: "Published", value: "Published" },
    { label: "Draft", value: "Draft" },
    { label: "Archived", value: "Archived" },
  ]

  const hasActiveFilters = Boolean(
    filters.search.trim() ||
      filters.category ||
      filters.level ||
      filters.status
  )

  useGSAP(
    () => {
      if (isLoading || courses.length === 0) return
      registerGsapPlugins()
      gsap.fromTo(
        ".dir-course-card",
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
        filters.category,
        filters.level,
        filters.status,
        courses.length,
        isLoading,
      ],
    }
  )

  const pageTitle =
    config?.coursesAllPageTitle?.trim() || "Explore All Curriculum Courses"
  const pageSubtitle =
    config?.coursesAllPageSubtitle?.trim() ||
    "Browse structured courses across academic tracks—filter by category, level, or status and open any course to view its full details and lessons."

  return (
    <div
      ref={containerRef}
      className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#243B53]"
    >
      <LandingNavbar config={config} />

      <main className="flex-1 pt-24 pb-14 sm:pt-28 sm:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-6 sm:gap-8">
          {/* Header */}
          <div className="flex flex-col gap-4 sm:gap-5">
            <Link
              href="/#courses"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#243B53]/12 hover:border-[#FFB543] text-xs font-bold text-[#243B53] self-start transition-colors"
            >
              <ArrowLeft className="size-4" />
              <span>Back to Home</span>
            </Link>

            <div className="p-5 sm:p-8 lg:p-10 rounded-3xl sm:rounded-[2rem] bg-gradient-to-br from-[#FFF6E5] via-white to-[#EBF1F6] border border-[#FFB543]/40 shadow-sm flex flex-col gap-3.5 sm:gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#243B53] text-white text-xs font-bold">
                  <BookOpen className="size-3.5 text-[#FFB543]" />
                  <span>
                    Full Course Catalog ({totalCount.toLocaleString()})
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
              <div className="relative w-full sm:w-64 md:w-72">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#627D98] pointer-events-none" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) =>
                    handleFilterChange({ search: e.target.value })
                  }
                  placeholder="Search courses..."
                  className="w-full h-10 pl-9 pr-3 text-xs bg-white border border-zinc-200/90 rounded-xl text-[#243B53] placeholder:text-[#829AB1] focus:outline-none focus:border-[#FFB543] focus:ring-1 focus:ring-[#FFB543] transition-colors shadow-2xs"
                />
              </div>

              <FilterDropdown
                id="category"
                label="Category"
                value={filters.category}
                options={categoryOptions}
                openDropdown={openDropdown}
                setOpenDropdown={setOpenDropdown}
                onSelect={(val) =>
                  handleFilterChange({ category: val === "all" ? "" : val })
                }
                minWidth="min-w-[130px]"
                dropdownWidth="w-52"
              />

              <FilterDropdown
                id="level"
                label="Level"
                value={filters.level}
                options={levelOptions}
                openDropdown={openDropdown}
                setOpenDropdown={setOpenDropdown}
                onSelect={(val) =>
                  handleFilterChange({ level: val === "all" ? "" : val })
                }
                minWidth="min-w-[115px]"
                dropdownWidth="w-40"
              />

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
            </div>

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

          {/* Courses Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-96 rounded-[2rem] bg-white border border-[#243B53]/10"
                />
              ))}
            </div>
          ) : isError ? (
            <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3">
              <p className="text-sm font-extrabold text-[#243B53]">
                Unable to load courses right now
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 rounded-xl bg-[#243B53] text-white text-xs font-bold cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : courses.length > 0 ? (
            <>
              <div
                className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-opacity duration-200 ${
                  isFetching ? "opacity-75" : "opacity-100"
                }`}
              >
                {courses.map((course, idx) => {
                  const title = course.name || course.title || "Untitled Course"
                  const cover =
                    course.coverImageUrl && course.coverImageUrl.trim()
                      ? course.coverImageUrl.trim()
                      : FALLBACK_COVERS[idx % FALLBACK_COVERS.length]
                  const level = course.difficultyLevel || course.level || "Beginner"
                  const instructor =
                    course.leadInstructor || course.instructor || "Instructor"
                  const language = course.instructionLanguage || "English"
                  const audience =
                    course.targetAudience?.trim() || "Open to all learners"
                  const durationHours = course.estimatedDurationHours ?? 0

                  return (
                    <Link
                      key={course.id}
                      href={`/explore/courses/${course.id}`}
                      className="dir-course-card group rounded-[2rem] bg-white border border-[#243B53]/12 hover:border-[#FFB543] shadow-2xs hover:shadow-xl hover:shadow-[#243B53]/[0.08] transition-all overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative aspect-[16/10] overflow-hidden bg-[#FFF4DE]">
                          <Image
                            src={cover}
                            alt={title}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            onError={(e) => {
                              const target = e.currentTarget
                              if (target.dataset.fallbackApplied) return
                              target.dataset.fallbackApplied = "true"
                              target.src = "/landing-hero-4.jpg"
                            }}
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#243B53]/60 via-transparent to-transparent" />
                          <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5">
                            {course.category && (
                              <span className="px-2.5 py-1 rounded-full bg-white/95 text-[10px] font-extrabold text-[#243B53]">
                                {course.category}
                              </span>
                            )}
                            <span className="px-2.5 py-1 rounded-full bg-[#FFB543] text-white text-[10px] font-extrabold">
                              {level}
                            </span>
                          </div>
                          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white text-[11px] font-bold">
                            <span className="flex items-center gap-1">
                              <Globe className="size-3.5 text-[#FFB543]" />
                              {language}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="size-3.5 text-[#FFB543]" />
                              {durationHours}h
                            </span>
                          </div>
                        </div>

                        <div className="p-6 flex flex-col gap-2.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#627D98]">
                            <span className="truncate">{audience}</span>
                            {course.status && (
                              <span className="px-2 py-0.5 rounded-full bg-[#F0F4F8] text-[#243B53] text-[10px] font-bold shrink-0">
                                {course.status}
                              </span>
                            )}
                          </div>
                          <h2 className="text-lg font-extrabold text-[#243B53] group-hover:text-[#D97706] transition-colors leading-snug">
                            {title}
                          </h2>
                          <p className="text-xs text-[#486581] leading-relaxed line-clamp-2 min-h-[2.25rem]">
                            {course.description?.trim() ||
                              "Structured curriculum course with lessons and assessments."}
                          </p>
                        </div>
                      </div>

                      <div className="px-6 py-4 bg-[#FAFBFD] border-t border-[#243B53]/10 flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#334E68] truncate">
                          <GraduationCap className="size-3.5 text-[#0D9488] shrink-0" />
                          <span className="truncate">{instructor}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#D97706] shrink-0">
                          <span>Course Details</span>
                          <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </Link>
                  )
                })}
              </div>

              <PublicPaginationBar
                currentPage={page}
                totalPages={totalPages}
                totalItems={totalCount}
                pageSize={pageSize}
                pageSizeOptions={[9, 18, 27]}
                itemLabel="courses"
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
                No courses matched your filter criteria.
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
