"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ChevronLeft,
  Trash2,
  Pencil,
  Video,
  Calendar,
  Clock,
  BookOpen,
} from "lucide-react"
import { NormalizedSessionDetail } from "../../utils/sessionDetail.utils"

export interface SessionDetailHeaderProps {
  session: NormalizedSessionDetail
  onDeleteSession: () => void
  isDeleting: boolean
}

export function SessionDetailHeader({
  session,
  onDeleteSession,
  isDeleting,
}: SessionDetailHeaderProps) {
  const router = useRouter()

  return (
    <div className="flex flex-col gap-5">
      {/* Back button */}
      <div>
        <Link
          href="/sessions"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#243B53]/75 hover:text-[#243B53] transition-colors cursor-pointer"
        >
          <ChevronLeft className="size-4" />
          <span>Back to All Sessions</span>
        </Link>
      </div>

      {/* Navy + Orange Session Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] text-white p-6 md:p-8 shadow-md border border-[#243B53]/20">
        <div className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-[#FFB543]/22 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 size-60 rounded-full bg-[#F59E0B]/14 blur-3xl" />

        <div className="relative z-10 flex flex-wrap items-start justify-between gap-5">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${session.statusStyle.badge} shadow-2xs`}
              >
                <span className={`size-1.5 rounded-full ${session.statusStyle.dot}`} />
                {session.status}
              </span>
              {session.isLive && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-200 border border-rose-400/35">
                  <span className="size-1.5 rounded-full bg-rose-400 animate-pulse" />
                  Live Now
                </span>
              )}
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Session {session.sessionNumber}
            </h1>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-200/85">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="size-3.5 text-[#FFB543]" />
                {session.subjectOrCourse}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5 text-[#FFB543]" />
                {session.date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 text-[#FFB543]" />
                {session.startTime}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {session.meetingUrl && (
              <a
                href={session.meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 rounded-xl border border-emerald-400/35 bg-emerald-500/20 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/30 transition-colors flex items-center gap-1.5"
              >
                <Video className="size-3.5" />
                <span>Join Meeting</span>
              </a>
            )}

            <button
              type="button"
              onClick={onDeleteSession}
              disabled={isDeleting}
              className="h-10 px-4 rounded-xl border border-white/20 bg-white/10 hover:bg-rose-500/20 hover:border-rose-300/40 text-xs font-semibold text-rose-200 transition-colors flex items-center gap-1.5 cursor-pointer active:scale-[0.98] disabled:opacity-50"
            >
              <Trash2 className="size-3.5" />
              <span>Delete</span>
            </button>

            <button
              type="button"
              onClick={() => router.push(`/sessions/${session.id}/edit`)}
              className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-xs font-bold text-[#1E3348] shadow-sm transition-all flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"
            >
              <Pencil className="size-3.5 stroke-[2.2]" />
              <span>Edit</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
