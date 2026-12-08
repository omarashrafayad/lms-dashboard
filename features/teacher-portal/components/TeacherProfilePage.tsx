"use client"

import * as React from "react"
import {
  User,
  GraduationCap,
  Calendar,
  Clock,
  Mail,
  Phone,
  ShieldCheck,
  Award,
  RefreshCw,
  Loader2,
  AlertCircle,
  ExternalLink,
  Mic,
  Video,
  DollarSign,
  Briefcase,
  BookOpen,
} from "lucide-react"
import { useTeacherMe } from "../hooks/useTeacherPortal"

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
]

export function TeacherProfilePage() {
  const [activeTab, setActiveTab] = React.useState<
    "personal" | "specializations" | "sessions"
  >("personal")

  const { data: teacher, isLoading, isError, refetch, isFetching } = useTeacherMe()

  const formatDate = (iso?: string) => {
    if (!iso) return "—"
    try {
      return new Date(iso).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    } catch {
      return iso
    }
  }

  const formatDateTime = (iso?: string) => {
    if (!iso) return "—"
    try {
      return new Date(iso).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    } catch {
      return iso
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-40 rounded-3xl bg-zinc-200/70 animate-pulse" />
        <div className="p-14 rounded-3xl bg-white border border-zinc-200/80 flex flex-col items-center justify-center gap-3">
          <Loader2 className="size-8 animate-spin text-brand-orange" />
          <p className="text-xs font-semibold text-zinc-500">
            Loading instructor profile...
          </p>
        </div>
      </div>
    )
  }

  if (isError || !teacher) {
    return (
      <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3 shadow-2xs">
        <AlertCircle className="size-10 text-rose-500" />
        <h3 className="text-base font-bold text-zinc-900">
          Failed to load instructor profile
        </h3>
        <button
          type="button"
          onClick={() => refetch()}
          className="px-5 py-2.5 rounded-xl bg-brand-orange text-white font-bold text-xs cursor-pointer"
        >
          Retry
        </button>
      </div>
    )
  }

  const specializations = teacher.specializations || []
  const availabilitySlots = teacher.availabilitySlots || []
  const upcomingSessions = teacher.sessions?.upcoming || []
  const previousSessions = teacher.sessions?.previous || []

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Top Profile Hero Card */}
      <div className="relative overflow-hidden p-6 md:p-8 rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-amber-950 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute -right-12 -top-12 size-56 rounded-full bg-brand-orange/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center gap-5">
          <div className="size-20 rounded-2xl overflow-hidden bg-zinc-800 border-2 border-brand-orange shadow-md flex items-center justify-center shrink-0">
            {teacher.profilePhotoUrl ? (
              <img
                src={teacher.profilePhotoUrl}
                alt={teacher.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="size-9 text-brand-orange" />
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight">
                {teacher.fullName}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-orange text-white">
                {teacher.role || "Instructor"}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                  teacher.isAvailable
                    ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/30"
                    : "bg-zinc-700 text-zinc-300"
                }`}
              >
                {teacher.isAvailable ? "Available" : "Unavailable"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300 font-medium">
              {teacher.educationStage && <span>{teacher.educationStage}</span>}
              {teacher.educationSystem && (
                <>
                  <span>•</span>
                  <span>{teacher.educationSystem}</span>
                </>
              )}
              <span>•</span>
              <span className="text-amber-300 font-bold">
                {teacher.yearsOfExperience} Years Experience
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px] text-zinc-400 pt-0.5">
              {teacher.email && (
                <span className="flex items-center gap-1.5">
                  <Mail className="size-3.5 text-brand-orange" />
                  {teacher.email}
                </span>
              )}
              {teacher.phoneNumber && (
                <span className="flex items-center gap-1.5">
                  <Phone className="size-3.5 text-brand-orange" />
                  {teacher.phoneNumber}
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="relative z-10 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs shadow-2xs transition-all cursor-pointer w-fit"
        >
          <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Pricing & Session Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center gap-3.5">
          <div className="size-11 rounded-2xl bg-amber-50 text-brand-orange flex items-center justify-center shrink-0">
            <DollarSign className="size-5" />
          </div>
          <div>
            <span className="text-[11px] text-zinc-400 font-medium block">
              Cost Per Hour
            </span>
            <span className="text-lg font-extrabold text-zinc-900">
              {teacher.costPerHour} EGP
            </span>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center gap-3.5">
          <div className="size-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Mic className="size-5" />
          </div>
          <div>
            <span className="text-[11px] text-zinc-400 font-medium block">
              Audio Rate
            </span>
            <span className="text-lg font-extrabold text-zinc-900">
              {teacher.audioPointsPerMinute} pts/min
            </span>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center gap-3.5">
          <div className="size-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Video className="size-5" />
          </div>
          <div>
            <span className="text-[11px] text-zinc-400 font-medium block">
              Video Rate
            </span>
            <span className="text-lg font-extrabold text-zinc-900">
              {teacher.videoPointsPerMinute} pts/min
            </span>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center gap-3.5">
          <div className="size-11 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Briefcase className="size-5" />
          </div>
          <div>
            <span className="text-[11px] text-zinc-400 font-medium block">
              Platform Fee Share
            </span>
            <span className="text-lg font-extrabold text-zinc-900">
              {teacher.applicationPercentage}%
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-zinc-100 border border-zinc-200/70 max-w-fit">
        {[
          { key: "personal", label: "Personal & Credentials", icon: User },
          {
            key: "specializations",
            label: `Specializations & Schedule (${specializations.length})`,
            icon: GraduationCap,
          },
          {
            key: "sessions",
            label: `Sessions (${
              (teacher.sessions?.upcomingCount ?? upcomingSessions.length) +
              (teacher.sessions?.previousCount ?? previousSessions.length)
            })`,
            icon: Calendar,
          },
        ].map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? "bg-brand-orange text-white shadow-2xs"
                  : "bg-zinc-800/80 text-white hover:bg-zinc-900"
              }`}
            >
              <Icon className="size-3.5" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Tab Content */}
      <div className="p-6 md:p-8 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs">
        {/* TAB 1: PERSONAL & CREDENTIALS */}
        {activeTab === "personal" && (
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="text-base font-extrabold text-zinc-900">
                Personal Details & Academic Credentials
              </h2>
              <p className="text-xs text-zinc-500">
                Verified profile attributes from your instructor record
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                <span className="text-[11px] text-zinc-400 font-medium block">
                  Full Name
                </span>
                <span className="text-sm font-bold text-zinc-900">
                  {teacher.fullName || "—"}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                <span className="text-[11px] text-zinc-400 font-medium block">
                  Email Address
                </span>
                <span className="text-sm font-bold text-zinc-900 truncate block">
                  {teacher.email || "—"}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                <span className="text-[11px] text-zinc-400 font-medium block">
                  Phone Number
                </span>
                <span className="text-sm font-bold text-zinc-900">
                  {teacher.phoneNumber || "—"}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                <span className="text-[11px] text-zinc-400 font-medium block">
                  National ID
                </span>
                <span className="text-sm font-bold text-zinc-900">
                  {teacher.nationalId || "—"}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                <span className="text-[11px] text-zinc-400 font-medium block">
                  Gender & Birth Date
                </span>
                <span className="text-sm font-bold text-zinc-900 capitalize">
                  {teacher.gender || "—"} • {formatDate(teacher.dateOfBirth)}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                <span className="text-[11px] text-zinc-400 font-medium block">
                  Account Status
                </span>
                <span className="text-sm font-bold text-emerald-700 flex items-center gap-1">
                  <ShieldCheck className="size-4" />
                  {teacher.isActive ? "Active" : "Inactive"}
                </span>
              </div>
            </div>

            {/* Qualifications, Bio & History */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-1.5">
                <span className="text-[11px] font-bold uppercase text-zinc-400">
                  Qualifications
                </span>
                <p className="font-semibold text-zinc-800 leading-relaxed">
                  {teacher.qualifications || "—"}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-1.5">
                <span className="text-[11px] font-bold uppercase text-zinc-400">
                  Biography
                </span>
                <p className="text-zinc-700 leading-relaxed">
                  {teacher.bio || "—"}
                </p>
              </div>
            </div>

            {teacher.history && (
              <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-1.5 text-xs">
                <span className="text-[11px] font-bold uppercase text-zinc-400">
                  Teaching History
                </span>
                <p className="text-zinc-700 leading-relaxed">{teacher.history}</p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SPECIALIZATIONS & AVAILABILITY */}
        {activeTab === "specializations" && (
          <div className="flex flex-col gap-6">
            <div>
              <h3 className="text-sm font-extrabold text-zinc-900 mb-3">
                Subject Specializations ({specializations.length})
              </h3>
              {specializations.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {specializations.map((sp, i) => (
                    <div
                      key={`${sp.subjectId}-${i}`}
                      className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex items-center gap-3 text-xs"
                    >
                      <div className="size-10 rounded-xl bg-brand-orange text-white flex items-center justify-center shrink-0">
                        <BookOpen className="size-5" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-bold text-zinc-900 truncate">
                          {sp.subjectName}
                        </span>
                        <span className="text-[11px] text-zinc-500 truncate">
                          {sp.academicStageName} • {sp.teachingLevelName}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
                  No specializations listed.
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-zinc-100">
              <h3 className="text-sm font-extrabold text-zinc-900 mb-3">
                Weekly Availability Slots ({availabilitySlots.length})
              </h3>
              {availabilitySlots.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  {availabilitySlots.map((slot) => (
                    <div
                      key={slot.id}
                      className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-between"
                    >
                      <span className="font-bold text-zinc-900">
                        {DAY_NAMES[slot.dayOfWeek] || `Day ${slot.dayOfWeek}`}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 font-bold">
                        {slot.startTime} - {slot.endTime}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
                  No availability slots configured.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: UPCOMING & PREVIOUS SESSIONS */}
        {activeTab === "sessions" && (
          <div className="flex flex-col gap-6">
            <div>
              <h3 className="text-sm font-extrabold text-zinc-900 mb-3">
                Upcoming Sessions ({upcomingSessions.length})
              </h3>
              {upcomingSessions.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {upcomingSessions.map((s) => (
                    <div
                      key={s.id}
                      className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-zinc-900">{s.title}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-orange text-white">
                          {s.displayStatus || s.status}
                        </span>
                      </div>
                      <span className="text-zinc-500">
                        {s.courseOrSubject} • {s.studentName} ({s.studentCount})
                      </span>
                      <span className="text-zinc-500 flex items-center gap-1.5">
                        <Clock className="size-3.5 text-brand-orange" />
                        {formatDateTime(s.scheduledStart)} ({s.durationMinutes} mins)
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
                  No upcoming sessions scheduled.
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-zinc-100">
              <h3 className="text-sm font-extrabold text-zinc-900 mb-3">
                Previous Sessions ({previousSessions.length})
              </h3>
              {previousSessions.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {previousSessions.map((s) => (
                    <div
                      key={s.id}
                      className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-zinc-900">{s.title}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-200 text-zinc-700">
                          {s.displayStatus || s.status}
                        </span>
                      </div>
                      <span className="text-zinc-500">
                        {s.courseOrSubject} • {s.studentName} ({s.studentCount})
                      </span>
                      <span className="text-zinc-500 flex items-center gap-1.5">
                        <Clock className="size-3.5 text-zinc-400" />
                        {formatDateTime(s.scheduledStart)} ({s.durationMinutes} mins)
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
                  No previous sessions recorded yet.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
