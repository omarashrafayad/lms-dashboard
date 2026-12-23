"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import UniTable, { type UniTableColumn } from "@/components/shared/uniTable"
import { ApiTeacher } from "../types/teacher.types"
import { cn } from "@/lib/utils"
import { TeacherRowActions } from "./TeacherRowActions"

export interface TeacherTableProps {
  data: ApiTeacher[]
  serverPagination?: {
    currentPage: number
    totalPages: number
    totalItems: number
    onPageChange: (page: number) => void
    pageSizeOptions?: number[]
    onPageSizeChange?: (pageSize: number) => void
  }
  pageSize?: number
}

const AVATAR_COLORS = [
  "bg-amber-100 text-amber-700",
  "bg-sky-100 text-sky-700",
  "bg-emerald-100 text-emerald-700",
  "bg-purple-100 text-purple-700",
  "bg-rose-100 text-rose-700",
  "bg-indigo-100 text-indigo-700",
]

function getAvatarInitials(name?: string): string {
  const parts = (name || "T").trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "TC"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

function getAvatarColor(key: string): string {
  let hash = 0
  for (let i = 0; i < key.length; i++) {
    hash = (hash << 5) - hash + key.charCodeAt(i)
    hash |= 0
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return "Recently"
  try {
    const date = new Date(dateStr)
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      })
    }
  } catch { }
  return "Recently"
}

export function TeacherTable({ data, serverPagination, pageSize }: TeacherTableProps) {
  const columns = React.useMemo<UniTableColumn<ApiTeacher>[]>(
    () => [
      {
        id: "teacher",
        header: "TEACHER",
        headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, teacher) => {
          const initials = getAvatarInitials(teacher.fullName)
          const colorClass = getAvatarColor(teacher.id || teacher.fullName || "")
          const photoUrl = teacher.profilePhotoUrl || teacher.profileImage
          return (
            <Link
              href={`/teacher/${teacher.id}`}
              className="flex items-center gap-3 group/teacher cursor-pointer"
            >
              {photoUrl ? (
                <Image
                  src={photoUrl}
                  alt={teacher.fullName || "Teacher"}
                  width={36}
                  height={36}
                  className="size-9 rounded-full object-cover shrink-0 border border-zinc-200 transition-transform group-hover/teacher:scale-105"
                />
              ) : (
                <div
                  className={cn(
                    "size-9 rounded-full font-semibold text-xs flex items-center justify-center shrink-0 select-none transition-transform group-hover/teacher:scale-105",
                    colorClass
                  )}
                >
                  {initials}
                </div>
              )}
              <span className="font-bold text-sm text-zinc-900 leading-tight group-hover/teacher:text-brand-orange transition-colors">
                {teacher.fullName || "Unnamed Teacher"}
              </span>
            </Link>
          )
        },
      },
      {
        id: "email_phone",
        header: "EMAIL / PHONE",
        headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, teacher) => (
          <div className="flex flex-col">
            <span className="text-sm text-zinc-700 leading-tight">
              {teacher.email || "—"}
            </span>
            <span className="text-xs text-zinc-400 font-normal mt-0.5">
              {teacher.phoneNumber || "—"}
            </span>
          </div>
        ),
      },
      {
        id: "subjects",
        header: "SUBJECTS",
        headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, teacher) => {
          const subjects = Array.from(
            new Set(
              (teacher.specializations || [])
                .map((e) => e.subjectName)
                .filter(Boolean) as string[]
            )
          )
          return (
            <span className="text-sm text-zinc-600">
              {subjects.length > 0 ? subjects.join(", ") : "—"}
            </span>
          )
        },
      },
      {
        id: "academicStageName",
        header: "ACADEMIC STAGE",
        headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, teacher) => {
          const stages = Array.from(
            new Set(
              (teacher.specializations || [])
                .map((e) => e.academicStageName)
                .filter(Boolean) as string[]
            )
          )
          return (
            <span className="text-sm text-zinc-600">
              {stages.length > 0 ? stages.join(", ") : teacher.educationStage || "—"}
            </span>
          )
        },
      },
      {
        id: "Rating",
        header: "RATING",
        headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, teacher) => {
          const ratingValue = teacher.rating ?? teacher.reviews?.averageRating
          return (
            <span className="text-sm text-zinc-600">
              {ratingValue !== null && ratingValue !== undefined
                ? Number(ratingValue).toFixed(1)
                : "—"}
            </span>
          )
        },
      },
      {
        id: "status",
        header: "STATUS",
        headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, teacher) => {
          const isActive = teacher.isActive
          return (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border",
                isActive
                  ? "text-emerald-700 bg-emerald-50 border-emerald-200/70"
                  : "text-zinc-600 bg-zinc-100 border-zinc-200"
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
          )
        },
      },
      {
        id: "last_active",
        header: "LAST ACTIVE",
        headerClassName: "text-[11px] font-semibold tracking-wider text-zinc-400 uppercase",
        cell: (_, teacher) => (
          <span className="text-sm text-zinc-500">
            {formatDate(teacher.lastActivity || teacher.createdAt)}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        className: "w-10 text-right",
        cell: (_, teacher) => <TeacherRowActions teacher={teacher} />,
      },
    ],
    []
  )

  return (
    <div className="w-full">
      <UniTable
        data={data}
        columns={columns}
        enablePagination={false}
        serverPagination={serverPagination}
        pageSize={pageSize}
        itemLabel="teachers"
        emptyMessage="No teachers found matching your filters"
        className="rounded-2xl border-zinc-200/80 shadow-2xs"
      />
    </div>
  )
}
