"use client"

import * as React from "react"
import {
  DollarSign,
  Clock,
  ArrowRight,
  Percent,
  Wallet,
} from "lucide-react"
import { TeacherFinanceSummary } from "../../types/teacherProfile.types"
import { useTeacherDues, useMyTeacherFinance } from "../../hooks/useTeachers"
import LoadingSpinner from "@/components/shared/LoadingSpinner"

export interface TeacherFinanceTabProps {
  teacherId?: string
  isMe?: boolean
  finance?: TeacherFinanceSummary
  onViewTransactions?: () => void
  onViewPaymentRequests?: () => void
}

export function TeacherFinanceTab({
  teacherId,
  isMe = false,
  onViewTransactions,
  onViewPaymentRequests,
}: TeacherFinanceTabProps) {
  const [fromDate, setFromDate] = React.useState("")
  const [toDate, setToDate] = React.useState("")

  const dateParams = React.useMemo(
    () => ({
      from: fromDate ? new Date(fromDate).toISOString() : undefined,
      to: toDate ? new Date(toDate).toISOString() : undefined,
    }),
    [fromDate, toDate]
  )

  const {
    data: otherDues,
    isLoading: isOtherLoading,
    isError: isOtherError,
  } = useTeacherDues(teacherId || "", dateParams, { enabled: !isMe && !!teacherId })

  const {
    data: myDues,
    isLoading: isMyLoading,
    isError: isMyError,
  } = useMyTeacherFinance(dateParams, { enabled: isMe })

  const duesReport = isMe ? myDues : otherDues
  const isLoading = isMe ? isMyLoading : isOtherLoading
  const isError = isMe ? isMyError : isOtherError

  const teacherDuesItem = duesReport?.items?.[0]
  const totals = duesReport?.totals

  const netAmount = teacherDuesItem?.netAmount ?? totals?.netAmount ?? 0
  const grossAmount = teacherDuesItem?.grossAmount ?? totals?.grossAmount ?? 0
  const commissionAmount =
    teacherDuesItem?.commissionAmount ?? totals?.commissionAmount ?? 0
  const deliveredMinutes =
    teacherDuesItem?.deliveredMinutes ?? totals?.deliveredMinutes ?? 0
  const deliveredHours =
    teacherDuesItem?.deliveredHours ??
    (deliveredMinutes ? Number((deliveredMinutes / 60).toFixed(1)) : 0)
  const deliveredSessions =
    teacherDuesItem?.deliveredSessions ?? totals?.deliveredSessions ?? 0
  const costPerHour = teacherDuesItem?.costPerHour ?? null
  const commissionPercentage = teacherDuesItem?.applicationPercentage ?? null

  const hasDuesData =
    Boolean(duesReport) &&
    (deliveredSessions > 0 ||
      deliveredMinutes > 0 ||
      Number(netAmount) > 0 ||
      Number(grossAmount) > 0 ||
      Number(commissionAmount) > 0)

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Date Range Filter Header */}
      <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-[#243B53]/10 text-[#243B53] flex items-center justify-center">
            <DollarSign className="size-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#243B53]">
              Financial Statement & Dues
            </h3>
            <p className="text-xs text-zinc-500">
              Live dues calculated from completed sessions and commission rules.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-zinc-500">From:</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="h-9 px-3 rounded-xl border border-zinc-200 text-xs bg-white text-zinc-800 shadow-2xs focus:outline-hidden focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-zinc-500">To:</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="h-9 px-3 rounded-xl border border-zinc-200 text-xs bg-white text-zinc-800 shadow-2xs focus:outline-hidden focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
          {(fromDate || toDate) && (
            <button
              type="button"
              onClick={() => {
                setFromDate("")
                setToDate("")
              }}
              className="h-9 px-3 rounded-xl border border-zinc-200 bg-zinc-50 text-xs text-zinc-600 hover:bg-zinc-100 transition-colors cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="p-12 bg-white rounded-2xl border border-zinc-200/80">
          <LoadingSpinner title="Loading teacher dues..." />
        </div>
      ) : isError ? (
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-12 text-center flex flex-col items-center gap-3 shadow-2xs">
          <div className="size-12 rounded-2xl bg-[#243B53]/10 text-[#243B53] flex items-center justify-center">
            <Wallet className="size-5" />
          </div>
          <h4 className="text-sm font-bold text-[#243B53]">No Financial Data Available</h4>
          <p className="text-xs text-zinc-500 max-w-md">
            No dues or financial records could be loaded from the server for this teacher.
          </p>
        </div>
      ) : !hasDuesData ? (
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-12 text-center flex flex-col items-center gap-3 shadow-2xs">
          <div className="size-12 rounded-2xl bg-[#243B53]/10 text-[#243B53] flex items-center justify-center">
            <Wallet className="size-5" />
          </div>
          <h4 className="text-sm font-bold text-[#243B53]">No Dues or Earnings Recorded Yet</h4>
          <p className="text-xs text-zinc-500 max-w-md">
            This teacher has no delivered billable sessions or financial dues for the selected period.
          </p>
        </div>
      ) : (
        <>
          {/* 4 Real Financial KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs">
              <div className="size-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
                <DollarSign className="size-4" />
              </div>
              <span className="text-2xl font-bold text-[#243B53] block">
                {Number(netAmount).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                <span className="text-xs font-semibold text-zinc-400">EGP</span>
              </span>
              <span className="text-xs text-zinc-500 mt-1 block">Net Teacher Dues</span>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs">
              <div className="size-9 rounded-xl bg-[#243B53]/10 text-[#243B53] flex items-center justify-center mb-3">
                <DollarSign className="size-4" />
              </div>
              <span className="text-2xl font-bold text-[#243B53] block">
                {Number(grossAmount).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                <span className="text-xs font-semibold text-zinc-400">EGP</span>
              </span>
              <span className="text-xs text-zinc-500 mt-1 block">Gross Earnings</span>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs">
              <div className="size-9 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center mb-3">
                <Percent className="size-4" />
              </div>
              <span className="text-2xl font-bold text-[#D97706] block">
                {Number(commissionAmount).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                <span className="text-xs font-semibold text-zinc-400">EGP</span>
              </span>
              <span className="text-xs text-zinc-500 mt-1 block">
                Platform Commission
                {commissionPercentage !== null ? ` (${commissionPercentage}%)` : ""}
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs">
              <div className="size-9 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center mb-3">
                <Clock className="size-4" />
              </div>
              <span className="text-2xl font-bold text-[#243B53] block">
                {deliveredHours} hrs
              </span>
              <span className="text-xs text-zinc-500 mt-1 block">
                Delivered Hours ({deliveredSessions} sessions)
              </span>
            </div>
          </div>

          {/* Rate & Commission Breakdown */}
          <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-2xs p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h3 className="text-sm font-bold text-[#243B53]">
                Rate & Commission Breakdown
              </h3>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border text-emerald-700 bg-emerald-50 border-emerald-200/60">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Live Backend Calculation
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="flex flex-col gap-1 p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-200/60">
                <span className="text-zinc-500">Hourly Base Rate</span>
                <span className="font-bold text-[#243B53] text-sm">
                  {costPerHour !== null ? `${costPerHour} EGP / hr` : "—"}
                </span>
              </div>

              <div className="flex flex-col gap-1 p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-200/60">
                <span className="text-zinc-500">Platform Commission</span>
                <span className="font-bold text-[#243B53] text-sm">
                  {commissionPercentage !== null
                    ? `${commissionPercentage}%${
                        teacherDuesItem?.applicationPercentageSource
                          ? ` (${teacherDuesItem.applicationPercentageSource})`
                          : ""
                      }`
                    : "—"}
                </span>
              </div>

              <div className="flex flex-col gap-1 p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-200/60">
                <span className="text-zinc-500">Delivered Sessions</span>
                <span className="font-bold text-[#243B53] text-sm">
                  {deliveredSessions}
                </span>
              </div>

              <div className="flex flex-col gap-1 p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-200/60">
                <span className="text-zinc-500">Billed Minutes</span>
                <span className="font-bold text-[#243B53] text-sm">
                  {deliveredMinutes} mins
                </span>
              </div>
            </div>

            {(onViewTransactions || onViewPaymentRequests) && (
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-zinc-100">
                {onViewTransactions && (
                  <button
                    type="button"
                    onClick={onViewTransactions}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-xs font-semibold text-zinc-800 transition-colors cursor-pointer"
                  >
                    <span>View Payout Transactions</span>
                    <ArrowRight className="size-3.5 text-zinc-400" />
                  </button>
                )}
                {onViewPaymentRequests && (
                  <button
                    type="button"
                    onClick={onViewPaymentRequests}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-xs font-semibold text-zinc-800 transition-colors cursor-pointer"
                  >
                    <span>View Payout Requests</span>
                    <ArrowRight className="size-3.5 text-zinc-400" />
                  </button>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
