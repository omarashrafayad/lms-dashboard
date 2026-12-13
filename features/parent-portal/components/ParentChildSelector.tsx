"use client"

import * as React from "react"
import { Check, GraduationCap, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { ParentApiChildDto } from "../types/parentApi.types"
import { useParentChildren } from "../hooks/useParentPortal"
import { useParentPortalStore } from "../stores/useParentPortalStore"

interface ParentChildSelectorProps {
  childrenList?: ParentApiChildDto[]
  title?: string
  subtitle?: string
  className?: string
}

export function ParentChildSelector({
  childrenList,
  title = "Select Child Context",
  subtitle = "Switch between your children to view their personalized academic insights",
  className,
}: ParentChildSelectorProps) {
  const selectedChildId = useParentPortalStore((s) => s.selectedChildId)
  const setSelectedChildId = useParentPortalStore((s) => s.setSelectedChildId)

  const { data: fetchedChildren, isLoading } = useParentChildren()
  const list = childrenList ?? fetchedChildren ?? []

  // Auto-select the first child if none is selected yet
  React.useEffect(() => {
    if (list.length > 0) {
      const exists = list.some((c) => c.studentId === selectedChildId)
      if (!selectedChildId || !exists) {
        setSelectedChildId(list[0].studentId)
      }
    }
  }, [list, selectedChildId, setSelectedChildId])

  if (!childrenList && isLoading) {
    return (
      <section
        className={cn(
          "p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-4",
          className
        )}
      >
        <div className="h-5 w-44 rounded-lg bg-zinc-200/70 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-20 rounded-2xl bg-zinc-100 animate-pulse"
            />
          ))}
        </div>
      </section>
    )
  }

  if (list.length === 0) {
    return null
  }

  return (
    <section
      className={cn(
        "p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-4",
        className
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold text-zinc-900">{title}</h2>
          <p className="text-xs text-zinc-500">{subtitle}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200/60 text-[11px] font-bold self-start sm:self-auto">
          <GraduationCap className="size-3.5 text-brand-orange" />
          <span>{list.length} Enrolled {list.length === 1 ? "Child" : "Children"}</span>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {list.map((child) => {
          const isSelected = child.studentId === selectedChildId
          const displayName = child.fullName || child.userName || "Student"
          return (
            <button
              key={child.studentId}
              type="button"
              onClick={() => setSelectedChildId(child.studentId)}
              className={cn(
                "relative flex items-center gap-3.5 p-3.5 rounded-2xl border text-left transition-all cursor-pointer group",
                isSelected
                  ? "bg-[#FFF9F2] border-brand-orange ring-2 ring-brand-orange/15 shadow-sm"
                  : "bg-zinc-50/70 border-zinc-200/80 hover:border-zinc-300 hover:bg-white"
              )}
            >
              <div
                className={cn(
                  "relative size-12 rounded-xl overflow-hidden shrink-0 border-2 transition-colors bg-zinc-100 flex items-center justify-center",
                  isSelected ? "border-brand-orange" : "border-zinc-200"
                )}
              >
                {child.profilePhotoUrl ? (
                  <img
                    src={child.profilePhotoUrl}
                    alt={displayName}
                    className="size-full object-cover"
                  />
                ) : (
                  <User className="size-5 text-zinc-400" />
                )}
              </div>

              <div className="flex flex-col min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-extrabold text-zinc-900 truncate">
                    {displayName}
                  </span>
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0",
                      child.isActive
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-zinc-200 text-zinc-600"
                    )}
                  >
                    {child.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-zinc-500 truncate">
                  {child.grade || child.academicStage || "Student"}
                </span>
                <span className="text-[10px] text-zinc-400 truncate">
                  {[child.educationSystem, child.studentCode]
                    .filter(Boolean)
                    .join(" • ") || "Enrolled Student"}
                </span>
              </div>

              {isSelected && (
                <span className="size-6 rounded-full bg-brand-orange text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Check className="size-3.5 stroke-[3]" />
                </span>
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}
