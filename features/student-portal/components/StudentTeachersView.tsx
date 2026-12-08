"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  Users,
  Search,
  User,
  Mic,
  Video,
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Mail,
  Phone,
  X,
  BookOpen,
} from "lucide-react"
import { useStudentTeachers } from "../hooks/useStudentPortal"
import { StudentHomeTeacher } from "../types/studentApi.types"

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
]

export function StudentTeachersView() {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = React.useState("")
  const [debouncedSearch, setDebouncedSearch] = React.useState("")
  const [page, setPage] = React.useState(1)
  const pageSize = 9
  const [selectedTeacher, setSelectedTeacher] =
    React.useState<StudentHomeTeacher | null>(null)

  React.useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchTerm)
      setPage(1)
    }, 300)
    return () => clearTimeout(t)
  }, [searchTerm])

  const { data, isLoading, isError, refetch, isFetching } = useStudentTeachers({
    page,
    pageSize,
    search: debouncedSearch || undefined,
  })

  const rawTeachers = data?.items || []
  const totalCount = data?.totalCount ?? rawTeachers.length
  const totalPages = data?.totalPages ?? Math.max(1, Math.ceil(totalCount / pageSize))

  const teachers = React.useMemo(() => {
    if (!searchTerm.trim()) return rawTeachers
    const q = searchTerm.toLowerCase()
    return rawTeachers.filter(
      (t) =>
        t.fullName?.toLowerCase().includes(q) ||
        t.qualifications?.toLowerCase().includes(q) ||
        t.specializations?.some((s) => s.subjectName?.toLowerCase().includes(q))
    )
  }, [rawTeachers, searchTerm])

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
              <Users className="size-5" />
            </span>
            <h1 className="text-xl font-extrabold text-zinc-900 tracking-tight">
              My Teachers
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200/60">
              {totalCount} Instructors
            </span>
          </div>
          <p className="text-xs text-zinc-500">
            Explore faculty specializations, check weekly schedules, and request private session quotes
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative min-w-[240px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search teacher or subject..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-800 placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-brand-orange/40"
            />
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="p-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white transition-all shadow-2xs cursor-pointer"
            title="Refresh teachers"
          >
            <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="p-16 rounded-3xl bg-white border border-zinc-200/80 flex flex-col items-center justify-center gap-3">
          <Loader2 className="size-8 animate-spin text-brand-orange" />
          <p className="text-xs font-semibold text-zinc-500">Loading teachers...</p>
        </div>
      )}

      {/* Error */}
      {isError && !isLoading && (
        <div className="p-10 text-center bg-white rounded-3xl border border-rose-200 shadow-2xs flex flex-col items-center gap-3">
          <AlertCircle className="size-10 text-rose-500" />
          <h3 className="text-base font-bold text-zinc-900">
            Failed to load teachers
          </h3>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-5 py-2.5 rounded-xl bg-brand-orange text-white font-bold text-xs cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Teachers Grid */}
      {!isLoading && !isError && teachers.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teachers.map((teacher) => (
            <div
              key={teacher.id}
              className="p-6 rounded-3xl bg-white border border-zinc-200/80 hover:border-brand-orange shadow-2xs hover:shadow-lg transition-all flex flex-col justify-between gap-5"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="size-14 rounded-2xl bg-amber-50 border border-amber-200 text-brand-orange flex items-center justify-center overflow-hidden shrink-0">
                      {teacher.profilePhotoUrl ? (
                        <img
                          src={teacher.profilePhotoUrl}
                          alt={teacher.fullName}
                          className="size-full object-cover"
                        />
                      ) : (
                        <User className="size-7" />
                      )}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <h2 className="text-base font-extrabold text-zinc-900 truncate">
                        {teacher.fullName}
                      </h2>
                      <span className="text-xs text-zinc-500 truncate">
                        {teacher.qualifications || teacher.educationStage || "Instructor"}
                      </span>
                      <span className="text-[11px] font-semibold text-brand-orange">
                        {teacher.yearsOfExperience} Years Experience
                      </span>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      teacher.isAvailable
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    {teacher.isAvailable ? "Available" : "Offline"}
                  </span>
                </div>

                {/* Specializations */}
                {teacher.specializations?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {teacher.specializations.slice(0, 3).map((sp, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200/60 text-[11px] font-semibold"
                      >
                        {sp.subjectName}
                      </span>
                    ))}
                  </div>
                )}

                {teacher.bio && (
                  <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                    {teacher.bio}
                  </p>
                )}

                {/* Points & Sessions Strip */}
                <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-zinc-50 border border-zinc-100 text-center text-xs">
                  <div>
                    <span className="text-[10px] text-zinc-400 block">Audio</span>
                    <span className="font-bold text-zinc-900 flex items-center justify-center gap-1">
                      <Mic className="size-3 text-brand-orange" />
                      {teacher.audioPointsPerMinute ?? 0} pts/m
                    </span>
                  </div>
                  <div className="border-x border-zinc-200/70">
                    <span className="text-[10px] text-zinc-400 block">Video</span>
                    <span className="font-bold text-zinc-900 flex items-center justify-center gap-1">
                      <Video className="size-3 text-brand-orange" />
                      {teacher.videoPointsPerMinute ?? 0} pts/m
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400 block">Slots</span>
                    <span className="font-bold text-zinc-900 flex items-center justify-center gap-1">
                      <Clock className="size-3 text-brand-orange" />
                      {teacher.availabilitySlots?.length ?? 0} days
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setSelectedTeacher(teacher)}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  Details
                </button>
                <button
                  type="button"
                  onClick={() => router.push(`/student/teachers/${teacher.id}`)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs shadow-2xs transition-all cursor-pointer"
                >
                  <Calendar className="size-3.5" />
                  <span>Book / Quote</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && teachers.length === 0 && (
        <div className="p-12 rounded-3xl bg-white border border-zinc-200/80 text-center flex flex-col items-center gap-3 shadow-2xs">
          <div className="size-16 rounded-full bg-amber-50 text-brand-orange flex items-center justify-center">
            <Users className="size-8" />
          </div>
          <h3 className="text-base font-bold text-zinc-900">No teachers found</h3>
          <p className="text-xs text-zinc-500 max-w-sm">
            {searchTerm
              ? `No instructors match "${searchTerm}".`
              : "No teachers are currently assigned to your stage."}
          </p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs">
          <p className="text-xs text-zinc-500 font-medium">
            Page <span className="font-bold text-zinc-900">{page}</span> of{" "}
            <span className="font-bold text-zinc-900">{totalPages}</span>
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-zinc-900 text-white text-xs font-bold hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="size-3.5" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-brand-orange text-white text-xs font-bold hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Teacher Detail Modal */}
      {selectedTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-zinc-200">
            <div className="p-6 bg-zinc-900 text-white flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="size-14 rounded-2xl bg-zinc-800 border border-brand-orange overflow-hidden flex items-center justify-center shrink-0">
                  {selectedTeacher.profilePhotoUrl ? (
                    <img
                      src={selectedTeacher.profilePhotoUrl}
                      alt={selectedTeacher.fullName}
                      className="size-full object-cover"
                    />
                  ) : (
                    <User className="size-7 text-brand-orange" />
                  )}
                </div>
                <div className="flex flex-col min-w-0">
                  <h3 className="text-lg font-extrabold truncate">
                    {selectedTeacher.fullName}
                  </h3>
                  <span className="text-xs text-amber-300 font-semibold truncate">
                    {selectedTeacher.qualifications || selectedTeacher.educationStage}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTeacher(null)}
                className="size-8 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex flex-col gap-5 text-xs">
              {selectedTeacher.bio && (
                <div className="flex flex-col gap-1">
                  <span className="font-bold text-zinc-900 uppercase tracking-wider text-[11px]">
                    Biography
                  </span>
                  <p className="text-zinc-600 leading-relaxed">{selectedTeacher.bio}</p>
                </div>
              )}

              {selectedTeacher.specializations?.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="font-bold text-zinc-900 uppercase tracking-wider text-[11px]">
                    Specializations
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {selectedTeacher.specializations.map((sp, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 text-amber-900 border border-amber-200/60 font-semibold"
                      >
                        <BookOpen className="size-3 text-brand-orange" />
                        {sp.subjectName} • {sp.teachingLevelName}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedTeacher.availabilitySlots?.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="font-bold text-zinc-900 uppercase tracking-wider text-[11px]">
                    Weekly Schedule
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedTeacher.availabilitySlots.map((slot) => (
                      <div
                        key={slot.id}
                        className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-200/70 flex items-center justify-between"
                      >
                        <span className="font-bold text-zinc-800">
                          {DAY_NAMES[slot.dayOfWeek] || `Day ${slot.dayOfWeek}`}
                        </span>
                        <span className="text-zinc-600">
                          {slot.startTime} - {slot.endTime}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-4 pt-2 border-t border-zinc-100 text-zinc-600">
                {selectedTeacher.email && (
                  <span className="flex items-center gap-1.5">
                    <Mail className="size-3.5 text-brand-orange" />
                    {selectedTeacher.email}
                  </span>
                )}
                {selectedTeacher.phoneNumber && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="size-3.5 text-brand-orange" />
                    {selectedTeacher.phoneNumber}
                  </span>
                )}
                <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                  <CheckCircle2 className="size-3.5" />
                  {selectedTeacher.isAvailable ? "Available for Booking" : "Unavailable"}
                </span>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-zinc-100 bg-zinc-50 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedTeacher(null)}
                className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = selectedTeacher.id
                  setSelectedTeacher(null)
                  router.push(`/student/teachers/${id}`)
                }}
                className="px-5 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs cursor-pointer"
              >
                Book / Get Quote
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
