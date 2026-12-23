"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ArrowLeft,
  Pencil,
  Mail,
  Phone,
  Calendar,
  Briefcase,
  BookOpen,
  Video,
  Star,
  Clock,
  DollarSign,
  FileText,
  ExternalLink,
  Sparkles,
  User,
  GraduationCap,
  ShieldCheck,
  MessageSquare,
  Inbox,
  CheckCircle2,
  CreditCard,
} from "lucide-react"
import { useTeacher, useMyTeacherProfile } from "../hooks/useTeachers"
import { TeacherFinanceTab } from "../components/profile/TeacherFinanceTab"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import GlobalError from "@/components/shared/globalerror"
import { PermissionGate } from "@/components/shared/PermissionGate"
import { cn } from "@/lib/utils"

interface TeacherDetailPageProps {
  teacherId?: string
  isMe?: boolean
}

type TeacherDetailTabKey = "overview" | "sessions" | "reviews" | "finance"

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
]

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "—"
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return "—"
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

function formatDateTime(dateStr?: string | null): { date: string; time: string } {
  if (!dateStr) return { date: "—", time: "—" }
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return { date: "—", time: "—" }
  return {
    date: d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    }),
    time: d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  }
}

function formatSlotTime(t?: string | null): string {
  if (!t) return "—"
  const parts = t.split(":")
  if (parts.length < 2) return t
  const h = Number(parts[0])
  const m = parts[1]
  if (isNaN(h)) return t
  const suffix = h >= 12 ? "PM" : "AM"
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${m} ${suffix}`
}

function getInitials(name?: string | null): string {
  const parts = (name || "TC").trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "TC"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

function resolveDocumentUrl(path?: string | null): string | null {
  if (!path || !path.trim()) return null
  if (/^https?:\/\//i.test(path)) return path
  const baseUrl =
    process.env.NEXT_PUBLIC_API_URL || "https://lmssiteapi.runasp.net/api/v1"
  const normalizedBase = baseUrl.replace(/\/+$/, "")
  return `${normalizedBase}/landing/media?path=${encodeURIComponent(path)}`
}

function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
}: {
  icon?: React.ComponentType<{ className?: string }>
  title: string
  description: string
}) {
  return (
    <div className="py-12 px-6 flex flex-col items-center justify-center text-center gap-2.5 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50">
      <div className="size-11 rounded-2xl bg-[#243B53]/8 text-[#243B53] flex items-center justify-center">
        <Icon className="size-5" />
      </div>
      <h4 className="text-sm font-bold text-[#243B53]">{title}</h4>
      <p className="text-xs text-zinc-500 max-w-md">{description}</p>
    </div>
  )
}

export default function TeacherDetailPage({
  teacherId = "",
  isMe = false,
}: TeacherDetailPageProps) {
  const [activeTab, setActiveTab] =
    React.useState<TeacherDetailTabKey>("overview")
  const [photoFailed, setPhotoFailed] = React.useState(false)

  const {
    data: myTeacherData,
    isLoading: isMyLoading,
    isError: isMyError,
  } = useMyTeacherProfile({ enabled: isMe })

  const {
    data: otherTeacherData,
    isLoading: isOtherLoading,
    isError: isOtherError,
  } = useTeacher(teacherId, { enabled: !isMe && !!teacherId })

  const teacher = isMe ? myTeacherData : otherTeacherData
  const isLoading = isMe ? isMyLoading : isOtherLoading
  const isError = isMe ? isMyError : isOtherError

  React.useEffect(() => {
    setPhotoFailed(false)
  }, [teacher?.profilePhotoUrl, teacher?.profileImage])

  if (isLoading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <LoadingSpinner title="Loading teacher profile" />
      </div>
    )
  }

  if (isError || !teacher) {
    return (
      <div className="flex-1 p-8">
        <GlobalError />
      </div>
    )
  }

  const fullName = teacher.fullName || "Unnamed Teacher"
  const initials = getInitials(fullName)
  const resolvedId = teacher.id || teacherId
  const photoUrl = !photoFailed
    ? teacher.profilePhotoUrl || teacher.profileImage || null
    : null

  const specializations = teacher.specializations || []
  const uniqueSubjects = Array.from(
    new Set(
      specializations.map((s) => s.subjectName).filter(Boolean) as string[]
    )
  )
  const uniqueStages = Array.from(
    new Set(
      specializations
        .map((s) => s.academicStageName)
        .filter(Boolean) as string[]
    )
  )

  const availabilitySlots = teacher.availabilitySlots || []
  const upcomingSessions = teacher.sessions?.upcoming || []
  const previousSessions = teacher.sessions?.previous || []
  const upcomingCount =
    teacher.upcomingSessionsCount ??
    teacher.sessions?.upcomingCount ??
    upcomingSessions.length
  const completedCount =
    teacher.completedSessionsCount ??
    teacher.sessions?.completedCount ??
    teacher.sessions?.previousCount ??
    previousSessions.length

  const totalSessionsCount = upcomingCount + (teacher.sessions?.previousCount ?? previousSessions.length)

  const averageRating = teacher.reviews?.averageRating ?? teacher.rating ?? null
  const totalReviews =
    teacher.reviews?.totalReviews ?? teacher.reviews?.items?.length ?? 0
  const reviewItems = teacher.reviews?.items || []

  const degreeDocUrl = resolveDocumentUrl(teacher.universityDegreeCertificateUrl)
  const nationalIdDocUrl = resolveDocumentUrl(teacher.nationalIdDocumentUrl)

  const tabs: {
    key: TeacherDetailTabKey
    label: string
    count?: number
    icon: React.ComponentType<{ className?: string }>
  }[] = [
    { key: "overview", label: "Overview", icon: Sparkles },
    { key: "sessions", label: "Sessions", count: totalSessionsCount, icon: Video },
    { key: "reviews", label: "Reviews", count: totalReviews, icon: Star },
    { key: "finance", label: "Finance & Dues", icon: CreditCard },
  ]

  return (
    <main className="flex-1 p-5 md:p-8 flex flex-col gap-6 max-w-[1400px] w-full mx-auto pb-16">
      {/* Back Link */}
      {!isMe && (
        <div className="flex items-center justify-between">
          <Link
            href="/teacher/teacher_list"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#243B53]/75 hover:text-[#243B53] transition-colors"
          >
            <ArrowLeft className="size-4" />
            <span>Back to All Teachers</span>
          </Link>
        </div>
      )}

      {/* Hero Profile Banner — Navy (#243B53) + Brand Orange (#FFB543/#F59E0B) + Teal (#0D9488) */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] text-white p-6 md:p-8 shadow-md border border-[#243B53]/20">
        {/* Decorative Glows */}
        <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-[#F59E0B]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-[#0D9488]/20 blur-3xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            {/* Avatar / Photo */}
            <div className="relative shrink-0">
              {photoUrl ? (
                <Image
                  src={photoUrl}
                  alt={fullName}
                  width={96}
                  height={96}
                  onError={() => setPhotoFailed(true)}
                  className="size-20 md:size-24 rounded-2xl object-cover ring-4 ring-[#F59E0B]/40 shadow-lg bg-white"
                />
              ) : (
                <div className="size-20 md:size-24 rounded-2xl bg-gradient-to-br from-[#FFB543] to-[#F59E0B] text-[#162738] font-extrabold text-2xl flex items-center justify-center ring-4 ring-white/15 shadow-lg select-none">
                  {initials}
                </div>
              )}
              <span
                className={cn(
                  "absolute -bottom-1.5 -right-1.5 size-5 rounded-full border-2 border-[#1E3348]",
                  teacher.isActive ? "bg-emerald-400" : "bg-zinc-400"
                )}
                title={teacher.isActive ? "Active" : "Inactive"}
              />
            </div>

            {/* Name, Badges & Contact */}
            <div className="flex flex-col gap-2.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
                  {fullName}
                </h1>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border",
                    teacher.isActive
                      ? "bg-emerald-400/15 text-emerald-200 border-emerald-400/30"
                      : "bg-white/10 text-zinc-200 border-white/20"
                  )}
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      teacher.isActive ? "bg-emerald-400" : "bg-zinc-300"
                    )}
                  />
                  {teacher.isActive ? "Active" : "Inactive"}
                </span>

                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border",
                    teacher.isAvailable
                      ? "bg-[#0D9488]/25 text-teal-100 border-teal-400/35"
                      : "bg-amber-400/15 text-amber-200 border-amber-400/30"
                  )}
                >
                  {teacher.isAvailable ? "Available Now" : "Unavailable"}
                </span>

                {teacher.role && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/10 text-white/90 border border-white/15">
                    {teacher.role}
                  </span>
                )}
              </div>

              {/* Specialization Chips */}
              {(uniqueSubjects.length > 0 || uniqueStages.length > 0) && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {uniqueSubjects.map((subj) => (
                    <span
                      key={subj}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F59E0B]/20 text-[#FFD27D] border border-[#F59E0B]/30 font-medium"
                    >
                      <BookOpen className="size-3" />
                      {subj}
                    </span>
                  ))}
                  {uniqueStages.map((stage) => (
                    <span
                      key={stage}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 text-white/90 border border-white/10"
                    >
                      <GraduationCap className="size-3.5 text-[#FFB543]" />
                      {stage}
                    </span>
                  ))}
                </div>
              )}

              {/* Quick Contact Row */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-200/85 pt-0.5">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="size-3.5 text-[#FFB543]" />
                  {teacher.email || "—"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="size-3.5 text-[#FFB543]" />
                  {teacher.phoneNumber || "No phone provided"}
                </span>
                {teacher.yearsOfExperience !== null &&
                  teacher.yearsOfExperience !== undefined && (
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase className="size-3.5 text-[#FFB543]" />
                      {teacher.yearsOfExperience}{" "}
                      {teacher.yearsOfExperience === 1 ? "year" : "years"} experience
                    </span>
                  )}
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-[#FFB543]" />
                  Joined {formatDate(teacher.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="flex items-center gap-3 shrink-0">
            <PermissionGate anyPermissions={["identity.teacher.update", "identity.user.update"]}>
              <Link
                href={isMe ? "/settings" : `/teacher/${resolvedId}/edit`}
                className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-[#162738] text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                <Pencil className="size-3.5" />
                <span>Edit Teacher</span>
              </Link>
            </PermissionGate>
          </div>
        </div>
      </section>

      {/* 5 Real KPI Cards from Backend */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3 hover:border-[#243B53]/30 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">Upcoming Sessions</span>
            <div className="size-9 rounded-xl bg-[#243B53]/10 text-[#243B53] flex items-center justify-center">
              <Video className="size-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-[#243B53]">
              {upcomingCount}
            </span>
            <span className="text-[11px] text-zinc-400 block mt-1">
              Scheduled live sessions
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3 hover:border-emerald-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">Completed Sessions</span>
            <div className="size-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="size-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-[#243B53]">
              {completedCount}
            </span>
            <span className="text-[11px] text-zinc-400 block mt-1">
              Finished teaching sessions
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3 hover:border-[#F59E0B]/50 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">Average Rating</span>
            <div className="size-9 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center">
              <Star className="size-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-[#243B53]">
              {averageRating !== null && averageRating !== undefined
                ? `${Number(averageRating).toFixed(1)} / 5`
                : "—"}
            </span>
            <span className="text-[11px] text-zinc-400 block mt-1">
              {totalReviews > 0
                ? `Based on ${totalReviews} ${totalReviews === 1 ? "review" : "reviews"}`
                : "No ratings yet"}
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3 hover:border-[#0D9488]/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">Weekly Slots</span>
            <div className="size-9 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center">
              <Clock className="size-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-[#243B53]">
              {availabilitySlots.length}
            </span>
            <span className="text-[11px] text-zinc-400 block mt-1">
              Configured availability windows
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3 hover:border-[#243B53]/30 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">Hourly Rate</span>
            <div className="size-9 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center">
              <DollarSign className="size-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-[#243B53]">
              {teacher.costPerHour !== null && teacher.costPerHour !== undefined
                ? `${Number(teacher.costPerHour).toLocaleString()} EGP`
                : "—"}
            </span>
            <span className="text-[11px] text-zinc-400 block mt-1">
              {teacher.applicationPercentage !== null &&
              teacher.applicationPercentage !== undefined
                ? `Platform commission: ${teacher.applicationPercentage}%`
                : "Standard platform rate"}
            </span>
          </div>
        </div>
      </section>

      {/* Modern Pill Navigation Tabs */}
      <nav className="bg-white rounded-2xl border border-zinc-200/80 p-1.5 shadow-2xs flex items-center gap-1.5 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isSelected = activeTab === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer",
                isSelected
                  ? "bg-[#243B53] text-white shadow-xs"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-[#243B53]"
              )}
            >
              <Icon className={cn("size-3.5", isSelected ? "text-[#FFB543]" : "text-zinc-400")} />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={cn(
                    "px-1.5 py-0.5 rounded-md text-[10px] font-bold",
                    isSelected
                      ? "bg-white/15 text-[#FFD27D]"
                      : "bg-zinc-100 text-zinc-500"
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* TAB: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="flex flex-col gap-6">
          {/* Personal & Professional Info */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Personal Information */}
            <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-5">
              <div className="flex items-center gap-3 pb-3 border-b border-zinc-100">
                <div className="size-9 rounded-xl bg-[#243B53]/10 text-[#243B53] flex items-center justify-center">
                  <User className="size-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#243B53]">Personal Information</h2>
                  <p className="text-[11px] text-zinc-400">Identity, contact & account details</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Full Name</span>
                  <span className="font-semibold text-zinc-900">{fullName}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">National ID</span>
                  <span className="font-mono font-semibold text-[#243B53]">
                    {teacher.nationalId || "—"}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Email Address</span>
                  <span className="font-semibold text-zinc-900 break-all">
                    {teacher.email || "—"}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Phone Number</span>
                  <span className="font-semibold text-zinc-900">
                    {teacher.phoneNumber || "—"}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Gender</span>
                  <span className="font-semibold text-zinc-900">{teacher.gender || "—"}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Date of Birth</span>
                  <span className="font-semibold text-zinc-900">
                    {formatDate(teacher.dateOfBirth)}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Last Activity</span>
                  <span className="font-semibold text-zinc-900">
                    {formatDate(teacher.lastActivity || teacher.sessions?.lastActivity)}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Points / Min (Audio · Video)</span>
                  <span className="font-semibold text-zinc-900">
                    {teacher.audioPointsPerMinute !== null &&
                    teacher.audioPointsPerMinute !== undefined
                      ? `${teacher.audioPointsPerMinute}`
                      : "—"}{" "}
                    ·{" "}
                    {teacher.videoPointsPerMinute !== null &&
                    teacher.videoPointsPerMinute !== undefined
                      ? `${teacher.videoPointsPerMinute}`
                      : "—"}
                  </span>
                </div>
              </div>
            </div>

            {/* Professional Profile */}
            <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-5">
              <div className="flex items-center gap-3 pb-3 border-b border-zinc-100">
                <div className="size-9 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center">
                  <Briefcase className="size-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#243B53]">Professional Profile</h2>
                  <p className="text-[11px] text-zinc-400">Qualifications, bio & teaching history</p>
                </div>
              </div>

              <div className="flex flex-col gap-3.5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                    <span className="text-[11px] text-zinc-400 block mb-1">Qualifications</span>
                    <span className="font-semibold text-zinc-900 break-words">
                      {teacher.qualifications || "—"}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                    <span className="text-[11px] text-zinc-400 block mb-1">Years of Experience</span>
                    <span className="font-semibold text-zinc-900">
                      {teacher.yearsOfExperience !== null &&
                      teacher.yearsOfExperience !== undefined
                        ? `${teacher.yearsOfExperience} years`
                        : "—"}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Bio</span>
                  <p className="text-zinc-800 leading-relaxed whitespace-pre-line">
                    {teacher.bio?.trim() ? teacher.bio : "No bio provided."}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Teaching History</span>
                  <p className="text-zinc-800 leading-relaxed whitespace-pre-line">
                    {teacher.history?.trim()
                      ? teacher.history
                      : "No teaching history provided."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Specializations & Verification Documents */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Specializations */}
            <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center">
                    <BookOpen className="size-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#243B53]">Teaching Specializations</h2>
                    <p className="text-[11px] text-zinc-400">Assigned subjects and academic stages</p>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#243B53]/10 text-[#243B53]">
                  {specializations.length}
                </span>
              </div>

              {specializations.length === 0 ? (
                <EmptyState
                  icon={BookOpen}
                  title="No Specializations Assigned"
                  description="No subjects or academic stages are currently assigned to this teacher."
                />
              ) : (
                <div className="flex flex-col gap-2.5">
                  {specializations.map((spec, idx) => (
                    <div
                      key={`${spec.subjectId}-${spec.academicStageId}-${idx}`}
                      className="p-3.5 rounded-xl border border-zinc-200/80 bg-zinc-50/60 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-bold text-[#243B53]">
                        {spec.subjectName || "Unnamed Subject"}
                      </span>
                      <div className="flex items-center gap-2">
                        {spec.academicStageName && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-[#B45309] border border-amber-200">
                            {spec.academicStageName}
                          </span>
                        )}
                        {spec.teachingLevelName && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#243B53]/10 text-[#243B53]">
                            {spec.teachingLevelName}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Verification Documents */}
            <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-4">
              <div className="flex items-center gap-3 pb-3 border-b border-zinc-100">
                <div className="size-9 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center">
                  <ShieldCheck className="size-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#243B53]">Verification Documents</h2>
                  <p className="text-[11px] text-zinc-400">Submitted degree certificate & National ID</p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {/* Degree Certificate */}
                <div className="p-4 rounded-xl border border-zinc-200/80 bg-zinc-50/60 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-10 rounded-xl bg-[#243B53]/10 text-[#243B53] flex items-center justify-center shrink-0">
                      <FileText className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#243B53]">
                        University Degree Certificate
                      </div>
                      <div className="text-[11px] text-zinc-500 truncate">
                        {teacher.universityDegreeCertificateUrl || "Not uploaded"}
                      </div>
                    </div>
                  </div>
                  {degreeDocUrl ? (
                    <a
                      href={degreeDocUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#243B53] hover:bg-[#1E3348] text-white text-[11px] font-semibold shrink-0 transition-colors"
                    >
                      <span>View</span>
                      <ExternalLink className="size-3" />
                    </a>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-100 text-zinc-500 shrink-0">
                      Missing
                    </span>
                  )}
                </div>

                {/* National ID Document */}
                <div className="p-4 rounded-xl border border-zinc-200/80 bg-zinc-50/60 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-10 rounded-xl bg-[#243B53]/10 text-[#243B53] flex items-center justify-center shrink-0">
                      <FileText className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#243B53]">
                        National ID Document
                      </div>
                      <div className="text-[11px] text-zinc-500 truncate">
                        {teacher.nationalIdDocumentUrl || "Not uploaded"}
                      </div>
                    </div>
                  </div>
                  {nationalIdDocUrl ? (
                    <a
                      href={nationalIdDocUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#243B53] hover:bg-[#1E3348] text-white text-[11px] font-semibold shrink-0 transition-colors"
                    >
                      <span>View</span>
                      <ExternalLink className="size-3" />
                    </a>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-100 text-zinc-500 shrink-0">
                      Missing
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Weekly Availability Schedule */}
          <section className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-100">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center">
                  <Clock className="size-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#243B53]">Weekly Availability Schedule</h2>
                  <p className="text-[11px] text-zinc-400">
                    Recurring teaching time windows configured by the teacher
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-[#0D9488] border border-teal-200/70">
                {availabilitySlots.length} {availabilitySlots.length === 1 ? "Slot" : "Slots"}
              </span>
            </div>

            {availabilitySlots.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="No Availability Slots Set"
                description="This teacher has not added any weekly teaching availability slots yet."
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {DAY_NAMES.map((dayName, dayIdx) => {
                  const daySlots = availabilitySlots.filter(
                    (slot) => slot.dayOfWeek === dayIdx
                  )
                  const hasSlots = daySlots.length > 0
                  return (
                    <div
                      key={dayName}
                      className={cn(
                        "p-4 rounded-xl border flex flex-col gap-2.5",
                        hasSlots
                          ? "bg-white border-[#243B53]/20 shadow-2xs"
                          : "bg-zinc-50/70 border-zinc-200/70"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#243B53]">{dayName}</span>
                        <span
                          className={cn(
                            "size-2 rounded-full",
                            hasSlots ? "bg-[#0D9488]" : "bg-zinc-300"
                          )}
                        />
                      </div>
                      {!hasSlots ? (
                        <span className="text-[11px] text-zinc-400">Unavailable</span>
                      ) : (
                        <div className="flex flex-col gap-1.5">
                          {daySlots.map((slot, i) => (
                            <span
                              key={slot.id || `${dayIdx}-${i}`}
                              className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-50 text-[#B45309] border border-amber-200/80"
                            >
                              {formatSlotTime(slot.startTime)} — {formatSlotTime(slot.endTime)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB: SESSIONS */}
      {activeTab === "sessions" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Sessions */}
          <section className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div>
                <h2 className="text-sm font-bold text-[#243B53]">Upcoming Sessions</h2>
                <p className="text-[11px] text-zinc-400">Scheduled upcoming classes</p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-[#D97706]">
                {upcomingCount}
              </span>
            </div>

            {upcomingSessions.length === 0 ? (
              <EmptyState
                icon={Video}
                title="No Upcoming Sessions"
                description="There are no upcoming live sessions scheduled for this teacher."
              />
            ) : (
              <div className="flex flex-col gap-3">
                {upcomingSessions.map((s) => {
                  const dt = formatDateTime(s.scheduledStart)
                  return (
                    <Link
                      key={s.id}
                      href={`/sessions/${s.id}`}
                      className="p-4 rounded-xl border border-zinc-200/80 bg-zinc-50/60 hover:bg-amber-50/40 hover:border-[#F59E0B]/40 transition-all flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#243B53] truncate">
                          {s.title || s.courseOrSubject || "Live Session"}
                        </div>
                        <div className="text-[11px] text-zinc-500 mt-0.5">
                          {s.studentName ||
                            (s.studentCount ? `${s.studentCount} students` : "Session")}{" "}
                          · {dt.date} at {dt.time}
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-[#B45309] border border-amber-200 shrink-0">
                        {s.displayStatus || s.status || "Upcoming"}
                      </span>
                    </Link>
                  )
                })}
              </div>
            )}
          </section>

          {/* Previous Sessions */}
          <section className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div>
                <h2 className="text-sm font-bold text-[#243B53]">Previous Sessions</h2>
                <p className="text-[11px] text-zinc-400">Completed and past classes</p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#243B53]/10 text-[#243B53]">
                {teacher.sessions?.previousCount ?? previousSessions.length}
              </span>
            </div>

            {previousSessions.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="No Previous Sessions"
                description="No past sessions have been recorded for this teacher yet."
              />
            ) : (
              <div className="flex flex-col gap-3">
                {previousSessions.map((s) => {
                  const dt = formatDateTime(s.scheduledStart)
                  return (
                    <Link
                      key={s.id}
                      href={`/sessions/${s.id}`}
                      className="p-4 rounded-xl border border-zinc-200/80 bg-zinc-50/60 hover:bg-zinc-100/70 transition-all flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#243B53] truncate">
                          {s.title || s.courseOrSubject || "Live Session"}
                        </div>
                        <div className="text-[11px] text-zinc-500 mt-0.5">
                          {s.studentName ||
                            (s.studentCount ? `${s.studentCount} students` : "Session")}{" "}
                          · {dt.date} at {dt.time}
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-zinc-100 text-zinc-600 border border-zinc-200 shrink-0">
                        {s.displayStatus || s.status || "Completed"}
                      </span>
                    </Link>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB: REVIEWS */}
      {activeTab === "reviews" && (
        <section className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-100">
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center">
                <Star className="size-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#243B53]">Student Reviews & Ratings</h2>
                <p className="text-xs text-zinc-400">
                  Feedback submitted after completed sessions
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-[#B45309] border border-amber-200">
                Avg:{" "}
                {averageRating !== null && averageRating !== undefined
                  ? `${Number(averageRating).toFixed(1)} / 5`
                  : "—"}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#243B53]/10 text-[#243B53]">
                {totalReviews} {totalReviews === 1 ? "Review" : "Reviews"}
              </span>
            </div>
          </div>

          {reviewItems.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="No Reviews Yet"
              description="No student reviews or ratings have been submitted for this teacher yet."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviewItems.map((rev, idx) => {
                const scoreVal = rev.rating ?? rev.score ?? null
                return (
                  <div
                    key={rev.id || idx}
                    className="p-4 rounded-xl border border-zinc-200/80 bg-zinc-50/60 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#243B53]">
                        {rev.studentName || rev.reviewerName || "Student"}
                      </span>
                      {scoreVal !== null && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-[#B45309] border border-amber-200">
                          <Star className="size-3 fill-amber-400 text-amber-500" />
                          {Number(scoreVal).toFixed(1)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-600 leading-relaxed">
                      {rev.comment || "No comment left."}
                    </p>
                    {rev.createdAt && (
                      <span className="text-[10px] text-zinc-400">
                        {formatDate(rev.createdAt)}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB: FINANCE & DUES (Real backend dues endpoint, clean empty state if none) */}
      {activeTab === "finance" && (
        <TeacherFinanceTab teacherId={resolvedId} isMe={isMe} />
      )}
    </main>
  )
}
