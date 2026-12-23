"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Pencil,
  Mail,
  Phone,
  Calendar,
  GraduationCap,
  BookOpen,
  FileCheck2,
  Video,
  Award,
  TrendingUp,
  Users,
  CreditCard,
  Layers,
  CheckCircle2,
  Clock,
  Sparkles,
  User,
  ShieldCheck,
  Inbox,
  Hash,
} from "lucide-react"
import { useStudent, useMyStudentProfile } from "../hooks/useStudents"
import { StudentFinanceTab } from "../components/profile/StudentFinanceTab"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import GlobalError from "@/components/shared/globalerror"
import { PermissionGate } from "@/components/shared/PermissionGate"
import { cn } from "@/lib/utils"

interface StudentDetailPageProps {
  studentId?: string
  isMe?: boolean
}

type DetailTabKey =
  | "overview"
  | "courses"
  | "lessons"
  | "exams"
  | "sessions"
  | "finance"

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

function getInitials(name?: string | null): string {
  const parts = (name || "ST").trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "ST"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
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

export default function StudentDetailPage({
  studentId = "",
  isMe = false,
}: StudentDetailPageProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = React.useState<DetailTabKey>("overview")

  const {
    data: myStudentData,
    isLoading: isMyLoading,
    isError: isMyError,
  } = useMyStudentProfile({ enabled: isMe })

  const {
    data: otherStudentData,
    isLoading: isOtherLoading,
    isError: isOtherError,
  } = useStudent(studentId, { enabled: !isMe && !!studentId })

  const apiStudent = isMe ? myStudentData : otherStudentData
  const isLoading = isMe ? isMyLoading : isOtherLoading
  const isError = isMe ? isMyError : isOtherError

  if (isLoading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <LoadingSpinner title="Loading student profile" />
      </div>
    )
  }

  if (isError || !apiStudent) {
    return (
      <div className="flex-1 p-8">
        <GlobalError />
      </div>
    )
  }

  const profile = apiStudent.profile || {
    id: apiStudent.id,
    fullName: apiStudent.fullName,
    email: apiStudent.email,
    phoneNumber: apiStudent.phoneNumber,
    isActive: apiStudent.isActive,
    status: apiStudent.isActive ? "Active" : "Inactive",
    dateOfBirth: apiStudent.dateOfBirth,
    gender: apiStudent.gender,
    level: apiStudent.level,
    educationStage: apiStudent.educationStage,
    grade: apiStudent.grade,
    educationSystem: apiStudent.educationSystem,
    profilePhotoUrl: null,
    createdAt: apiStudent.createdAt,
    studentCode: apiStudent.studentCode,
  }

  const stats = apiStudent.stats || {
    overallProgress: 0,
    averageScore: null,
    completedCourses: 0,
    totalCourses: 0,
    completedLessons: 0,
    totalLessons: 0,
    upcomingSessions: 0,
  }

  const courses = apiStudent.courses || []
  const lessons = apiStudent.lessons || []
  const exams = apiStudent.exams || []
  const upcomingSessions = apiStudent.sessions?.upcoming || []
  const previousSessions = apiStudent.sessions?.previous || []
  const totalSessionsCount =
    (apiStudent.sessions?.upcomingCount ?? upcomingSessions.length) +
    (apiStudent.sessions?.previousCount ?? previousSessions.length)
  const guardians = apiStudent.guardians || []
  const subscriptions = apiStudent.subscriptions || []

  const fullName = profile.fullName || "Unnamed Student"
  const initials = getInitials(fullName)
  const resolvedId = profile.id || studentId
  const isActive = profile.isActive ?? true
  const statusLabel = profile.status || (isActive ? "Active" : "Inactive")

  const courseCompletionPct =
    stats.totalCourses > 0
      ? Math.round((stats.completedCourses / stats.totalCourses) * 100)
      : 0
  const lessonCompletionPct =
    stats.totalLessons > 0
      ? Math.round((stats.completedLessons / stats.totalLessons) * 100)
      : 0

  const tabs: { key: DetailTabKey; label: string; count?: number; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "overview", label: "Overview", icon: Sparkles },
    { key: "courses", label: "Courses", count: courses.length, icon: BookOpen },
    { key: "lessons", label: "Lessons", count: lessons.length, icon: Layers },
    { key: "exams", label: "Exams", count: exams.length, icon: FileCheck2 },
    { key: "sessions", label: "Sessions", count: totalSessionsCount, icon: Video },
    { key: "finance", label: "Finance", icon: CreditCard },
  ]

  return (
    <main className="flex-1 p-5 md:p-8 flex flex-col gap-6 max-w-[1400px] w-full mx-auto pb-16">
      {/* Back Link */}
      {!isMe && (
        <div className="flex items-center justify-between">
          <Link
            href="/student/student_list"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#243B53]/75 hover:text-[#243B53] transition-colors"
          >
            <ArrowLeft className="size-4" />
            <span>Back to All Students</span>
          </Link>
        </div>
      )}

      {/* Hero Profile Banner — Navy (#243B53) + Brand Orange (#F59E0B) + Teal (#0D9488) */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] text-white p-6 md:p-8 shadow-md border border-[#243B53]/20">
        {/* Decorative Glows */}
        <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-[#F59E0B]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-[#0D9488]/20 blur-3xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            {/* Avatar / Photo */}
            <div className="relative shrink-0">
              {profile.profilePhotoUrl ? (
                <Image
                  src={profile.profilePhotoUrl}
                  alt={fullName}
                  width={96}
                  height={96}
                  className="size-20 md:size-24 rounded-2xl object-cover ring-4 ring-[#F59E0B]/35 shadow-lg bg-white"
                />
              ) : (
                <div className="size-20 md:size-24 rounded-2xl bg-gradient-to-br from-[#FFB543] to-[#F59E0B] text-[#162738] font-extrabold text-2xl flex items-center justify-center ring-4 ring-white/15 shadow-lg select-none">
                  {initials}
                </div>
              )}
              <span
                className={cn(
                  "absolute -bottom-1.5 -right-1.5 size-5 rounded-full border-2 border-[#1E3348]",
                  isActive ? "bg-emerald-400" : "bg-zinc-400"
                )}
                title={statusLabel}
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
                    isActive
                      ? "bg-emerald-400/15 text-emerald-200 border-emerald-400/30"
                      : "bg-white/10 text-zinc-200 border-white/20"
                  )}
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      isActive ? "bg-emerald-400" : "bg-zinc-300"
                    )}
                  />
                  {statusLabel}
                </span>
                {profile.studentCode && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-semibold bg-[#F59E0B]/20 text-[#FFD27D] border border-[#F59E0B]/35">
                    <Hash className="size-3" />
                    {profile.studentCode}
                  </span>
                )}
              </div>

              {/* Academic Badges */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {profile.educationStage && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 text-white/90 border border-white/10">
                    <GraduationCap className="size-3.5 text-[#FFB543]" />
                    {profile.educationStage}
                  </span>
                )}
                {profile.grade && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 text-white/90 border border-white/10">
                    Grade: {profile.grade}
                  </span>
                )}
                {profile.educationSystem && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0D9488]/25 text-teal-100 border border-teal-400/25 capitalize">
                    {profile.educationSystem}
                  </span>
                )}
                {profile.level && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 text-white/90 border border-white/10">
                    Level: {profile.level}
                  </span>
                )}
              </div>

              {/* Quick Contact Row */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-200/85 pt-0.5">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="size-3.5 text-[#FFB543]" />
                  {profile.email || "—"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="size-3.5 text-[#FFB543]" />
                  {profile.phoneNumber || "No phone provided"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-[#FFB543]" />
                  Joined {formatDate(profile.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="flex items-center gap-3 shrink-0">
            <PermissionGate anyPermissions={["identity.student.update", "identity.user.update"]}>
              <button
                type="button"
                onClick={() => {
                  if (isMe) {
                    router.push("/settings")
                  } else {
                    router.push(`/student/${resolvedId}/edit`)
                  }
                }}
                className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-[#162738] text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                <Pencil className="size-3.5" />
                <span>Edit Student</span>
              </button>
            </PermissionGate>
          </div>
        </div>
      </section>

      {/* 5 Real KPI Cards from Backend stats */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3 hover:border-[#F59E0B]/50 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">Overall Progress</span>
            <div className="size-9 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center">
              <TrendingUp className="size-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-[#243B53]">
              {stats.overallProgress ?? 0}%
            </span>
            <div className="w-full h-1.5 rounded-full bg-zinc-100 mt-2 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FFB543] to-[#F59E0B]"
                style={{ width: `${Math.min(100, Math.max(0, stats.overallProgress ?? 0))}%` }}
              />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3 hover:border-[#243B53]/30 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">Average Score</span>
            <div className="size-9 rounded-xl bg-[#243B53]/10 text-[#243B53] flex items-center justify-center">
              <Award className="size-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-[#243B53]">
              {stats.averageScore !== null && stats.averageScore !== undefined
                ? `${stats.averageScore}%`
                : "—"}
            </span>
            <span className="text-[11px] text-zinc-400 block mt-1">
              {stats.averageScore !== null && stats.averageScore !== undefined
                ? "Across graded assessments"
                : "No exam scores yet"}
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3 hover:border-[#0D9488]/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">Courses</span>
            <div className="size-9 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center">
              <BookOpen className="size-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-[#243B53]">
              {stats.completedCourses ?? 0}
              <span className="text-sm font-semibold text-zinc-400">
                {" "}/ {stats.totalCourses ?? 0}
              </span>
            </span>
            <span className="text-[11px] text-zinc-400 block mt-1">
              Completed of enrolled courses
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3 hover:border-amber-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">Lessons</span>
            <div className="size-9 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center">
              <Layers className="size-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-[#243B53]">
              {stats.completedLessons ?? 0}
              <span className="text-sm font-semibold text-zinc-400">
                {" "}/ {stats.totalLessons ?? 0}
              </span>
            </span>
            <span className="text-[11px] text-zinc-400 block mt-1">
              Completed lessons
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3 hover:border-[#243B53]/30 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">Upcoming Sessions</span>
            <div className="size-9 rounded-xl bg-[#243B53]/10 text-[#243B53] flex items-center justify-center">
              <Video className="size-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-[#243B53]">
              {stats.upcomingSessions ?? upcomingSessions.length}
            </span>
            <span className="text-[11px] text-zinc-400 block mt-1">
              Scheduled live sessions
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
          {/* Personal & Academic Info Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Personal Information */}
            <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-5">
              <div className="flex items-center gap-3 pb-3 border-b border-zinc-100">
                <div className="size-9 rounded-xl bg-[#243B53]/10 text-[#243B53] flex items-center justify-center">
                  <User className="size-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#243B53]">Personal Information</h2>
                  <p className="text-[11px] text-zinc-400">Account identity & contact details</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Full Name</span>
                  <span className="font-semibold text-zinc-900">{fullName}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Student Code</span>
                  <span className="font-mono font-semibold text-[#243B53]">
                    {profile.studentCode || "—"}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Email Address</span>
                  <span className="font-semibold text-zinc-900 break-all">
                    {profile.email || "—"}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Phone Number</span>
                  <span className="font-semibold text-zinc-900">
                    {profile.phoneNumber || "—"}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Gender</span>
                  <span className="font-semibold text-zinc-900">{profile.gender || "—"}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Date of Birth</span>
                  <span className="font-semibold text-zinc-900">
                    {formatDate(profile.dateOfBirth)}
                  </span>
                </div>
              </div>
            </div>

            {/* Academic Information & Progress */}
            <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-5">
              <div className="flex items-center gap-3 pb-3 border-b border-zinc-100">
                <div className="size-9 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center">
                  <GraduationCap className="size-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#243B53]">Academic Profile</h2>
                  <p className="text-[11px] text-zinc-400">Curriculum track & progress summary</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Education Stage</span>
                  <span className="font-semibold text-zinc-900">
                    {profile.educationStage || "—"}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Grade</span>
                  <span className="font-semibold text-zinc-900">{profile.grade || "—"}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Education System</span>
                  <span className="font-semibold text-zinc-900 capitalize">
                    {profile.educationSystem || "—"}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Academic Level</span>
                  <span className="font-semibold text-zinc-900">{profile.level || "—"}</span>
                </div>
              </div>

              {/* Real Progress Bars */}
              <div className="flex flex-col gap-3 pt-2 border-t border-zinc-100">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-zinc-600">Course Completion</span>
                    <span className="font-bold text-[#243B53]">
                      {stats.completedCourses}/{stats.totalCourses} ({courseCompletionPct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#243B53]"
                      style={{ width: `${courseCompletionPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-zinc-600">Lesson Completion</span>
                    <span className="font-bold text-[#0D9488]">
                      {stats.completedLessons}/{stats.totalLessons} ({lessonCompletionPct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0D9488]"
                      style={{ width: `${lessonCompletionPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Guardians & Subscriptions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Guardians Card */}
            <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center">
                    <Users className="size-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#243B53]">Linked Guardians</h2>
                    <p className="text-[11px] text-zinc-400">
                      Parents / guardians connected to this student
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#243B53]/10 text-[#243B53]">
                  {guardians.length}
                </span>
              </div>

              {guardians.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No Guardians Linked"
                  description="No parent or guardian accounts are currently linked to this student."
                />
              ) : (
                <div className="flex flex-col gap-3">
                  {guardians.map((g) => (
                    <Link
                      key={g.id}
                      href={`/parent/${g.id}`}
                      className="p-4 rounded-xl border border-zinc-200/80 bg-zinc-50/60 hover:bg-amber-50/40 hover:border-[#F59E0B]/40 transition-all flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="size-10 rounded-xl bg-[#243B53] text-[#FFB543] font-bold text-xs flex items-center justify-center shrink-0">
                          {getInitials(g.fullName)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#243B53] group-hover:text-[#D97706] transition-colors truncate">
                            {g.fullName || "Guardian"}
                          </div>
                          <div className="text-[11px] text-zinc-500 truncate">
                            {g.email || "—"}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-zinc-600 shrink-0">
                        {g.phoneNumber || "—"}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Subscriptions Card */}
            <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center">
                    <ShieldCheck className="size-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#243B53]">Subscriptions</h2>
                    <p className="text-[11px] text-zinc-400">
                      Active & historical subscription plans
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-[#D97706]">
                  {subscriptions.length}
                </span>
              </div>

              {subscriptions.length === 0 ? (
                <EmptyState
                  icon={CreditCard}
                  title="No Subscriptions Found"
                  description="This student does not have any active or past subscription plans yet."
                />
              ) : (
                <div className="flex flex-col gap-3">
                  {subscriptions.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-4 rounded-xl border border-zinc-200/80 bg-zinc-50/60 flex flex-col gap-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="text-xs font-bold text-[#243B53] block">
                            {sub.planName}
                          </span>
                          <span className="text-[11px] text-zinc-500">
                            {[sub.tier, sub.billingCycle].filter(Boolean).join(" · ")}
                          </span>
                        </div>
                        <span
                          className={cn(
                            "px-2.5 py-0.5 rounded-full text-[11px] font-semibold border",
                            sub.status === "Active"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-zinc-100 text-zinc-600 border-zinc-200"
                          )}
                        >
                          {sub.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-200/60 text-[11px]">
                        <div>
                          <span className="text-zinc-400 block">Starts</span>
                          <span className="font-semibold text-zinc-800">
                            {formatDate(sub.startsAt)}
                          </span>
                        </div>
                        <div>
                          <span className="text-zinc-400 block">Expires</span>
                          <span className="font-semibold text-zinc-800">
                            {formatDate(sub.expiresAt)}
                          </span>
                        </div>
                        <div>
                          <span className="text-zinc-400 block">Amount</span>
                          <span className="font-bold text-[#243B53]">
                            {sub.amountCharged !== undefined && sub.amountCharged !== null
                              ? `${Number(sub.amountCharged).toLocaleString()} EGP`
                              : "—"}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: COURSES */}
      {activeTab === "courses" && (
        <section className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-5">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
            <div>
              <h2 className="text-sm font-bold text-[#243B53]">Enrolled Courses</h2>
              <p className="text-xs text-zinc-400">
                Course progress, lessons completed, and average scores
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#243B53]/10 text-[#243B53]">
              {courses.length} {courses.length === 1 ? "Course" : "Courses"}
            </span>
          </div>

          {courses.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No Enrolled Courses"
              description="This student is not enrolled in any courses yet."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-zinc-100 bg-zinc-50/70 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Lessons</th>
                    <th className="py-3 px-4 w-56">Progress</th>
                    <th className="py-3 px-4">Avg. Score</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {courses.map((course) => {
                    const pct = Math.min(100, Math.max(0, course.progressPercentage ?? 0))
                    const isDone = course.status === "Completed"
                    return (
                      <tr key={course.courseId} className="hover:bg-zinc-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-[#243B53]">
                          {course.courseName}
                        </td>
                        <td className="py-3.5 px-4 text-zinc-600 font-medium">
                          {course.completedLessons} / {course.totalLessons}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="flex-1 h-2 rounded-full bg-zinc-100 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#FFB543] to-[#F59E0B]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="font-bold text-[#243B53] w-9 text-right">{pct}%</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-zinc-800">
                          {course.averageScore !== null && course.averageScore !== undefined
                            ? `${course.averageScore}%`
                            : "—"}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border",
                              isDone
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-amber-50 text-[#B45309] border-amber-200"
                            )}
                          >
                            {isDone ? (
                              <CheckCircle2 className="size-3" />
                            ) : (
                              <Clock className="size-3" />
                            )}
                            {course.status || "In Progress"}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* TAB: LESSONS */}
      {activeTab === "lessons" && (
        <section className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-5">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
            <div>
              <h2 className="text-sm font-bold text-[#243B53]">Lesson Progress</h2>
              <p className="text-xs text-zinc-400">
                Individual lessons tracked across enrolled courses
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#243B53]/10 text-[#243B53]">
              {lessons.length} {lessons.length === 1 ? "Lesson" : "Lessons"}
            </span>
          </div>

          {lessons.length === 0 ? (
            <EmptyState
              icon={Layers}
              title="No Lessons Recorded"
              description="No lesson progress records were returned for this student yet."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-zinc-100 bg-zinc-50/70 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Lesson</th>
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Completed At</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {lessons.map((lesson) => {
                    const isDone = lesson.status === "Completed"
                    return (
                      <tr key={lesson.lessonId} className="hover:bg-zinc-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-[#243B53]">
                          {lesson.lessonName}
                        </td>
                        <td className="py-3.5 px-4 text-zinc-600">{lesson.courseName || "—"}</td>
                        <td className="py-3.5 px-4 text-zinc-500">
                          {formatDate(lesson.completedAt)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border",
                              isDone
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-amber-50 text-[#B45309] border-amber-200"
                            )}
                          >
                            {lesson.status || "In Progress"}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* TAB: EXAMS */}
      {activeTab === "exams" && (
        <section className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-5">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
            <div>
              <h2 className="text-sm font-bold text-[#243B53]">Exams & Assessments</h2>
              <p className="text-xs text-zinc-400">
                Completed exam submissions and scores
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#243B53]/10 text-[#243B53]">
              {exams.length} {exams.length === 1 ? "Exam" : "Exams"}
            </span>
          </div>

          {exams.length === 0 ? (
            <EmptyState
              icon={FileCheck2}
              title="No Exams Found"
              description="This student has not completed or submitted any exams yet."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-zinc-100 bg-zinc-50/70 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Exam</th>
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Score</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Completed At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {exams.map((exam) => (
                    <tr key={exam.id || exam.examId} className="hover:bg-zinc-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-[#243B53]">
                        {exam.examTitle || "Exam"}
                      </td>
                      <td className="py-3.5 px-4 text-zinc-600">{exam.courseName || "—"}</td>
                      <td className="py-3.5 px-4 font-bold text-[#243B53]">
                        {exam.score !== null && exam.score !== undefined ? `${exam.score}%` : "—"}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#243B53]/10 text-[#243B53]">
                          {exam.status || "Graded"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-zinc-500">
                        {formatDate(exam.completedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* TAB: SESSIONS */}
      {activeTab === "sessions" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Sessions */}
          <section className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div>
                <h2 className="text-sm font-bold text-[#243B53]">Upcoming Sessions</h2>
                <p className="text-[11px] text-zinc-400">Scheduled live classes</p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-[#D97706]">
                {apiStudent.sessions?.upcomingCount ?? upcomingSessions.length}
              </span>
            </div>

            {upcomingSessions.length === 0 ? (
              <EmptyState
                icon={Video}
                title="No Upcoming Sessions"
                description="No upcoming live sessions are scheduled for this student."
              />
            ) : (
              <div className="flex flex-col gap-3">
                {upcomingSessions.map((s) => {
                  const dt = formatDateTime(s.scheduledStart)
                  return (
                    <div
                      key={s.id}
                      className="p-4 rounded-xl border border-zinc-200/80 bg-zinc-50/60 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#243B53] truncate">
                          {s.title || s.courseOrSubject || "Live Session"}
                        </div>
                        <div className="text-[11px] text-zinc-500 mt-0.5">
                          {s.teacherName || "Instructor"} · {dt.date} at {dt.time}
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-[#B45309] border border-amber-200 shrink-0">
                        {s.displayStatus || s.status || "Upcoming"}
                      </span>
                    </div>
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
                <p className="text-[11px] text-zinc-400">Past live session history</p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#243B53]/10 text-[#243B53]">
                {apiStudent.sessions?.previousCount ?? previousSessions.length}
              </span>
            </div>

            {previousSessions.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="No Previous Sessions"
                description="No past live sessions have been recorded for this student yet."
              />
            ) : (
              <div className="flex flex-col gap-3">
                {previousSessions.map((s) => {
                  const dt = formatDateTime(s.scheduledStart)
                  return (
                    <div
                      key={s.id}
                      className="p-4 rounded-xl border border-zinc-200/80 bg-zinc-50/60 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#243B53] truncate">
                          {s.title || s.courseOrSubject || "Live Session"}
                        </div>
                        <div className="text-[11px] text-zinc-500 mt-0.5">
                          {s.teacherName || "Instructor"} · {dt.date} at {dt.time}
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-zinc-100 text-zinc-600 border border-zinc-200 shrink-0">
                        {s.displayStatus || s.status || "Completed"}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB: FINANCE (Real billing API, clean empty state if none) */}
      {activeTab === "finance" && (
        <StudentFinanceTab studentId={resolvedId} isMe={isMe} />
      )}
    </main>
  )
}
