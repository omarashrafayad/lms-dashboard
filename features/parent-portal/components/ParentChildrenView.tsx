"use client"

import * as React from "react"
import Link from "next/link"
import {
  Users,
  GraduationCap,
  BarChart3,
  FileCheck,
  ArrowRight,
  Search,
  CheckCircle2,
  User,
  Loader2,
  AlertCircle,
  Mail,
  Calendar,
} from "lucide-react"
import { useParentChildren } from "../hooks/useParentPortal"
import { useParentPortalStore } from "../stores/useParentPortalStore"

export function ParentChildrenView() {
  const [search, setSearch] = React.useState("")
  const setSelectedChildId = useParentPortalStore((s) => s.setSelectedChildId)
  const { data: children = [], isLoading, isError, refetch } = useParentChildren()

  const filteredChildren = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return children
    return children.filter(
      (c) =>
        (c.fullName || "").toLowerCase().includes(q) ||
        (c.grade || "").toLowerCase().includes(q) ||
        (c.studentCode || "").toLowerCase().includes(q) ||
        (c.academicStage || "").toLowerCase().includes(q)
    )
  }, [children, search])

  const activeCount = children.filter((c) => c.isActive).length
  const uniqueSystems = new Set(
    children.map((c) => c.educationSystem).filter(Boolean)
  ).size

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-3xl bg-zinc-200/70 animate-pulse"
            />
          ))}
        </div>
        <div className="p-12 rounded-3xl bg-white border border-zinc-200/80 flex items-center justify-center gap-2 text-xs font-semibold text-zinc-500">
          <Loader2 className="size-5 animate-spin text-brand-orange" />
          <span>Loading children profiles...</span>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3 shadow-2xs">
        <AlertCircle className="size-10 text-rose-500" />
        <h3 className="text-base font-bold text-zinc-900">
          Unable to load children list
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

  return (
    <div className="flex flex-col gap-7">
      {/* Top Family Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-zinc-500">
              Enrolled Children
            </span>
            <span className="text-2xl font-extrabold text-zinc-900">
              {children.length}
            </span>
          </div>
          <div className="size-11 rounded-2xl bg-amber-50 text-brand-orange border border-amber-200/60 flex items-center justify-center">
            <Users className="size-5" />
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-zinc-500">
              Active Accounts
            </span>
            <span className="text-2xl font-extrabold text-zinc-900">
              {activeCount}
            </span>
          </div>
          <div className="size-11 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/60 flex items-center justify-center">
            <CheckCircle2 className="size-5" />
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-zinc-500">
              Education Systems
            </span>
            <span className="text-2xl font-extrabold text-zinc-900">
              {uniqueSystems}
            </span>
          </div>
          <div className="size-11 rounded-2xl bg-blue-50 text-blue-600 border border-blue-200/60 flex items-center justify-center">
            <GraduationCap className="size-5" />
          </div>
        </div>
      </section>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-zinc-900">
            Children Profiles
          </h2>
          <p className="text-xs text-zinc-500">
            Select a child to inspect their full academic profile, subjects, and
            grades
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="size-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, grade, or code..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-zinc-200/90 text-xs font-medium text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15 transition-all"
          />
        </div>
      </div>

      {/* Children Cards Grid */}
      {filteredChildren.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredChildren.map((child) => {
            const displayName = child.fullName || child.userName || "Student"
            return (
              <div
                key={child.studentId}
                className="rounded-3xl bg-white border border-zinc-200/80 hover:border-brand-orange shadow-2xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
              >
                {/* Card Header */}
                <div className="p-6 flex flex-col gap-5">
                  <div className="flex items-start gap-4">
                    <div className="size-16 rounded-2xl overflow-hidden border-2 border-brand-orange/70 shrink-0 bg-zinc-100 flex items-center justify-center">
                      {child.profilePhotoUrl ? (
                        <img
                          src={child.profilePhotoUrl}
                          alt={displayName}
                          className="size-full object-cover"
                        />
                      ) : (
                        <User className="size-7 text-zinc-400" />
                      )}
                    </div>
                    <div className="flex flex-col gap-1 min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200/60 truncate">
                          {child.academicStage || "Student"}
                        </span>
                        {child.studentCode && (
                          <span className="text-[11px] font-semibold text-zinc-400 shrink-0">
                            {child.studentCode}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-extrabold text-zinc-900 truncate mt-0.5">
                        {displayName}
                      </h3>
                      <p className="text-xs text-zinc-500 truncate">
                        {child.grade || "Enrolled Grade"}
                      </p>
                    </div>
                  </div>

                  {/* Education System & Status */}
                  <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-zinc-50 border border-zinc-100">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                        System
                      </span>
                      <span className="text-xs font-bold text-zinc-800 truncate">
                        {child.educationSystem || "—"}
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                        Status
                      </span>
                      <span
                        className={`text-xs font-bold flex items-center gap-1 ${
                          child.isActive ? "text-emerald-700" : "text-zinc-500"
                        }`}
                      >
                        <CheckCircle2 className="size-3.5" />
                        {child.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>

                  {/* Contact / DOB info */}
                  <div className="flex flex-col gap-1.5 text-[11px] text-zinc-500">
                    {child.email && (
                      <span className="flex items-center gap-1.5 truncate">
                        <Mail className="size-3.5 text-zinc-400 shrink-0" />
                        <span className="truncate">{child.email}</span>
                      </span>
                    )}
                    {child.dateOfBirth && (
                      <span className="flex items-center gap-1.5">
                        <Calendar className="size-3.5 text-zinc-400 shrink-0" />
                        <span>
                          DOB:{" "}
                          {new Date(child.dateOfBirth).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            }
                          )}
                        </span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="px-6 py-4 bg-zinc-50/80 border-t border-zinc-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Link
                      href="/parent/performance"
                      onClick={() => setSelectedChildId(child.studentId)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-zinc-200 hover:border-brand-orange text-zinc-700 text-[11px] font-bold transition-colors"
                    >
                      <BarChart3 className="size-3.5 text-brand-orange" />
                      <span>Performance</span>
                    </Link>
                    <Link
                      href="/parent/exams"
                      onClick={() => setSelectedChildId(child.studentId)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-zinc-200 hover:border-brand-orange text-zinc-700 text-[11px] font-bold transition-colors"
                    >
                      <FileCheck className="size-3.5 text-brand-orange" />
                      <span>Exams</span>
                    </Link>
                  </div>

                  <Link
                    href={`/parent/children/${child.studentId}`}
                    onClick={() => setSelectedChildId(child.studentId)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-brand-orange text-white text-[11px] font-bold transition-colors"
                  >
                    <span>Details</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="p-12 rounded-3xl bg-white border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
          No linked children found.
        </div>
      )}
    </div>
  )
}
