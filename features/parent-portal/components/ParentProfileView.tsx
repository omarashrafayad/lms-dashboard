"use client"

import * as React from "react"
import Link from "next/link"
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  KeyRound,
  Users,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowRight,
  Loader2,
  AlertCircle,
  RefreshCw,
  Pencil,
  Save,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { useParentMe } from "../hooks/useParentPortal"
import {
  useChangeParentPasswordMutation,
  useUpdateParentProfile,
} from "../hooks/useParentProfileMutations"

export function ParentProfileView() {
  const { data: me, isLoading, isError, refetch, isFetching } = useParentMe()
  const updateProfileMutation = useUpdateParentProfile()
  const changePasswordMutation = useChangeParentPasswordMutation()

  const [activeTab, setActiveTab] = React.useState<
    "overview" | "edit" | "password"
  >("overview")

  // Edit Profile form state
  const [fullName, setFullName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [phoneNumber, setPhoneNumber] = React.useState("")

  // Sync form fields whenever server profile loads/updates
  React.useEffect(() => {
    if (!me) return
    setFullName(me.fullName ?? "")
    setEmail(me.email ?? "")
    setPhoneNumber(me.phoneNumber ?? "")
  }, [me])

  // Change Password form state
  const [currentPassword, setCurrentPassword] = React.useState("")
  const [newPassword, setNewPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [showCurrent, setShowCurrent] = React.useState(false)
  const [showNew, setShowNew] = React.useState(false)
  const [showConfirm, setShowConfirm] = React.useState(false)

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
      })
      toast.success("Profile updated successfully!")
      setActiveTab("overview")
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
      setActiveTab("overview")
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
        <div className="h-40 rounded-3xl bg-zinc-200/70 animate-pulse" />
        <div className="p-14 rounded-3xl bg-white border border-zinc-200/80 flex items-center justify-center gap-2 text-xs font-semibold text-zinc-500">
          <Loader2 className="size-5 animate-spin text-brand-orange" />
          <span>Loading parent profile...</span>
        </div>
      </div>
    )
  }

  if (isError || !me) {
    return (
      <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3 shadow-2xs">
        <AlertCircle className="size-10 text-rose-500" />
        <h3 className="text-base font-bold text-zinc-900">
          Unable to load parent profile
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

  const children = me.children ?? []

  return (
    <div className="flex flex-col gap-7 pb-12">
      {/* Top Profile Hero Card */}
      <section className="relative overflow-hidden p-6 md:p-8 rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-amber-950 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute -right-12 -top-12 size-56 rounded-full bg-brand-orange/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center gap-5">
          <div className="size-20 rounded-2xl overflow-hidden bg-zinc-800 border-2 border-brand-orange shadow-md flex items-center justify-center shrink-0">
            <User className="size-9 text-brand-orange" />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight">
                {me.fullName || "Parent Account"}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                Active Guardian
              </span>
            </div>
            <p className="text-xs text-zinc-300">
              {children.length} Linked{" "}
              {children.length === 1 ? "Child" : "Children"}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-[11px] text-zinc-400 mt-0.5">
              {me.email && (
                <span className="flex items-center gap-1">
                  <Mail className="size-3.5 text-brand-orange" />
                  {me.email}
                </span>
              )}
              {me.phoneNumber && (
                <span className="flex items-center gap-1">
                  <Phone className="size-3.5 text-brand-orange" />
                  {me.phoneNumber}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab("edit")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white border border-white/10 font-bold text-xs shadow-sm transition-all cursor-pointer"
          >
            <Pencil className="size-3.5 text-brand-orange" />
            <span>Edit Profile</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("password")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
          >
            <KeyRound className="size-3.5" />
            <span>Change Password</span>
          </button>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white border border-white/10 transition-all cursor-pointer"
            title="Refresh profile"
          >
            <RefreshCw
              className={`size-4 ${isFetching ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </section>

      {/* Navigation Tabs */}
      <div className="inline-flex flex-wrap items-center p-1 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs self-start">
        {[
          { id: "overview", label: "Personal Info", icon: User },
          { id: "edit", label: "Edit Profile", icon: Pencil },
          { id: "password", label: "Change Password", icon: KeyRound },
        ].map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer",
                activeTab === tab.id
                  ? "bg-zinc-900 text-white shadow-xs"
                  : "text-zinc-500 hover:text-zinc-900"
              )}
            >
              <Icon className="size-3.5" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Tab 1: Personal Info Overview */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-zinc-900">
                Guardian Account Details
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab("edit")}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-orange hover:underline cursor-pointer"
              >
                <Pencil className="size-3.5" />
                <span>Edit</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  label: "Full Name",
                  value: me.fullName || "—",
                  icon: User,
                },
                {
                  label: "Email Address",
                  value: me.email || "—",
                  icon: Mail,
                },
                {
                  label: "Phone Number",
                  value: me.phoneNumber || "—",
                  icon: Phone,
                },
                {
                  label: "Account Role",
                  value: (me.roles || ["Parent"]).join(", "),
                  icon: ShieldCheck,
                },
              ].map((field) => {
                const Icon = field.icon
                return (
                  <div
                    key={field.label}
                    className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-1"
                  >
                    <span className="text-[11px] font-semibold text-zinc-400 flex items-center gap-1.5">
                      <Icon className="size-3.5 text-brand-orange" />
                      {field.label}
                    </span>
                    <span className="text-sm font-bold text-zinc-900 break-all">
                      {field.value}
                    </span>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="lg:col-span-5 p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="size-4 text-brand-orange" />
                <h2 className="text-base font-extrabold text-zinc-900">
                  Linked Children ({children.length})
                </h2>
              </div>
              <Link
                href="/parent/children"
                className="text-xs font-bold text-brand-orange hover:underline"
              >
                View All
              </Link>
            </div>

            {children.length > 0 ? (
              <div className="flex flex-col gap-3">
                {children.map((child) => (
                  <Link
                    key={child.studentId}
                    href={`/parent/children/${child.studentId}`}
                    className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/70 hover:border-brand-orange transition-all flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="size-10 rounded-xl overflow-hidden border border-zinc-200 shrink-0 bg-zinc-100 flex items-center justify-center">
                        {child.profilePhotoUrl ? (
                          <img
                            src={child.profilePhotoUrl}
                            alt={child.fullName || "Child"}
                            className="size-full object-cover"
                          />
                        ) : (
                          <User className="size-4 text-zinc-400" />
                        )}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-extrabold text-zinc-900 truncate group-hover:text-brand-orange">
                          {child.fullName || child.userName || "Student"}
                        </span>
                        <span className="text-[11px] text-zinc-500 truncate">
                          {[child.grade, child.academicStage]
                            .filter(Boolean)
                            .join(" • ") || "Enrolled Student"}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="size-4 text-zinc-400 group-hover:text-brand-orange shrink-0" />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-8 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
                No linked children found on this account.
              </div>
            )}
          </section>
        </div>
      )}

      {/* Tab 2: Edit Profile Form (PUT /api/v1/mobile/parent/me) */}
      {activeTab === "edit" && (
        <section className="max-w-xl p-6 md:p-8 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-6">
          <div>
            <h2 className="text-lg font-extrabold text-zinc-900">
              Edit Profile Information
            </h2>
            <p className="text-xs text-zinc-500">
              Update your name, email address, and phone number
            </p>
          </div>

          <form onSubmit={handleUpdateProfile} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-700">
                Full Name
              </label>
              <div className="relative">
                <User className="size-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-700">
                Email Address
              </label>
              <div className="relative">
                <Mail className="size-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-700">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="size-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="Enter your phone number"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100">
              <button
                type="button"
                onClick={() => {
                  setFullName(me.fullName ?? "")
                  setEmail(me.email ?? "")
                  setPhoneNumber(me.phoneNumber ?? "")
                  setActiveTab("overview")
                }}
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
                  {updateProfileMutation.isPending
                    ? "Saving..."
                    : "Save Changes"}
                </span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Tab 3: Change Password Form (POST /api/v1/mobile/parent/me/change-password) */}
      {activeTab === "password" && (
        <section className="max-w-xl p-6 md:p-8 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-6">
          <div>
            <h2 className="text-lg font-extrabold text-zinc-900">
              Change Account Password
            </h2>
            <p className="text-xs text-zinc-500">
              Update your account password securely via the server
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
                  {showCurrent ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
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
                  {showNew ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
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
                  {showConfirm ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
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
                onClick={() => setActiveTab("overview")}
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
        </section>
      )}
    </div>
  )
}
