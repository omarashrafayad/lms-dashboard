"use client"

import * as React from "react"
import {
  X,
  Receipt,
  Calendar,
  Clock,
  User,
  BookOpen,
  DollarSign,
  FileText,
  Loader2,
  AlertCircle,
  Hash,
} from "lucide-react"
import { useTeacherTransactionDetail } from "../hooks/useTeacherPortal"

interface TeacherTransactionDetailModalProps {
  sessionId: string | null
  isOpen: boolean
  onClose: () => void
}

export function TeacherTransactionDetailModal({
  sessionId,
  isOpen,
  onClose,
}: TeacherTransactionDetailModalProps) {
  const { data, isLoading, isError, refetch } = useTeacherTransactionDetail(
    isOpen && sessionId ? sessionId : ""
  )

  if (!isOpen || !sessionId) return null

  const formatDateTime = (iso?: string) => {
    if (!iso) return "â€”"
    try {
      return new Date(iso).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    } catch {
      return iso
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E3A54]/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-zinc-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 bg-zinc-50">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-brand-orange text-white shadow-2xs">
              <Receipt className="size-4" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-zinc-900">
                Transaction Details
              </h3>
              {data?.referenceNumber && (
                <span className="text-[11px] font-mono text-zinc-500">
                  Ref: {data.referenceNumber}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="size-8 rounded-full bg-[#243B53] hover:bg-[#1E3348] text-white flex items-center justify-center cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex flex-col gap-5 text-xs">
          {isLoading ? (
            <div className="p-12 flex flex-col items-center justify-center gap-3">
              <Loader2 className="size-8 animate-spin text-brand-orange" />
              <span className="text-xs font-semibold text-zinc-500">
                Loading transaction details...
              </span>
            </div>
          ) : isError || !data ? (
            <div className="p-8 text-center flex flex-col items-center gap-3">
              <AlertCircle className="size-10 text-rose-500" />
              <h4 className="text-sm font-bold text-zinc-900">
                Could not load transaction details
              </h4>
              <button
                type="button"
                onClick={() => refetch()}
                className="px-4 py-2 rounded-xl bg-brand-orange text-white font-bold text-xs cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              {/* Amount Banner */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-[#243B53] to-[#1E3A54] text-white flex items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    Session Payout Amount
                  </span>
                  <span className="text-3xl font-extrabold tracking-tight flex items-center gap-1">
                    <DollarSign className="size-6 text-brand-orange" />
                    {Number(data.amount ?? 0).toLocaleString()}
                  </span>
                </div>
                <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase bg-brand-orange text-white">
                  {data.status || "Completed"}
                </span>
              </div>

              {/* Meta Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                  <span className="text-[10px] text-zinc-400 font-bold uppercase block">
                    Session Title
                  </span>
                  <span className="font-bold text-zinc-900 mt-0.5 block">
                    {data.title || "â€”"}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                  <span className="text-[10px] text-zinc-400 font-bold uppercase flex items-center gap-1">
                    <Hash className="size-3 text-brand-orange" /> Reference Number
                  </span>
                  <span className="font-mono font-bold text-zinc-900 mt-0.5 block">
                    {data.referenceNumber || data.sessionId}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                  <span className="text-[10px] text-zinc-400 font-bold uppercase flex items-center gap-1">
                    <User className="size-3 text-brand-orange" /> Student
                  </span>
                  <span className="font-bold text-zinc-900 mt-0.5 block">
                    {data.studentName || "â€”"}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                  <span className="text-[10px] text-zinc-400 font-bold uppercase flex items-center gap-1">
                    <BookOpen className="size-3 text-brand-orange" /> Subject / Course
                  </span>
                  <span className="font-bold text-zinc-900 mt-0.5 block">
                    {data.subjectName || data.courseName || "â€”"}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                  <span className="text-[10px] text-zinc-400 font-bold uppercase flex items-center gap-1">
                    <Calendar className="size-3 text-brand-orange" /> Scheduled Start
                  </span>
                  <span className="font-semibold text-zinc-800 mt-0.5 block">
                    {formatDateTime(data.scheduledStart)}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/70">
                  <span className="text-[10px] text-zinc-400 font-bold uppercase flex items-center gap-1">
                    <Clock className="size-3 text-brand-orange" /> Duration & Type
                  </span>
                  <span className="font-semibold text-zinc-800 mt-0.5 block">
                    {data.durationMinutes} mins â€¢ {data.sessionType || "Live"}
                  </span>
                </div>
              </div>

              {data.notes && (
                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/70 flex flex-col gap-1">
                  <span className="text-[10px] font-bold uppercase text-amber-900 flex items-center gap-1">
                    <FileText className="size-3" /> Notes
                  </span>
                  <p className="text-zinc-700 leading-relaxed">{data.notes}</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-zinc-100 bg-zinc-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
