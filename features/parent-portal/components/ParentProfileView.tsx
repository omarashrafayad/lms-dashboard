"use client"

import * as React from "react"
import Link from "next/link"
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShieldCheck,
  Edit3,
  KeyRound,
  Users,
  Eye,
  EyeOff,
  CheckCircle2,
  Save,
  ArrowRight,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { MOCK_PARENT_CHILDREN } from "../data/mockParentData"
import { useParentPortalStore } from "../stores/useParentPortalStore"
import { useAuthStore } from "@/stores/useAuthStore"

export function ParentProfileView() {
  const profile = useParentPortalStore((s) => s.profile)
  const updateProfile = useParentPortalStore((s) => s.updateProfile)
  const authUser = useAuthStore((s) => s.user)
  const setAuth = useAuthStore((s) => s.setAuth)

  const [activeTab, setActiveTab] = React.useState<
    "overview" | "edit" | "password"
  >("overview")

  // Edit Profile form state
  const [fullName, setFullName] = React.useState(profile.fullName)
  const [email, setEmail] = React.useState(profile.email)
  const [phone, setPhone] = React.useState(profile.phone)
  const [address, setAddress] = React.useState(profile.address)

  // Change Password form state
  const [currentPassword, setCurrentPassword] = React.useState("")
  const [newPassword, setNewPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [showCurrent, setShowCurrent] = React.useState(false)
  const [showNew, setShowNew] = React.useState(false)

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim() || !email.trim()) {
      toast.error("Full name and email address are required.")
      return
    }
    updateProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
    })
    if (authUser) {
      setAuth({
        ...authUser,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
      })
    }
    toast.success("Parent profile updated successfully!")
    setActiveTab("overview")
  }

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields.")
      return
    }
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters long.")
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match.")
      return
    }
    setCurrentPassword("")
    setNewPassword("")
    setConfirmPassword("")
    toast.success("Password changed successfully!")
    setActiveTab("overview")
  }

  return (
    <div className="flex flex-col gap-7 pb-12">
      {/* Top Profile Hero Card */}
      <section className="relative overflow-hidden p-6 md:p-8 rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-amber-950 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute -right-12 -top-12 size-56 rounded-full bg-brand-orange/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center gap-5">
          <div className="size-20 rounded-2xl overflow-hidden bg-zinc-800 border-2 border-brand-orange shadow-md flex items-center justify-center shrink-0">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={profile.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="size-9 text-brand-orange" />
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight">
                {profile.fullName}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                Active Guardian
              </span>
            </div>
            <p className="text-xs text-zinc-300">
              {profile.relationship} • {MOCK_PARENT_CHILDREN.length} Linked
              Children
            </p>
            <div className="flex flex-wrap items-center gap-4 text-[11px] text-zinc-400 mt-0.5">
              <span className="flex items-center gap-1">
                <Mail className="size-3.5 text-brand-orange" />
                {profile.email}
              </span>
              <span className="flex items-center gap-1">
                <Phone className="size-3.5 text-brand-orange" />
                {profile.phone}
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab("edit")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
          >
            <Edit3 className="size-3.5" />
            <span>Edit Profile</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("password")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs border border-white/10 transition-all cursor-pointer"
          >
            <KeyRound className="size-3.5" />
            <span>Change Password</span>
          </button>
        </div>
      </section>

      {/* Navigation Tabs */}
      <div className="inline-flex items-center p-1 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs self-start">
        {[
          { id: "overview", label: "Personal Info", icon: User },
          { id: "edit", label: "Edit Profile", icon: Edit3 },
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
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-zinc-900">
                Guardian Account Details
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab("edit")}
                className="text-xs font-bold text-brand-orange hover:underline cursor-pointer"
              >
                Edit Info
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: "Full Name", value: profile.fullName, icon: User },
                { label: "Email Address", value: profile.email, icon: Mail },
                { label: "Phone Number", value: profile.phone, icon: Phone },
                {
                  label: "Relationship",
                  value: profile.relationship,
                  icon: ShieldCheck,
                },
                { label: "Address", value: profile.address, icon: MapPin },
                {
                  label: "Member Since",
                  value: profile.joinedDate,
                  icon: Calendar,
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
                    <span className="text-sm font-bold text-zinc-900">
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
                  Linked Children
                </h2>
              </div>
              <Link
                href="/parent/children"
                className="text-xs font-bold text-brand-orange hover:underline"
              >
                Manage All
              </Link>
            </div>

            <div className="flex flex-col gap-3">
              {MOCK_PARENT_CHILDREN.map((child) => (
                <Link
                  key={child.id}
                  href={`/parent/children/${child.id}`}
                  className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/70 hover:border-brand-orange transition-all flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-10 rounded-xl overflow-hidden border border-zinc-200 shrink-0">
                      <img
                        src={child.profilePhotoUrl}
                        alt={child.fullName}
                        className="size-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-extrabold text-zinc-900 truncate group-hover:text-brand-orange">
                        {child.fullName}
                      </span>
                      <span className="text-[11px] text-zinc-500 truncate">
                        {child.grade} • {child.overallAverage}% Avg
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="size-4 text-zinc-400 group-hover:text-brand-orange shrink-0" />
                </Link>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Tab 2: Edit Profile Form */}
      {activeTab === "edit" && (
        <section className="max-w-2xl p-6 md:p-8 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-6">
          <div>
            <h2 className="text-lg font-extrabold text-zinc-900">
              Edit Personal Information
            </h2>
            <p className="text-xs text-zinc-500">
              Keep your guardian contact details up to date for school notifications and billing
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-700">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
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
                  className="px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-700">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-700">
                  Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
                />
              </div>
            </div>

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
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                <Save className="size-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Tab 3: Change Password Form */}
      {activeTab === "password" && (
        <section className="max-w-xl p-6 md:p-8 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-6">
          <div>
            <h2 className="text-lg font-extrabold text-zinc-900">
              Change Account Password
            </h2>
            <p className="text-xs text-zinc-500">
              Use a strong password of at least 8 characters to keep your family account secure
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
                  placeholder="Minimum 8 characters"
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
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
              />
            </div>

            {newPassword.length >= 8 && newPassword === confirmPassword && (
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-3.5 py-2 rounded-xl">
                <CheckCircle2 className="size-4" />
                <span>Passwords match and meet length requirements</span>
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
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                <KeyRound className="size-4" />
                <span>Update Password</span>
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  )
}
