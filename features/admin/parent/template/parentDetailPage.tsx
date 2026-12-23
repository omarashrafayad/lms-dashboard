"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Pencil,
  Mail,
  Phone,
  Calendar,
  Users,
  User,
  ShieldCheck,
  Sparkles,
  Power,
  Loader2,
  ExternalLink,
  AlertCircle,
  GraduationCap,
  Inbox,
  UserCheck,
  UserX,
} from "lucide-react"
import { toast } from "sonner"
import { useParent, useUpdateParent } from "../hooks/useParents"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import { PermissionGate } from "@/components/shared/PermissionGate"
import { cn } from "@/lib/utils"

export interface ParentDetailPageProps {
  parentId: string
}

type ParentDetailTabKey = "overview" | "children"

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

function getInitials(name?: string | null): string {
  const parts = (name || "PR").trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "PR"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
}: {
  icon?: React.ComponentType<{ className?: string }>
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="py-12 px-6 flex flex-col items-center justify-center text-center gap-3 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50">
      <div className="size-11 rounded-2xl bg-[#243B53]/8 text-[#243B53] flex items-center justify-center">
        <Icon className="size-5" />
      </div>
      <div className="flex flex-col gap-1">
        <h4 className="text-sm font-bold text-[#243B53]">{title}</h4>
        <p className="text-xs text-zinc-500 max-w-md">{description}</p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  )
}

export default function ParentDetailPage({ parentId }: ParentDetailPageProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = React.useState<ParentDetailTabKey>("overview")

  const { data: apiParent, isLoading, isError, error } = useParent(parentId)
  const updateMutation = useUpdateParent()

  const handleToggleStatus = async () => {
    if (!apiParent) return
    const nextStatus = !apiParent.isActive
    const linked = apiParent.linkedStudents || apiParent.childIds || []
    try {
      await updateMutation.mutateAsync({
        parentId,
        data: {
          firstName: apiParent.firstName,
          lastName: apiParent.lastName,
          email: apiParent.email,
          phoneNumber: apiParent.phoneNumber,
          isActive: nextStatus,
          childIds: linked
            .map((s) => s.id)
            .filter(Boolean) as string[],
        },
      })
      toast.success(
        nextStatus
          ? "Parent account activated successfully"
          : "Parent account deactivated successfully"
      )
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  if (isLoading) {
    return (
      <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col items-center justify-center min-h-[400px]">
        <LoadingSpinner title="Loading parent details..." />
      </main>
    )
  }

  if (isError || !apiParent) {
    return (
      <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col items-center justify-center min-h-[400px]">
        <div className="text-center max-w-md flex flex-col items-center bg-white rounded-2xl border border-zinc-200/80 p-8 shadow-2xs">
          <div className="size-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mb-3">
            <AlertCircle className="size-6" />
          </div>
          <h2 className="text-lg font-bold text-[#243B53] mb-1">
            Failed to load parent
          </h2>
          <p className="text-xs text-zinc-500 mb-5">
            {error instanceof Error
              ? error.message
              : "Could not retrieve details for this parent."}
          </p>
          <Link
            href="/parent/parent_list"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#243B53] hover:bg-[#1E3348] shadow-2xs transition-all"
          >
            <ArrowLeft className="size-4" />
            <span>Back to All Parents</span>
          </Link>
        </div>
      </main>
    )
  }

  const fullName =
    apiParent.fullName ||
    [apiParent.firstName, apiParent.lastName].filter(Boolean).join(" ") ||
    "Unnamed Parent"
  const initials = getInitials(fullName)
  const isActive = apiParent.isActive ?? true
  const linkedStudents = apiParent.linkedStudents || apiParent.childIds || []

  const tabs: {
    key: ParentDetailTabKey
    label: string
    count?: number
    icon: React.ComponentType<{ className?: string }>
  }[] = [
    { key: "overview", label: "Overview", icon: Sparkles },
    {
      key: "children",
      label: "Linked Children",
      count: linkedStudents.length,
      icon: Users,
    },
  ]

  return (
    <main className="flex-1 p-5 md:p-8 flex flex-col gap-6 max-w-[1400px] w-full mx-auto pb-16">
      {/* Back Link */}
      <div className="flex items-center justify-between">
        <Link
          href="/parent/parent_list"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#243B53]/75 hover:text-[#243B53] transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to All Parents</span>
        </Link>
      </div>

      {/* Hero Profile Banner — Navy (#243B53) + Brand Orange (#FFB543/#F59E0B) + Teal (#0D9488) */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] text-white p-6 md:p-8 shadow-md border border-[#243B53]/20">
        {/* Decorative Glows */}
        <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-[#F59E0B]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-[#0D9488]/20 blur-3xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div className="size-20 md:size-24 rounded-2xl bg-gradient-to-br from-[#FFB543] to-[#F59E0B] text-[#162738] font-extrabold text-2xl flex items-center justify-center ring-4 ring-white/15 shadow-lg select-none">
                {initials}
              </div>
              <span
                className={cn(
                  "absolute -bottom-1.5 -right-1.5 size-5 rounded-full border-2 border-[#1E3348]",
                  isActive ? "bg-emerald-400" : "bg-zinc-400"
                )}
                title={isActive ? "Active" : "Inactive"}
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
                  {isActive ? "Active" : "Inactive"}
                </span>

                {apiParent.role && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F59E0B]/20 text-[#FFD27D] border border-[#F59E0B]/35">
                    <ShieldCheck className="size-3.5" />
                    {apiParent.role}
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#0D9488]/25 text-teal-100 border border-teal-400/30">
                  <Users className="size-3.5" />
                  {linkedStudents.length}{" "}
                  {linkedStudents.length === 1 ? "Linked Child" : "Linked Children"}
                </span>
              </div>

              {/* Quick Contact Row */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-200/85 pt-0.5">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="size-3.5 text-[#FFB543]" />
                  {apiParent.email || "—"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="size-3.5 text-[#FFB543]" />
                  {apiParent.phoneNumber || "No phone provided"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-[#FFB543]" />
                  Joined {formatDate(apiParent.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <PermissionGate anyPermissions={["identity.parent.update", "identity.user.update"]}>
              <button
                type="button"
                onClick={handleToggleStatus}
                disabled={updateMutation.isPending}
                className={cn(
                  "inline-flex items-center gap-2 h-10 px-4 rounded-xl text-xs font-semibold border transition-all cursor-pointer disabled:opacity-60",
                  isActive
                    ? "bg-white/10 hover:bg-rose-500/20 text-white border-white/20 hover:border-rose-300/40"
                    : "bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-100 border-emerald-400/40"
                )}
              >
                {updateMutation.isPending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Power className="size-3.5" />
                )}
                <span>{isActive ? "Deactivate" : "Activate"}</span>
              </button>

              <button
                type="button"
                onClick={() => router.push(`/parent/${parentId}/edit`)}
                className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-[#162738] text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                <Pencil className="size-3.5" />
                <span>Edit Parent</span>
              </button>
            </PermissionGate>
          </div>
        </div>
      </section>

      {/* 4 Real KPI Cards from Backend */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3 hover:border-[#0D9488]/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">Linked Children</span>
            <div className="size-9 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center">
              <Users className="size-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-[#243B53]">
              {linkedStudents.length}
            </span>
            <span className="text-[11px] text-zinc-400 block mt-1">
              {linkedStudents.length > 0
                ? "Connected student accounts"
                : "No children linked yet"}
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3 hover:border-emerald-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">Account Status</span>
            <div
              className={cn(
                "size-9 rounded-xl flex items-center justify-center",
                isActive
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-zinc-100 text-zinc-500"
              )}
            >
              {isActive ? (
                <UserCheck className="size-4" />
              ) : (
                <UserX className="size-4" />
              )}
            </div>
          </div>
          <div>
            <span
              className={cn(
                "text-2xl font-extrabold",
                isActive ? "text-emerald-700" : "text-zinc-600"
              )}
            >
              {isActive ? "Active" : "Inactive"}
            </span>
            <span className="text-[11px] text-zinc-400 block mt-1">
              {isActive
                ? "Portal access is enabled"
                : "Account is currently paused"}
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3 hover:border-[#F59E0B]/50 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">Account Role</span>
            <div className="size-9 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center">
              <ShieldCheck className="size-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-[#243B53]">
              {apiParent.role || "Parent"}
            </span>
            <span className="text-[11px] text-zinc-400 block mt-1">
              Guardian portal permissions
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3 hover:border-[#243B53]/30 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">Registered On</span>
            <div className="size-9 rounded-xl bg-[#243B53]/10 text-[#243B53] flex items-center justify-center">
              <Calendar className="size-4" />
            </div>
          </div>
          <div>
            <span className="text-xl font-extrabold text-[#243B53]">
              {formatDate(apiParent.createdAt)}
            </span>
            <span className="text-[11px] text-zinc-400 block mt-1">
              Account creation date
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Personal & Account Info */}
          <section className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-5">
            <div className="flex items-center gap-3 pb-3 border-b border-zinc-100">
              <div className="size-9 rounded-xl bg-[#243B53]/10 text-[#243B53] flex items-center justify-center">
                <User className="size-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#243B53]">
                  Personal & Account Information
                </h2>
                <p className="text-[11px] text-zinc-400">
                  Parent identity and contact details from the server
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Full Name</span>
                <span className="font-semibold text-zinc-900">{fullName}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">First Name</span>
                <span className="font-semibold text-zinc-900">
                  {apiParent.firstName || "—"}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Last Name</span>
                <span className="font-semibold text-zinc-900">
                  {apiParent.lastName || "—"}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Role</span>
                <span className="font-semibold text-zinc-900">
                  {apiParent.role || "Parent"}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Email Address</span>
                <span className="font-semibold text-zinc-900 break-all">
                  {apiParent.email || "—"}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Phone Number</span>
                <span className="font-semibold text-zinc-900">
                  {apiParent.phoneNumber || "—"}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Account Status</span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border mt-0.5",
                    isActive
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-zinc-100 text-zinc-600 border-zinc-200"
                  )}
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      isActive ? "bg-emerald-500" : "bg-zinc-400"
                    )}
                  />
                  {isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-100">
                <span className="text-[11px] text-zinc-400 block mb-1">Registered Date</span>
                <span className="font-semibold text-zinc-900">
                  {formatDate(apiParent.createdAt)}
                </span>
              </div>
            </div>
          </section>

          {/* Linked Children Preview Card */}
          <section className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-5">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center">
                  <GraduationCap className="size-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#243B53]">Linked Children</h2>
                  <p className="text-[11px] text-zinc-400">
                    Students associated with this parent account
                  </p>
                </div>
              </div>
              {linkedStudents.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab("children")}
                  className="text-xs font-semibold text-[#D97706] hover:text-[#B45309] transition-colors cursor-pointer"
                >
                  View all ({linkedStudents.length})
                </button>
              )}
            </div>

            {linkedStudents.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No Linked Children"
                description="There are no student accounts linked to this parent yet."
                action={
                  <Link
                    href={`/parent/${parentId}/edit`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#243B53] hover:bg-[#1E3348] text-white text-xs font-semibold transition-colors"
                  >
                    <Pencil className="size-3.5" />
                    <span>Link Students</span>
                  </Link>
                }
              />
            ) : (
              <div className="flex flex-col gap-3">
                {linkedStudents.map((child, idx) => {
                  const childName = child.fullName || child.name || `Student ${idx + 1}`
                  const childHref = child.id ? `/student/${child.id}` : null
                  return (
                    <div
                      key={child.id || idx}
                      className="p-4 rounded-xl border border-zinc-200/80 bg-zinc-50/60 hover:bg-amber-50/40 hover:border-[#F59E0B]/40 transition-all flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="size-10 rounded-xl bg-[#243B53] text-[#FFB543] font-bold text-xs flex items-center justify-center shrink-0">
                          {getInitials(childName)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#243B53] truncate">
                            {childName}
                          </div>
                          <div className="text-[11px] text-zinc-500 truncate">
                            {child.email || "No email provided"}
                          </div>
                          {(child.educationStage || child.grade) && (
                            <div className="flex items-center gap-1.5 mt-1">
                              {child.educationStage && (
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#243B53]/10 text-[#243B53]">
                                  {child.educationStage}
                                </span>
                              )}
                              {child.grade && (
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 text-[#B45309] border border-amber-200/70">
                                  {child.grade}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {childHref && (
                        <Link
                          href={childHref}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#243B53] text-[#243B53] hover:text-white border border-zinc-200 hover:border-[#243B53] text-[11px] font-semibold transition-colors shrink-0"
                        >
                          <span>Profile</span>
                          <ExternalLink className="size-3" />
                        </Link>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB: LINKED CHILDREN */}
      {activeTab === "children" && (
        <section className="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-2xs flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-100">
            <div>
              <h2 className="text-sm font-bold text-[#243B53]">
                Linked Student Accounts
              </h2>
              <p className="text-xs text-zinc-400">
                All students linked to this parent account
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#243B53]/10 text-[#243B53]">
                {linkedStudents.length}{" "}
                {linkedStudents.length === 1 ? "Student" : "Students"}
              </span>
              <PermissionGate anyPermissions={["identity.parent.update", "identity.user.update"]}>
                <Link
                  href={`/parent/${parentId}/edit`}
                  className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-[#B45309] border border-amber-200/80 text-xs font-semibold transition-colors"
                >
                  <Pencil className="size-3" />
                  <span>Manage Links</span>
                </Link>
              </PermissionGate>
            </div>
          </div>

          {linkedStudents.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No Linked Children"
              description="This parent does not have any linked students yet. Use Edit Parent to connect existing student accounts."
              action={
                <Link
                  href={`/parent/${parentId}/edit`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#243B53] hover:bg-[#1E3348] text-white text-xs font-semibold transition-colors"
                >
                  <Pencil className="size-3.5" />
                  <span>Link Students</span>
                </Link>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-zinc-100 bg-zinc-50/70 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Stage / Grade</th>
                    <th className="py-3 px-4">Relationship</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {linkedStudents.map((child, idx) => {
                    const childName = child.fullName || child.name || `Student ${idx + 1}`
                    const stageGrade = [child.educationStage, child.grade]
                      .filter(Boolean)
                      .join(" · ")
                    return (
                      <tr
                        key={child.id || idx}
                        className="hover:bg-zinc-50/70 transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="size-8 rounded-lg bg-[#243B53] text-[#FFB543] font-bold text-[11px] flex items-center justify-center shrink-0">
                              {getInitials(childName)}
                            </div>
                            <span className="font-bold text-[#243B53]">
                              {childName}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-zinc-600">
                          {child.email || "—"}
                        </td>
                        <td className="py-3.5 px-4 text-zinc-600">
                          {stageGrade || "—"}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                            <span className="size-1.5 rounded-full bg-emerald-500" />
                            Linked
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {child.id ? (
                            <Link
                              href={`/student/${child.id}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#243B53] hover:bg-[#1E3348] text-white text-[11px] font-semibold transition-colors"
                            >
                              <span>View Student</span>
                              <ExternalLink className="size-3" />
                            </Link>
                          ) : (
                            <span className="text-zinc-400">—</span>
                          )}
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
    </main>
  )
}
