"use client"

import * as React from "react"
import Image from "next/image"
import {
  User,
  GraduationCap,
  Calendar,
  Clock,
  Mail,
  Phone,
  ShieldCheck,
  Loader2,
  AlertCircle,
  Mic,
  Video,
  DollarSign,
  Briefcase,
  BookOpen,
  Pencil,
  KeyRound,
  Save,
  Eye,
  EyeOff,
  CheckCircle2,
} from "lucide-react"
import { toast } from "sonner"
import { useTeacherMe } from "../hooks/useTeacherPortal"
import {
  useChangeTeacherPassword,
  useMobileTeacherMe,
  useUpdateTeacherProfile,
} from "../hooks/useTeacherProfileMutations"
import { useGenders } from "@/features/admin/reference-data/hooks/useReferenceData"

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
]

function toDateInputValue(iso?: string | null): string {
  if (!iso) return ""
  try {
    const d = new Date(iso)
    if (!Number.isNaN(d.getTime())) {
      return d.toISOString().slice(0, 10)
    }
    return iso.slice(0, 10)
  } catch {
    return ""
  }
}

export function TeacherProfilePage() {
  const [activeTab, setActiveTab] = React.useState<
    "personal" | "specializations" | "sessions" | "edit" | "password"
  >("personal")

  const {
    data: teacher,
    isLoading: isTeacherLoading,
    isError: isTeacherError,
    refetch: refetchTeacher,
  } = useTeacherMe()
  const {
    data: mobileMe,
    isLoading: isMobileLoading,
    refetch: refetchMobileMe,
  } = useMobileTeacherMe()

  const { data: genders = [] } = useGenders()
  const updateProfileMutation = useUpdateTeacherProfile()
  const changePasswordMutation = useChangeTeacherPassword()

  // Edit Profile form state (PUT /api/v1/mobile/teacher/me)
  const [fullName, setFullName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [phoneNumber, setPhoneNumber] = React.useState("")
  const [dateOfBirth, setDateOfBirth] = React.useState("")
  const [genderId, setGenderId] = React.useState("")
  const [qualifications, setQualifications] = React.useState("")
  const [yearsOfExperience, setYearsOfExperience] = React.useState<string>("0")
  const [bio, setBio] = React.useState("")
  const [history, setHistory] = React.useState("")
  const [isAvailable, setIsAvailable] = React.useState(true)

  // Change Password form state (POST /api/v1/mobile/teacher/me/change-password)
  const [currentPassword, setCurrentPassword] = React.useState("")
  const [newPassword, setNewPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [showCurrent, setShowCurrent] = React.useState(false)
  const [showNew, setShowNew] = React.useState(false)
  const [showConfirm, setShowConfirm] = React.useState(false)

  React.useEffect(() => {
    const src = mobileMe || teacher
    if (!src) return
    setFullName(mobileMe?.fullName ?? teacher?.fullName ?? "")
    setEmail(mobileMe?.email ?? teacher?.email ?? "")
    setPhoneNumber(mobileMe?.phoneNumber ?? teacher?.phoneNumber ?? "")
    setDateOfBirth(
      toDateInputValue(mobileMe?.dateOfBirth ?? teacher?.dateOfBirth)
    )
    setGenderId(mobileMe?.genderId ?? "")
    setQualifications(mobileMe?.qualifications ?? teacher?.qualifications ?? "")
    setYearsOfExperience(
      String(mobileMe?.yearsOfExperience ?? teacher?.yearsOfExperience ?? 0)
    )
    setBio(mobileMe?.bio ?? teacher?.bio ?? "")
    setHistory(mobileMe?.history ?? teacher?.history ?? "")
    setIsAvailable(mobileMe?.isAvailable ?? teacher?.isAvailable ?? true)
  }, [mobileMe, teacher])

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim()) {
      toast.error("Full name is required.")
      return
    }
    if (!email.trim()) {
      toast.error("Email address is required.")
      return
    }

    const parsedExp = Number(yearsOfExperience)

    try {
      await updateProfileMutation.mutateAsync({
        fullName: fullName.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim() || null,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth).toISOString() : null,
        genderId: genderId || null,
        qualifications: qualifications.trim() || null,
        yearsOfExperience: Number.isFinite(parsedExp) ? parsedExp : null,
        bio: bio.trim() || null,
        history: history.trim() || null,
        isAvailable,
      })
      toast.success("Profile updated successfully!")
      void refetchTeacher()
      void refetchMobileMe()
      setActiveTab("personal")
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.title ||
        err?.response?.data?.detail ||
        "Failed to update profile. Please try again."
      toast.error(msg)
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields.")
      return
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters long.")
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match.")
      return
    }

    try {
      await changePasswordMutation.mutateAsync({
        currentPassword,
        newPassword,
        confirmNewPassword: confirmPassword,
      })
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      toast.success("Password changed successfully!")
      setActiveTab("personal")
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.title ||
        err?.response?.data?.detail ||
        "Failed to change password. Please verify your current password."
      toast.error(msg)
    }
  }

  const formatDate = (iso?: string | null) => {
    if (!iso) return "â€”"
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
    if (!iso) return "â€”"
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

  const isLoading = isTeacherLoading && isMobileLoading
  const isError = isTeacherError && !mobileMe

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

  if (isError || (!teacher && !mobileMe)) {
    return (
      <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3 shadow-2xs">
        <AlertCircle className="size-10 text-rose-500" />
        <h3 className="text-base font-bold text-zinc-900">
          Failed to load instructor profile
        </h3>
        <button
          type="button"
          onClick={() => {
            void refetchTeacher()
            void refetchMobileMe()
          }}
          className="px-5 py-2.5 rounded-xl bg-brand-orange text-white font-bold text-xs cursor-pointer"
        >
          Retry
        </button>
      </div>
    )
  }

  const displayFullName = mobileMe?.fullName || teacher?.fullName || "Instructor"
  const displayEmail = mobileMe?.email || teacher?.email || ""
  const displayPhone = mobileMe?.phoneNumber || teacher?.phoneNumber || ""
  const displayPhoto = mobileMe?.profilePhotoUrl || teacher?.profilePhotoUrl
  const displayRole = mobileMe?.role || teacher?.role || "Instructor"
  const displayAvailable = mobileMe?.isAvailable ?? teacher?.isAvailable ?? true
  const displayStage = mobileMe?.academicStage || teacher?.educationStage || ""
  const displaySystem = mobileMe?.educationSystem || teacher?.educationSystem || ""
  const displayExp = mobileMe?.yearsOfExperience ?? teacher?.yearsOfExperience ?? 0
  const displayGender = mobileMe?.gender || teacher?.gender || ""
  const displayDob = mobileMe?.dateOfBirth || teacher?.dateOfBirth || ""
  const displayActive = mobileMe?.isActive ?? teacher?.isActive ?? true
  const displayQualifications =
    mobileMe?.qualifications || teacher?.qualifications || ""
  const displayBio = mobileMe?.bio || teacher?.bio || ""
  const displayHistory = mobileMe?.history || teacher?.history || ""

  const specializations = teacher?.specializations || []
  const availabilitySlots = teacher?.availabilitySlots || []
  const upcomingSessions = teacher?.sessions?.upcoming || []
  const previousSessions = teacher?.sessions?.previous || []

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Top Profile Hero Card */}
      <div className="relative overflow-hidden p-6 md:p-8 rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute -right-12 -top-12 size-56 rounded-full bg-brand-orange/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center gap-5">
          <div className="relative size-20 rounded-2xl overflow-hidden bg-[#2F4B68] border-2 border-brand-orange shadow-md flex items-center justify-center shrink-0">
            {displayPhoto ? (
              <Image
                src={displayPhoto}
                alt={displayFullName}
                fill
                sizes="80px"
                className="object-cover"
              />
            ) : (
              <User className="size-9 text-brand-orange" />
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight">
                {displayFullName}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-orange text-white">
                {displayRole}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                  displayAvailable
                    ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/30"
                    : "bg-zinc-700 text-zinc-300"
                }`}
              >
                {displayAvailable ? "Available" : "Unavailable"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300 font-medium">
              {displayStage && <span>{displayStage}</span>}
              {displaySystem && (
                <>
                  <span>â€¢</span>
                  <span>{displaySystem}</span>
                </>
              )}
              <span>â€¢</span>
              <span className="text-amber-300 font-bold">
                {displayExp} Years Experience
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px] text-zinc-400 pt-0.5">
              {displayEmail && (
                <span className="flex items-center gap-1.5">
                  <Mail className="size-3.5 text-brand-orange" />
                  {displayEmail}
                </span>
              )}
              {displayPhone && (
                <span className="flex items-center gap-1.5">
                  <Phone className="size-3.5 text-brand-orange" />
                  {displayPhone}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab("edit")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2F4B68] hover:bg-[#385879] text-white border border-white/10 font-bold text-xs shadow-2xs transition-all cursor-pointer"
          >
            <Pencil className="size-3.5 text-brand-orange" />
            <span>Edit Profile</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("password")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs shadow-2xs transition-all cursor-pointer"
          >
            <KeyRound className="size-3.5" />
            <span>Change Password</span>
          </button>
        </div>
      </div>

      {/* Pricing & Session Metrics Strip */}
      {teacher && (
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
      )}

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
              (teacher?.sessions?.upcomingCount ?? upcomingSessions.length) +
              (teacher?.sessions?.previousCount ?? previousSessions.length)
            })`,
            icon: Calendar,
          },
          { key: "edit", label: "Edit Profile", icon: Pencil },
          { key: "password", label: "Change Password", icon: KeyRound },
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
                  : "bg-[#243B53]/90 text-white hover:bg-[#243B53]"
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
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-zinc-900">
                  Personal Details & Academic Credentials
                </h2>
                <p className="text-xs text-zinc-500">
                  Verified profile attributes from your instructor record
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("edit")}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-orange hover:underline cursor-pointer"
              >
                <Pencil className="size-3.5" />
                <span>Edit</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                <span className="text-[11px] text-zinc-400 font-medium block">
                  Full Name
                </span>
                <span className="text-sm font-bold text-zinc-900">
                  {displayFullName || "â€”"}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                <span className="text-[11px] text-zinc-400 font-medium block">
                  Email Address
                </span>
                <span className="text-sm font-bold text-zinc-900 truncate block">
                  {displayEmail || "â€”"}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                <span className="text-[11px] text-zinc-400 font-medium block">
                  Phone Number
                </span>
                <span className="text-sm font-bold text-zinc-900">
                  {displayPhone || "â€”"}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                <span className="text-[11px] text-zinc-400 font-medium block">
                  National ID
                </span>
                <span className="text-sm font-bold text-zinc-900">
                  {teacher?.nationalId || "â€”"}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                <span className="text-[11px] text-zinc-400 font-medium block">
                  Gender & Birth Date
                </span>
                <span className="text-sm font-bold text-zinc-900 capitalize">
                  {displayGender || "â€”"} â€¢ {formatDate(displayDob)}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                <span className="text-[11px] text-zinc-400 font-medium block">
                  Account Status
                </span>
                <span className="text-sm font-bold text-emerald-700 flex items-center gap-1">
                  <ShieldCheck className="size-4" />
                  {displayActive ? "Active" : "Inactive"}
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
                  {displayQualifications || "â€”"}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-1.5">
                <span className="text-[11px] font-bold uppercase text-zinc-400">
                  Biography
                </span>
                <p className="text-zinc-700 leading-relaxed">
                  {displayBio || "â€”"}
                </p>
              </div>
            </div>

            {displayHistory && (
              <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-1.5 text-xs">
                <span className="text-[11px] font-bold uppercase text-zinc-400">
                  Teaching History
                </span>
                <p className="text-zinc-700 leading-relaxed">{displayHistory}</p>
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
                          {sp.academicStageName} â€¢ {sp.teachingLevelName}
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
                        {s.courseOrSubject} â€¢ {s.studentName} ({s.studentCount})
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
                        {s.courseOrSubject} â€¢ {s.studentName} ({s.studentCount})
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

        {/* TAB 4: EDIT PROFILE (PUT /api/v1/mobile/teacher/me) */}
        {activeTab === "edit" && (
          <div className="max-w-2xl flex flex-col gap-6">
            <div>
              <h2 className="text-base font-extrabold text-zinc-900">
                Edit Instructor Profile
              </h2>
              <p className="text-xs text-zinc-500">
                Update your personal details, qualifications, biography, and availability status
              </p>
            </div>

            <form onSubmit={handleUpdateProfile} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    placeholder="Enter your full name"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="Enter your email"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-700">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Enter your phone number"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-700">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-700">
                    Gender
                  </label>
                  <select
                    value={genderId}
                    onChange={(e) => setGenderId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15 cursor-pointer"
                  >
                    <option value="">Select gender</option>
                    {genders.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-700">
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={yearsOfExperience}
                    onChange={(e) => setYearsOfExperience(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
                  />
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-zinc-700">
                    Qualifications
                  </label>
                  <input
                    type="text"
                    value={qualifications}
                    onChange={(e) => setQualifications(e.target.value)}
                    placeholder="e.g. MSc in Mathematics, Certified IGCSE Educator"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
                  />
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-zinc-700">
                    Biography
                  </label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Brief introduction about your teaching style..."
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15 resize-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-zinc-700">
                    Teaching History
                  </label>
                  <textarea
                    rows={3}
                    value={history}
                    onChange={(e) => setHistory(e.target.value)}
                    placeholder="Previous schools, academies, or notable achievements..."
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15 resize-none"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center justify-between p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80">
                  <div>
                    <span className="text-xs font-bold text-zinc-900 block">
                      Available for Bookings
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      Allow students to book new live tutoring sessions with you
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isAvailable}
                    onClick={() => setIsAvailable((v) => !v)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                      isAvailable ? "bg-brand-orange" : "bg-zinc-300"
                    }`}
                  >
                    <span
                      className={`inline-block size-4 transform rounded-full bg-white shadow transition-transform ${
                        isAvailable ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setActiveTab("personal")}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateProfileMutation.isPending}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {updateProfileMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Save className="size-4" />
                  )}
                  <span>
                    {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 5: CHANGE PASSWORD (POST /api/v1/mobile/teacher/me/change-password) */}
        {activeTab === "password" && (
          <div className="max-w-xl flex flex-col gap-6">
            <div>
              <h2 className="text-base font-extrabold text-zinc-900">
                Change Account Password
              </h2>
              <p className="text-xs text-zinc-500">
                Update your instructor account password securely
              </p>
            </div>

            <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-700">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full px-4 py-2.5 pr-10 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                  >
                    {showCurrent ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-700">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-4 py-2.5 pr-10 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                  >
                    {showNew ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-700">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-4 py-2.5 pr-10 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {newPassword.length >= 6 && newPassword === confirmPassword && (
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-3.5 py-2 rounded-xl">
                  <CheckCircle2 className="size-4" />
                  <span>Passwords match</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setActiveTab("personal")}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={changePasswordMutation.isPending}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {changePasswordMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <KeyRound className="size-4" />
                  )}
                  <span>
                    {changePasswordMutation.isPending
                      ? "Updating..."
                      : "Update Password"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
