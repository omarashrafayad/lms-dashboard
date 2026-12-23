"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  User,
  GraduationCap,
  Users,
  CreditCard,
  Mail,
  Phone,
  Calendar,
  BookOpen,
  Award,
  CheckCircle2,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Clock,
  ArrowRight,
  Pencil,
  KeyRound,
  Save,
  Eye,
  EyeOff,
} from "lucide-react"
import { toast } from "sonner"
import { useMyStudentProfile } from "@/features/admin/student/hooks/useStudents"
import {
  useAcademicStages,
  useEducationSystems,
  useGenders,
  useGrades,
} from "@/features/admin/reference-data/hooks/useReferenceData"
import {
  useChangeStudentPassword,
  useMobileStudentMe,
  useUpdateStudentProfile,
} from "../hooks/useStudentProfileMutations"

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

export function StudentProfileView() {
  const [activeTab, setActiveTab] = React.useState<
    "personal" | "academic" | "guardians" | "subscriptions" | "edit" | "password"
  >("personal")

  const {
    data: student,
    isLoading: isStudentLoading,
    isError: isStudentError,
    refetch: refetchStudent,
  } = useMyStudentProfile()
  const {
    data: mobileMe,
    isLoading: isMobileLoading,
    refetch: refetchMobileMe,
  } = useMobileStudentMe()

  const { data: genders = [] } = useGenders()
  const { data: academicStages = [] } = useAcademicStages()
  const { data: grades = [] } = useGrades()
  const { data: educationSystems = [] } = useEducationSystems()

  const updateProfileMutation = useUpdateStudentProfile()
  const changePasswordMutation = useChangeStudentPassword()

  // Edit Profile form state
  const [fullName, setFullName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [phoneNumber, setPhoneNumber] = React.useState("")
  const [dateOfBirth, setDateOfBirth] = React.useState("")
  const [genderId, setGenderId] = React.useState("")
  const [academicStageId, setAcademicStageId] = React.useState("")
  const [gradeId, setGradeId] = React.useState("")
  const [educationSystemId, setEducationSystemId] = React.useState("")
  const [level, setLevel] = React.useState("")

  // Change Password form state
  const [currentPassword, setCurrentPassword] = React.useState("")
  const [newPassword, setNewPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [showCurrent, setShowCurrent] = React.useState(false)
  const [showNew, setShowNew] = React.useState(false)
  const [showConfirm, setShowConfirm] = React.useState(false)

  // Sync edit form whenever profile data loads
  React.useEffect(() => {
    const src = mobileMe || student
    if (!src) return
    setFullName(mobileMe?.fullName ?? student?.fullName ?? "")
    setEmail(mobileMe?.email ?? student?.email ?? "")
    setPhoneNumber(mobileMe?.phoneNumber ?? student?.phoneNumber ?? "")
    setDateOfBirth(
      toDateInputValue(mobileMe?.dateOfBirth ?? student?.dateOfBirth)
    )
    setGenderId(mobileMe?.genderId ?? "")
    setAcademicStageId(mobileMe?.academicStageId ?? "")
    setGradeId(mobileMe?.gradeId ?? "")
    setEducationSystemId(mobileMe?.educationSystemId ?? "")
    setLevel(mobileMe?.level ?? student?.level ?? "")
  }, [mobileMe, student])

  const isLoading = isStudentLoading && isMobileLoading
  const isError = isStudentError && !mobileMe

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

    try {
      await updateProfileMutation.mutateAsync({
        fullName: fullName.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim() || null,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth).toISOString() : null,
        genderId: genderId || null,
        academicStageId: academicStageId || null,
        gradeId: gradeId || null,
        educationSystemId: educationSystemId || null,
        level: level.trim() || null,
      })
      toast.success("Profile updated successfully!")
      void refetchStudent()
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

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-36 rounded-3xl bg-zinc-200/70 animate-pulse" />
        <div className="p-14 rounded-3xl bg-white border border-zinc-200/80 flex flex-col items-center justify-center gap-3">
          <Loader2 className="size-8 animate-spin text-brand-orange" />
          <p className="text-xs font-semibold text-zinc-500">
            Loading your student profile...
          </p>
        </div>
      </div>
    )
  }

  if (isError || (!student && !mobileMe)) {
    return (
      <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3 shadow-2xs">
        <AlertCircle className="size-10 text-rose-500" />
        <h3 className="text-base font-bold text-zinc-900">
          Failed to load student profile
        </h3>
        <p className="text-xs text-zinc-500 max-w-md">
          We could not retrieve your profile details from the server. Please try again.
        </p>
        <button
          type="button"
          onClick={() => {
            void refetchStudent()
            void refetchMobileMe()
          }}
          className="px-5 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs cursor-pointer"
        >
          Retry
        </button>
      </div>
    )
  }

  const displayFullName = mobileMe?.fullName || student?.fullName || "Student Account"
  const displayEmail = mobileMe?.email || student?.email || ""
  const displayPhone = mobileMe?.phoneNumber || student?.phoneNumber || ""
  const displayGender = mobileMe?.gender || student?.gender || ""
  const displayDob = mobileMe?.dateOfBirth || student?.dateOfBirth || ""
  const displayStage = mobileMe?.academicStage || student?.educationStage || ""
  const displayGrade = mobileMe?.grade || student?.grade || ""
  const displaySystem = mobileMe?.educationSystem || student?.educationSystem || ""
  const displayLevel = mobileMe?.level || student?.level || student?.profile?.level || ""
  const displayActive = mobileMe?.isActive ?? student?.isActive ?? true
  const displayId = mobileMe?.id || student?.id || ""
  const displayCreatedAt = mobileMe?.createdAt || student?.createdAt || ""
  const profilePhoto =
    mobileMe?.profilePhotoUrl ||
    mobileMe?.profileImage ||
    student?.profile?.profilePhotoUrl

  const stats = student?.stats
  const guardians = student?.guardians || []
  const subscriptions = student?.subscriptions || []
  const activeSub =
    subscriptions.find((s) => s.status?.toLowerCase() === "active") || subscriptions[0]

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "â€”"
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    } catch {
      return dateStr
    }
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Top Profile Hero Card */}
      <div className="relative overflow-hidden p-6 md:p-8 rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute -right-12 -top-12 size-56 rounded-full bg-brand-orange/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center gap-5">
          <div className="relative size-20 rounded-2xl overflow-hidden bg-[#2F4B68] border-2 border-brand-orange shadow-md flex items-center justify-center shrink-0">
            {profilePhoto ? (
              <Image
                src={profilePhoto}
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
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  displayActive
                    ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/30"
                    : "bg-rose-500/20 text-rose-200 border border-rose-400/30"
                }`}
              >
                {student?.profile?.status || (displayActive ? "Active" : "Inactive")}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300 font-medium">
              {displayStage && <span>{displayStage}</span>}
              {displayGrade && (
                <>
                  <span>â€¢</span>
                  <span>{displayGrade}</span>
                </>
              )}
              {displaySystem && (
                <>
                  <span>â€¢</span>
                  <span>{displaySystem}</span>
                </>
              )}
              {displayLevel && (
                <>
                  <span>â€¢</span>
                  <span className="text-amber-300 font-bold">{displayLevel}</span>
                </>
              )}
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
          {activeSub && (
            <span className="px-3.5 py-2 rounded-xl bg-amber-500/20 text-amber-200 border border-amber-400/30 text-xs font-bold">
              â˜… {activeSub.planName}
            </span>
          )}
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

      {/* Stats Summary (when provided by /students/me) */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center gap-3.5">
            <div className="size-11 rounded-2xl bg-amber-50 text-brand-orange flex items-center justify-center shrink-0">
              <Award className="size-5" />
            </div>
            <div>
              <span className="text-[11px] text-zinc-400 font-medium block">
                Overall Progress
              </span>
              <span className="text-lg font-extrabold text-zinc-900">
                {stats.overallProgress ?? 0}%
              </span>
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center gap-3.5">
            <div className="size-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="size-5" />
            </div>
            <div>
              <span className="text-[11px] text-zinc-400 font-medium block">
                Average Score
              </span>
              <span className="text-lg font-extrabold text-zinc-900">
                {stats.averageScore ?? 0}%
              </span>
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center gap-3.5">
            <div className="size-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <BookOpen className="size-5" />
            </div>
            <div>
              <span className="text-[11px] text-zinc-400 font-medium block">
                Courses Completed
              </span>
              <span className="text-lg font-extrabold text-zinc-900">
                {stats.completedCourses ?? 0} / {stats.totalCourses ?? 0}
              </span>
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center gap-3.5">
            <div className="size-11 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <Clock className="size-5" />
            </div>
            <div>
              <span className="text-[11px] text-zinc-400 font-medium block">
                Lessons Completed
              </span>
              <span className="text-lg font-extrabold text-zinc-900">
                {stats.completedLessons ?? 0} / {stats.totalLessons ?? 0}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tabs Switcher */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-zinc-100 border border-zinc-200/70 max-w-fit">
        {[
          { key: "personal", label: "Personal Information", icon: User },
          { key: "academic", label: "Academic Profile", icon: GraduationCap },
          { key: "guardians", label: `Guardians (${guardians.length})`, icon: Users },
          {
            key: "subscriptions",
            label: `Subscriptions (${subscriptions.length})`,
            icon: CreditCard,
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

      {/* Tab Content Panel */}
      <div className="p-6 md:p-8 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs">
        {/* TAB 1: PERSONAL INFORMATION */}
        {activeTab === "personal" && (
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-zinc-900">
                  Personal & Contact Details
                </h2>
                <p className="text-xs text-zinc-500">
                  Verified student identity and contact records from your account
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
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-1">
                <span className="text-[11px] text-zinc-400 font-medium">Full Name</span>
                <span className="text-sm font-bold text-zinc-900">
                  {displayFullName || "â€”"}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-1">
                <span className="text-[11px] text-zinc-400 font-medium">Email Address</span>
                <span className="text-sm font-bold text-zinc-900 truncate">
                  {displayEmail || "â€”"}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-1">
                <span className="text-[11px] text-zinc-400 font-medium">Phone Number</span>
                <span className="text-sm font-bold text-zinc-900">
                  {displayPhone || "â€”"}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-1">
                <span className="text-[11px] text-zinc-400 font-medium">Gender</span>
                <span className="text-sm font-bold text-zinc-900 capitalize">
                  {displayGender || "â€”"}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-1">
                <span className="text-[11px] text-zinc-400 font-medium">Date of Birth</span>
                <span className="text-sm font-bold text-zinc-900 flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-brand-orange" />
                  {formatDate(displayDob)}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-1">
                <span className="text-[11px] text-zinc-400 font-medium">Member Since</span>
                <span className="text-sm font-bold text-zinc-900">
                  {formatDate(displayCreatedAt)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ACADEMIC PROFILE */}
        {activeTab === "academic" && (
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="text-base font-extrabold text-zinc-900">
                Academic Registration Profile
              </h2>
              <p className="text-xs text-zinc-500">
                Assigned educational stage, grade level, and curriculum track
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-1">
                <span className="text-[11px] text-zinc-400 font-medium">Student ID</span>
                <span className="text-xs font-mono font-bold text-zinc-900 truncate">
                  {displayId || "â€”"}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-1">
                <span className="text-[11px] text-zinc-400 font-medium">
                  Education Stage
                </span>
                <span className="text-sm font-bold text-zinc-900">
                  {displayStage || "â€”"}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-1">
                <span className="text-[11px] text-zinc-400 font-medium">Grade Level</span>
                <span className="text-sm font-bold text-zinc-900">
                  {displayGrade || "â€”"}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-1">
                <span className="text-[11px] text-zinc-400 font-medium">
                  Education System
                </span>
                <span className="text-sm font-bold text-zinc-900">
                  {displaySystem || "â€”"}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-1">
                <span className="text-[11px] text-zinc-400 font-medium">Level</span>
                <span className="text-sm font-bold text-brand-orange">
                  {displayLevel || "â€”"}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-1">
                <span className="text-[11px] text-zinc-400 font-medium">
                  Account Status
                </span>
                <span className="text-sm font-bold text-emerald-700 flex items-center gap-1.5">
                  <ShieldCheck className="size-4" />
                  {student?.profile?.status || (displayActive ? "Active" : "Inactive")}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: GUARDIANS */}
        {activeTab === "guardians" && (
          <div className="flex flex-col gap-5">
            <div>
              <h2 className="text-base font-extrabold text-zinc-900">
                Linked Parents & Guardians
              </h2>
              <p className="text-xs text-zinc-500">
                Authorized parent accounts linked to monitor academic progress
              </p>
            </div>

            {guardians.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {guardians.map((g) => (
                  <div
                    key={g.id}
                    className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex items-center gap-4"
                  >
                    <div className="size-12 rounded-2xl bg-brand-orange text-white flex items-center justify-center font-bold shrink-0">
                      <Users className="size-5" />
                    </div>
                    <div className="flex flex-col gap-1 min-w-0 text-xs">
                      <span className="text-sm font-bold text-zinc-900 truncate">
                        {g.fullName}
                      </span>
                      {g.email && (
                        <span className="text-zinc-500 flex items-center gap-1.5 truncate">
                          <Mail className="size-3.5 text-zinc-400" />
                          {g.email}
                        </span>
                      )}
                      {g.phoneNumber && (
                        <span className="text-zinc-500 flex items-center gap-1.5">
                          <Phone className="size-3.5 text-zinc-400" />
                          {g.phoneNumber}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
                No guardian accounts are currently linked to your profile.
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SUBSCRIPTIONS */}
        {activeTab === "subscriptions" && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-zinc-900">
                  Subscriptions & Membership History
                </h2>
                <p className="text-xs text-zinc-500">
                  Current active plan and billing cycle status
                </p>
              </div>
              <Link
                href="/student/subscriptions"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-orange hover:brightness-105 text-white text-xs font-bold"
              >
                <span>Manage Plans</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            {subscriptions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {subscriptions.map((sub) => (
                  <div
                    key={sub.id}
                    className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex flex-col gap-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-zinc-900">
                        {sub.planName}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-orange text-white">
                        {sub.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-200/60 text-zinc-600">
                      <div>
                        <span className="text-[10px] text-zinc-400 block">Tier / Cycle</span>
                        <span className="font-bold text-zinc-800">
                          {sub.tier} â€¢ {sub.billingCycle}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-400 block">
                          Days Remaining
                        </span>
                        <span className="font-bold text-zinc-800">
                          {sub.daysRemaining} Days
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-400 block">Starts</span>
                        <span className="font-semibold">{formatDate(sub.startsAt)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-400 block">Expires</span>
                        <span className="font-semibold">{formatDate(sub.expiresAt)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
                No active subscriptions recorded on your profile yet.
              </div>
            )}
          </div>
        )}

        {/* TAB 5: EDIT PROFILE (PUT /api/v1/mobile/student/me) */}
        {activeTab === "edit" && (
          <div className="max-w-2xl flex flex-col gap-6">
            <div>
              <h2 className="text-base font-extrabold text-zinc-900">
                Edit Profile Information
              </h2>
              <p className="text-xs text-zinc-500">
                Update your personal and academic profile details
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
                    Academic Stage
                  </label>
                  <select
                    value={academicStageId}
                    onChange={(e) => setAcademicStageId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15 cursor-pointer"
                  >
                    <option value="">Select academic stage</option>
                    {academicStages.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-700">
                    Grade
                  </label>
                  <select
                    value={gradeId}
                    onChange={(e) => setGradeId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15 cursor-pointer"
                  >
                    <option value="">Select grade</option>
                    {grades.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-700">
                    Education System
                  </label>
                  <select
                    value={educationSystemId}
                    onChange={(e) => setEducationSystemId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15 cursor-pointer"
                  >
                    <option value="">Select education system</option>
                    {educationSystems.map((sys) => (
                      <option key={sys.id} value={sys.id}>
                        {sys.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-zinc-700">
                    Level
                  </label>
                  <input
                    type="text"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    placeholder="e.g. Beginner, Intermediate, Advanced"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
                  />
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

        {/* TAB 6: CHANGE PASSWORD (POST /api/v1/mobile/student/me/change-password) */}
        {activeTab === "password" && (
          <div className="max-w-xl flex flex-col gap-6">
            <div>
              <h2 className="text-base font-extrabold text-zinc-900">
                Change Account Password
              </h2>
              <p className="text-xs text-zinc-500">
                Update your student account password securely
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
