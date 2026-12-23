"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  Sparkles,
  Users,
  CalendarCheck,
  History,
  Video,
  Clock,
  CreditCard,
  UserCheck,
  GraduationCap,
  Briefcase,
  ExternalLink,
  CheckCircle2,
  Circle,
  BookOpen,
  Calendar,
} from "lucide-react"
import { useSessionDetail, useDeleteSession } from "../hooks/useSessions"
import { normalizeSessionDetail } from "../utils/sessionDetail.utils"
import { SessionDetailHeader } from "../components/detail/SessionDetailHeader"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import GlobalError from "@/components/shared/globalerror"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import { confirmDialog } from "@/components/shared/ConfirmDialog"
import { cn } from "@/lib/utils"

export interface SessionDetailPageProps {
  sessionId: string
}

type SessionTabKey = "overview" | "participants" | "booking" | "timeline"

function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return "—"
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return dateStr
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export default function SessionDetailPage({ sessionId }: SessionDetailPageProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = React.useState<SessionTabKey>("overview")

  const { data: rawSession, isLoading, isError } = useSessionDetail(sessionId)
  const deleteMutation = useDeleteSession()

  const handleDeleteSession = async () => {
    if (!rawSession) return
    const confirmed = await confirmDialog({
      title: "Delete Session",
      message: "Are you sure you want to delete this session? This action cannot be undone.",
      confirmText: "Delete Session",
      variant: "danger",
    })
    if (!confirmed) return

    try {
      await deleteMutation.mutateAsync(rawSession.id)
      toast.success("Session deleted successfully.")
      router.push("/sessions")
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  if (isLoading) {
    return (
      <div className="flex-1 p-8">
        <LoadingSpinner title="Loading session details..." />
      </div>
    )
  }

  if (isError || !rawSession) {
    return (
      <div className="flex-1 p-8">
        <GlobalError />
      </div>
    )
  }

  const session = normalizeSessionDetail(rawSession)
  const raw: any = rawSession
  const rawInfo = raw.sessionInformation || {}
  const rawBooking = raw.bookingInformation || raw.booking || {}
  const rawStudent = raw.student || {}
  const rawTeacher = raw.teacher || {}
  const rawTimeline: any[] = raw.activityTimeline || raw.timeline || []

  const sessionType =
    raw.sessionType || rawInfo.sessionType || (session.maxStudents > 1 ? "Group" : "Private 1:1")
  const timeSlot =
    raw.timeSlot ||
    `${session.startTime}${session.endTime ? ` - ${session.endTime}` : ""}`
  const paymentLabel =
    raw.paymentStatus || raw.payment || (raw.isPaid ? "Paid" : "Unpaid")
  const isPaid = Boolean(raw.isPaid || paymentLabel === "Paid")
  const academicStage =
    raw.academicStage ||
    raw.educationStage ||
    raw.academicYear ||
    rawStudent.academicStage ||
    rawStudent.educationStage ||
    rawStudent.academicYear ||
    "—"

  const studentHref = session.student.id ? `/student/${session.student.id}` : null
  const teacherHref = session.teacher.id ? `/teacher/${session.teacher.id}` : null

  const tabs: {
    key: SessionTabKey
    label: string
    count?: number
    icon: React.ComponentType<{ className?: string }>
  }[] = [
    { key: "overview", label: "Overview", icon: Sparkles },
    { key: "participants", label: "Student & Teacher", icon: Users },
    { key: "booking", label: "Booking & Payment", icon: CalendarCheck },
    {
      key: "timeline",
      label: "Activity Timeline",
      count: rawTimeline.length,
      icon: History,
    },
  ]

  return (
    <div className="flex flex-col min-h-full">
      <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-[1300px] w-full mx-auto pb-20 animate-in fade-in duration-200">
        {/* Hero Header */}
        <SessionDetailHeader
          session={session}
          onDeleteSession={handleDeleteSession}
          isDeleting={deleteMutation.isPending}
        />

        {/* 4 Real KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-2xs flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-500">Session Type</span>
              <div className="size-9 rounded-xl bg-[#243B53]/10 text-[#243B53] flex items-center justify-center">
                <Video className="size-4" />
              </div>
            </div>
            <div>
              <span className="text-xl font-extrabold text-[#243B53] block">
                {sessionType}
              </span>
              <span className="text-[11px] text-zinc-400">
                {raw.sessionCode || rawInfo.sessionCode || `Session #${session.sessionNumber}`}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-2xs flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-500">Duration & Slot</span>
              <div className="size-9 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center">
                <Clock className="size-4" />
              </div>
            </div>
            <div>
              <span className="text-xl font-extrabold text-[#243B53] block">
                {session.duration}
              </span>
              <span className="text-[11px] text-zinc-400">{timeSlot}</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-2xs flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-500">Capacity</span>
              <div className="size-9 rounded-xl bg-[#243B53]/10 text-[#243B53] flex items-center justify-center">
                <UserCheck className="size-4" />
              </div>
            </div>
            <div>
              <span className="text-xl font-extrabold text-[#243B53] block">
                {session.bookedCount} / {session.maxStudents}
              </span>
              <span className="text-[11px] text-zinc-400">
                {session.seatsLeft} {session.seatsLeft === 1 ? "seat" : "seats"} left
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-2xs flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-500">Payment Status</span>
              <div
                className={cn(
                  "size-9 rounded-xl flex items-center justify-center",
                  isPaid
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-amber-50 text-[#D97706]"
                )}
              >
                <CreditCard className="size-4" />
              </div>
            </div>
            <div>
              <span
                className={cn(
                  "text-xl font-extrabold block",
                  isPaid ? "text-emerald-700" : "text-[#D97706]"
                )}
              >
                {paymentLabel}
              </span>
              <span className="text-[11px] text-zinc-400">
                Booking: {rawBooking.bookingCode || raw.bookingCode || "—"}
              </span>
            </div>
          </div>
        </section>

        {/* Pill Tabs */}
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
                <Icon
                  className={cn(
                    "size-3.5",
                    isSelected ? "text-[#FFB543]" : "text-zinc-400"
                  )}
                />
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
          <section className="bg-white rounded-2xl border border-zinc-200/80 p-6 md:p-8 shadow-2xs flex flex-col gap-6">
            <div className="flex items-center gap-3 pb-4 border-b border-zinc-100">
              <div className="size-9 rounded-xl bg-[#243B53]/10 text-[#243B53] flex items-center justify-center">
                <BookOpen className="size-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#243B53]">
                  Session Information
                </h2>
                <p className="text-[11px] text-zinc-400">
                  {raw.title || `Session #${session.sessionNumber}`}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Session Code</span>
                <span className="font-bold text-[#243B53]">
                  {raw.sessionCode || rawInfo.sessionCode || session.sessionNumber}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Subject / Course</span>
                <span className="font-bold text-[#243B53]">
                  {raw.subjectName || raw.courseName || session.subjectOrCourse}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Academic Stage / Grade</span>
                <span className="font-bold text-[#243B53]">{academicStage}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Session Date</span>
                <span className="font-bold text-[#243B53]">
                  {raw.formattedDate || raw.date || session.date}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Time Slot</span>
                <span className="font-bold text-[#243B53]">{timeSlot}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Session Status</span>
                <span className="font-bold text-[#243B53]">
                  {raw.sessionStatus || rawInfo.sessionStatus || session.status}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Created At</span>
                <span className="font-semibold text-zinc-800">
                  {formatDateTime(raw.createdAt)}
                </span>
              </div>
              {raw.completedAt && (
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Completed At</span>
                  <span className="font-semibold text-zinc-800">
                    {formatDateTime(raw.completedAt)}
                  </span>
                </div>
              )}
              {session.meetingUrl && (
                <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/70">
                  <span className="text-[11px] text-[#B45309] block mb-1">Meeting Link</span>
                  <a
                    href={session.meetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-[#D97706] hover:underline truncate max-w-full"
                  >
                    <span className="truncate">{session.meetingUrl}</span>
                    <ExternalLink className="size-3 shrink-0" />
                  </a>
                </div>
              )}
            </div>

            {session.description && (
              <div className="p-4 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block mb-1.5">
                  Description
                </span>
                <p className="text-xs text-zinc-700 leading-relaxed">
                  {session.description}
                </p>
              </div>
            )}
          </section>
        )}

        {/* TAB: PARTICIPANTS (Student & Teacher) */}
        {activeTab === "participants" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Student Card */}
            <section className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-5">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-[#243B53] text-[#FFB543] flex items-center justify-center">
                    <GraduationCap className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#243B53]">Student Details</h3>
                    <p className="text-[11px] text-zinc-400">Enrolled learner in this session</p>
                  </div>
                </div>
                {studentHref && (
                  <Link
                    href={studentHref}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#243B53] hover:bg-[#1E3A54] text-white text-[11px] font-semibold"
                  >
                    <span>View Profile</span>
                    <ExternalLink className="size-3" />
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Student Name</span>
                  <span className="font-bold text-[#243B53]">{session.student.name}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Academic Stage</span>
                  <span className="font-bold text-[#243B53]">{academicStage}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100 sm:col-span-2">
                  <span className="text-[11px] text-zinc-400 block mb-1">Subject / Course</span>
                  <span className="font-bold text-[#243B53]">
                    {rawStudent.subjectOrCourse || session.subjectOrCourse}
                  </span>
                </div>
              </div>
            </section>

            {/* Teacher Card */}
            <section className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-5">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center">
                    <Briefcase className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#243B53]">Teacher Details</h3>
                    <p className="text-[11px] text-zinc-400">Assigned instructor for this session</p>
                  </div>
                </div>
                {teacherHref && (
                  <Link
                    href={teacherHref}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#243B53] hover:bg-[#1E3A54] text-white text-[11px] font-semibold"
                  >
                    <span>View Profile</span>
                    <ExternalLink className="size-3" />
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Instructor Name</span>
                  <span className="font-bold text-[#243B53]">{session.teacher.name}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                  <span className="text-[11px] text-zinc-400 block mb-1">Specialty</span>
                  <span className="font-bold text-[#243B53]">
                    {rawTeacher.subject || raw.teacherSubject || session.teacher.subject}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100 sm:col-span-2">
                  <span className="text-[11px] text-zinc-400 block mb-1">Availability</span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border mt-0.5",
                      session.teacher.isAvailable
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-[#B45309] border-amber-200"
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        session.teacher.isAvailable ? "bg-emerald-500" : "bg-[#F59E0B]"
                      )}
                    />
                    {session.teacher.availability}
                  </span>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB: BOOKING & PAYMENT */}
        {activeTab === "booking" && (
          <section className="bg-white rounded-2xl border border-zinc-200/80 p-6 md:p-8 shadow-2xs flex flex-col gap-6">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center">
                  <Calendar className="size-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#243B53]">
                    Booking & Payment Information
                  </h2>
                  <p className="text-[11px] text-zinc-400">
                    Reservation metadata and payment verification status
                  </p>
                </div>
              </div>

              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                {rawBooking.bookingStatus || rawBooking.status || raw.bookingStatus || "Confirmed"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Booking Code</span>
                <span className="font-mono font-bold text-[#243B53]">
                  {rawBooking.bookingCode || raw.bookingCode || session.booking.code}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Requested Date</span>
                <span className="font-bold text-[#243B53]">
                  {rawBooking.requestedDate || raw.requestedDate || session.booking.requestedDate}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Requested Time</span>
                <span className="font-bold text-[#243B53]">
                  {rawBooking.requestedTime || raw.requestedTime || session.booking.requestedTime}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Booking Created At</span>
                <span className="font-semibold text-zinc-800">
                  {rawBooking.createdAtFormatted ||
                    raw.bookingCreatedAt ||
                    formatDateTime(rawBooking.createdAt)}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Payment Status</span>
                <span
                  className={cn(
                    "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border mt-0.5",
                    isPaid
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-amber-50 text-[#B45309] border-amber-200"
                  )}
                >
                  {paymentLabel}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Formatted Date & Time</span>
                <span className="font-semibold text-zinc-800">
                  {raw.formattedDateTime || raw.dateAndTime || `${session.date} · ${session.startTime}`}
                </span>
              </div>
            </div>
          </section>
        )}

        {/* TAB: ACTIVITY TIMELINE */}
        {activeTab === "timeline" && (
          <section className="bg-white rounded-2xl border border-zinc-200/80 p-6 md:p-8 shadow-2xs flex flex-col gap-5">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div>
                <h2 className="text-sm font-bold text-[#243B53]">Activity Timeline</h2>
                <p className="text-[11px] text-zinc-400">
                  Chronological booking and session milestones
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#243B53]/10 text-[#243B53]">
                {rawTimeline.length} Events
              </span>
            </div>

            {rawTimeline.length === 0 ? (
              <div className="py-10 text-center text-xs text-zinc-400">
                No timeline events recorded for this session yet.
              </div>
            ) : (
              <div className="relative pl-6 flex flex-col gap-5 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-zinc-200">
                {rawTimeline.map((item, idx) => {
                  const done =
                    typeof item.isCompleted === "boolean"
                      ? item.isCompleted
                      : item.status
                      ? item.status === "completed"
                      : true
                  return (
                    <div key={item.id ?? idx} className="relative flex flex-col gap-1">
                      <span
                        className={cn(
                          "absolute -left-6 top-0.5 size-6 rounded-full flex items-center justify-center bg-white",
                          done ? "text-emerald-600" : "text-zinc-400"
                        )}
                      >
                        {done ? (
                          <CheckCircle2 className="size-4.5" />
                        ) : (
                          <Circle className="size-4" />
                        )}
                      </span>
                      <div className="p-4 rounded-xl bg-zinc-50/70 border border-zinc-200/70 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-xs font-bold text-[#243B53] block">
                            {item.title}
                          </span>
                          {item.description && (
                            <span className="text-[11px] text-zinc-500">
                              {item.description}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-medium text-zinc-400">
                          {item.formattedTime || formatDateTime(item.timestamp)}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  )
}
