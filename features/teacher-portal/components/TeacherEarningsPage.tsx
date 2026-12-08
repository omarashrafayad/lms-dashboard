"use client"

import * as React from "react"
import {
  DollarSign,
  Wallet,
  Clock,
  Receipt,
  RefreshCw,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Eye,
} from "lucide-react"
import {
  useTeacherMobileFinance,
  useTeacherFinanceTransactions,
} from "../hooks/useTeacherPortal"
import { TeacherApiTransactionItem } from "../types/teacherApi.types"
import { TeacherTransactionDetailModal } from "./TeacherTransactionDetailModal"

export function TeacherEarningsPage() {
  const [activeTab, setActiveTab] = React.useState<"overview" | "ledger">("overview")
  const [financePage, setFinancePage] = React.useState(1)
  const [txPage, setTxPage] = React.useState(1)
  const pageSize = 8
  const [selectedSessionId, setSelectedSessionId] = React.useState<string | null>(
    null
  )

  const {
    data: financeData,
    isLoading: isFinanceLoading,
    isError: isFinanceError,
    refetch: refetchFinance,
    isFetching: isFinanceFetching,
  } = useTeacherMobileFinance({ page: financePage, pageSize })

  const {
    data: txListData,
    isLoading: isTxLoading,
    isError: isTxError,
    refetch: refetchTx,
    isFetching: isTxFetching,
  } = useTeacherFinanceTransactions({ page: txPage, pageSize })

  const isLoading = activeTab === "overview" ? isFinanceLoading : isTxLoading
  const isError = activeTab === "overview" ? isFinanceError : isTxError
  const isFetching = isFinanceFetching || isTxFetching

  const transactions: TeacherApiTransactionItem[] =
    activeTab === "overview"
      ? financeData?.transactions || []
      : txListData?.items || []

  const totalCount =
    activeTab === "overview"
      ? financeData?.totalCount ?? transactions.length
      : txListData?.totalCount ?? transactions.length

  const totalPages =
    activeTab === "overview"
      ? Math.max(1, Math.ceil(totalCount / pageSize))
      : txListData?.totalPages ?? Math.max(1, Math.ceil(totalCount / pageSize))

  const currentPage = activeTab === "overview" ? financePage : txPage
  const setCurrentPage = activeTab === "overview" ? setFinancePage : setTxPage

  const formatDate = (iso?: string) => {
    if (!iso) return "—"
    try {
      return new Date(iso).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    } catch {
      return iso
    }
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
              <DollarSign className="size-5" />
            </span>
            <h1 className="text-xl font-extrabold text-zinc-900 tracking-tight">
              Earnings & Finance
            </h1>
          </div>
          <p className="text-xs text-zinc-500">
            Track total earnings, available balance, pending payouts, and detailed session transactions
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            refetchFinance()
            refetchTx()
          }}
          disabled={isFetching}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs shadow-2xs transition-all cursor-pointer w-fit"
        >
          <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
          <span>Refresh Finance</span>
        </button>
      </div>

      {/* 3 Financial KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-6 rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-amber-950 text-white shadow-md flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-amber-300">
              Available Balance
            </span>
            <span className="text-3xl font-extrabold tracking-tight">
              {Number(financeData?.availableBalance ?? 0).toLocaleString()} EGP
            </span>
            <span className="text-[11px] text-zinc-300">Ready for withdrawal</span>
          </div>
          <div className="size-12 rounded-2xl bg-brand-orange text-white flex items-center justify-center shrink-0">
            <Wallet className="size-6" />
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-zinc-500">Total Earnings</span>
            <span className="text-3xl font-extrabold text-zinc-900 tracking-tight">
              {Number(financeData?.totalEarnings ?? 0).toLocaleString()} EGP
            </span>
            <span className="text-[11px] text-zinc-400">Cumulative net revenue</span>
          </div>
          <div className="size-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/60 flex items-center justify-center shrink-0">
            <DollarSign className="size-6" />
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-zinc-500">Pending Amount</span>
            <span className="text-3xl font-extrabold text-zinc-900 tracking-tight">
              {Number(financeData?.pendingAmount ?? 0).toLocaleString()} EGP
            </span>
            <span className="text-[11px] text-zinc-400">In clearing cycle</span>
          </div>
          <div className="size-12 rounded-2xl bg-amber-50 text-brand-orange border border-amber-200/60 flex items-center justify-center shrink-0">
            <Clock className="size-6" />
          </div>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-zinc-100 border border-zinc-200/70 max-w-fit">
        {[
          { key: "overview", label: "Finance Overview" },
          { key: "ledger", label: "All Transactions Ledger" },
        ].map((tab) => {
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? "bg-brand-orange text-white shadow-2xs"
                  : "bg-zinc-800/80 text-white hover:bg-zinc-900"
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Transactions List / Table */}
      <div className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="size-4 text-brand-orange" />
            <h2 className="text-base font-extrabold text-zinc-900">
              {activeTab === "overview"
                ? "Recent Finance Transactions"
                : "Complete Transactions History"}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900">
              {totalCount}
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="p-12 flex flex-col items-center justify-center gap-3">
            <Loader2 className="size-8 animate-spin text-brand-orange" />
            <span className="text-xs font-semibold text-zinc-500">
              Loading financial transactions...
            </span>
          </div>
        ) : isError ? (
          <div className="p-10 text-center flex flex-col items-center gap-3">
            <AlertCircle className="size-10 text-rose-500" />
            <h3 className="text-sm font-bold text-zinc-900">
              Failed to load transactions
            </h3>
            <button
              type="button"
              onClick={() => (activeTab === "overview" ? refetchFinance() : refetchTx())}
              className="px-5 py-2.5 rounded-xl bg-brand-orange text-white font-bold text-xs cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-12 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
            No transactions recorded yet.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {transactions.map((tx) => (
              <div
                key={tx.sessionId}
                onClick={() => setSelectedSessionId(tx.sessionId)}
                className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 hover:border-brand-orange transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer"
              >
                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">
                      {tx.subjectName || tx.courseName || "Session"}
                    </span>
                    <span className="text-[11px] text-zinc-500 flex items-center gap-1">
                      <Calendar className="size-3" /> {formatDate(tx.scheduledStart)}
                    </span>
                    <span className="text-[11px] text-zinc-500 flex items-center gap-1">
                      <Clock className="size-3" /> {tx.durationMinutes} mins
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-zinc-900 truncate">
                    {tx.title}
                  </h4>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <div className="text-left sm:text-right">
                    <span className="text-base font-extrabold text-zinc-900 block">
                      +{Number(tx.amount ?? 0).toLocaleString()} EGP
                    </span>
                    <span className="text-[10px] font-bold text-emerald-700 uppercase">
                      {tx.status}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectedSessionId(tx.sessionId)
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-orange hover:brightness-105 text-white text-xs font-bold cursor-pointer"
                  >
                    <Eye className="size-3.5" />
                    <span>Details</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs">
          <p className="text-xs text-zinc-500 font-medium">
            Page <span className="font-bold text-zinc-900">{currentPage}</span> of{" "}
            <span className="font-bold text-zinc-900">{totalPages}</span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-zinc-900 text-white text-xs font-bold hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="size-3.5" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-brand-orange text-white text-xs font-bold hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Transaction Detail Modal */}
      <TeacherTransactionDetailModal
        sessionId={selectedSessionId}
        isOpen={!!selectedSessionId}
        onClose={() => setSelectedSessionId(null)}
      />
    </div>
  )
}
