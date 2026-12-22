"use client"

import * as React from "react"
import Link from "next/link"
import {
  CreditCard,
  Receipt,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  Wallet,
  Calendar,
  FileText,
  Loader2,
  Users,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useParentChildren, useParentFinance } from "../hooks/useParentPortal"

function formatDate(iso?: string | null) {
  if (!iso) return "â€”"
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

export function ParentFinanceView() {
  const [selectedStudentId, setSelectedStudentId] = React.useState<
    string | undefined
  >(undefined)
  const [activeTab, setActiveTab] = React.useState<"invoices" | "payments">(
    "invoices"
  )

  const { data: children = [] } = useParentChildren()
  const {
    data: finance,
    isLoading,
    isError,
    refetch,
  } = useParentFinance({ studentId: selectedStudentId })

  const summary = finance?.summary
  const invoices = finance?.invoices ?? []
  const payments = finance?.payments ?? []
  const rawCurrency = summary?.currency
  const currency =
    !rawCurrency || rawCurrency.trim().toUpperCase() === "SAR"
      ? "EGP"
      : rawCurrency

  const totalFees = summary?.totalFees ?? 0
  const totalPaid = summary?.paidAmount ?? 0
  const remainingBalance = summary?.remainingAmount ?? 0
  const paidPercent =
    totalFees > 0 ? Math.min(100, Math.round((totalPaid / totalFees) * 100)) : 100
  const paymentStatus = summary?.paymentStatus || (remainingBalance === 0 ? "Paid" : "Partially Paid")

  const getInvoiceBadge = (status?: string | null) => {
    const s = (status || "").toLowerCase()
    if (s.includes("paid") && !s.includes("unpaid") && !s.includes("partial")) {
      return "bg-emerald-100 text-emerald-700 border-emerald-200/70"
    }
    if (s.includes("pending") || s.includes("partial")) {
      return "bg-amber-100 text-amber-800 border-amber-200/70"
    }
    return "bg-rose-100 text-rose-700 border-rose-200/70"
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-56 rounded-3xl bg-zinc-200/70 animate-pulse" />
        <div className="p-12 rounded-3xl bg-white border border-zinc-200/80 flex items-center justify-center gap-2 text-xs font-semibold text-zinc-500">
          <Loader2 className="size-5 animate-spin text-brand-orange" />
          <span>Loading financial overview...</span>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3 shadow-2xs">
        <AlertCircle className="size-10 text-rose-500" />
        <h3 className="text-base font-bold text-zinc-900">
          Unable to load financial records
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
      {/* Optional Child Filter Bar */}
      {children.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-zinc-500 flex items-center gap-1.5 mr-1">
            <Users className="size-3.5 text-brand-orange" />
            Filter by Child:
          </span>
          <button
            type="button"
            onClick={() => setSelectedStudentId(undefined)}
            className={cn(
              "px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer",
              !selectedStudentId
                ? "bg-[#243B53] text-white border-[#243B53]"
                : "bg-white text-zinc-600 border-zinc-200 hover:border-brand-orange"
            )}
          >
            All Children
          </button>
          {children.map((c) => (
            <button
              key={c.studentId}
              type="button"
              onClick={() => setSelectedStudentId(c.studentId)}
              className={cn(
                "px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer",
                selectedStudentId === c.studentId
                  ? "bg-brand-orange text-white border-brand-orange"
                  : "bg-white text-zinc-600 border-zinc-200 hover:border-brand-orange"
              )}
            >
              {c.fullName || c.userName || "Child"}
            </button>
          ))}
        </div>
      )}

      {/* Financial Overview Hero Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] p-6 md:p-8 text-white shadow-lg">
        <div className="absolute -right-14 -top-14 size-64 rounded-full bg-brand-orange/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
                  Tuition &amp; Billing Summary
                </span>
                <span
                  className={cn(
                    "px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                    remainingBalance === 0
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/30"
                      : "bg-amber-500/20 text-amber-300 border-amber-400/30"
                  )}
                >
                  {paymentStatus}
                </span>
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                {Number(remainingBalance).toLocaleString()} {currency}{" "}
                <span className="text-sm font-medium text-zinc-400">
                  remaining balance
                </span>
              </h2>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-300">
                Payment Progress ({paidPercent}% settled)
              </span>
              <span className="font-bold text-amber-300">
                {Number(totalPaid).toLocaleString()} /{" "}
                {Number(totalFees).toLocaleString()} {currency}
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-orange to-amber-300 transition-all duration-500"
                style={{ width: `${paidPercent}%` }}
              />
            </div>
          </div>

          {/* 3 Stat Items */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-zinc-300 block">
                  Total Fees
                </span>
                <span className="text-lg font-extrabold text-white">
                  {Number(totalFees).toLocaleString()} {currency}
                </span>
              </div>
              <Wallet className="size-5 text-zinc-300" />
            </div>

            <div className="p-4 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-zinc-300 block">
                  Total Paid
                </span>
                <span className="text-lg font-extrabold text-emerald-300">
                  {Number(totalPaid).toLocaleString()} {currency}
                </span>
              </div>
              <CheckCircle2 className="size-5 text-emerald-400" />
            </div>

            <div className="p-4 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-zinc-300 block">
                  Remaining Balance
                </span>
                <span className="text-lg font-extrabold text-amber-300">
                  {Number(remainingBalance).toLocaleString()} {currency}
                </span>
              </div>
              <AlertCircle className="size-5 text-amber-300" />
            </div>
          </div>
        </div>
      </section>

      {/* Tabs Switcher */}
      <div className="inline-flex items-center p-1 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs self-start">
        <button
          type="button"
          onClick={() => setActiveTab("invoices")}
          className={cn(
            "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer",
            activeTab === "invoices"
              ? "bg-[#243B53] text-white shadow-xs"
              : "text-zinc-500 hover:text-zinc-900"
          )}
        >
          <FileText className="size-3.5" />
          <span>Invoices ({invoices.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("payments")}
          className={cn(
            "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer",
            activeTab === "payments"
              ? "bg-[#243B53] text-white shadow-xs"
              : "text-zinc-500 hover:text-zinc-900"
          )}
        >
          <Receipt className="size-3.5" />
          <span>Payment History ({payments.length})</span>
        </button>
      </div>

      {/* Invoices List */}
      {activeTab === "invoices" ? (
        invoices.length > 0 ? (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {invoices.map((invoice) => (
              <Link
                key={invoice.id}
                href={`/parent/finance/${invoice.id}`}
                className="group p-5 rounded-3xl bg-white border border-zinc-200/80 hover:border-brand-orange shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-extrabold text-zinc-900">
                        {invoice.invoiceNumber || invoice.id}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getInvoiceBadge(
                          invoice.status
                        )}`}
                      >
                        {invoice.status || "Pending"}
                      </span>
                    </div>
                    {invoice.studentName && (
                      <span className="text-xs font-semibold text-brand-orange truncate">
                        {invoice.studentName}
                      </span>
                    )}
                    <p className="text-[11px] text-zinc-500 truncate">
                      {invoice.itemDescription || "Tuition Invoice"}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-lg font-extrabold text-zinc-900 block">
                      {Number(invoice.amount).toLocaleString()}{" "}
                      {!invoice.currency ||
                      invoice.currency.trim().toUpperCase() === "SAR"
                        ? currency
                        : invoice.currency}
                    </span>
                    {invoice.discountAmount > 0 && (
                      <span className="text-[10px] font-semibold text-emerald-600">
                        -{Number(invoice.discountAmount).toLocaleString()} off
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-500">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Calendar className="size-3 text-zinc-400" />
                      Issued: {formatDate(invoice.issuedAt)}
                    </span>
                    {invoice.dueAt && (
                      <span className="flex items-center gap-1">
                        <Clock className="size-3 text-zinc-400" />
                        Due: {formatDate(invoice.dueAt)}
                      </span>
                    )}
                  </div>

                  <span className="inline-flex items-center gap-1 font-bold text-brand-orange group-hover:translate-x-0.5 transition-transform">
                    <span>View</span>
                    <ArrowRight className="size-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </section>
        ) : (
          <div className="p-10 rounded-3xl bg-white border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
            No invoices recorded yet.
          </div>
        )
      ) : (
        /* Payments History List */
        <section className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/60">
              <CreditCard className="size-4" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-zinc-900">
                Payment History
              </h2>
              <p className="text-[11px] text-zinc-500">
                All recorded tuition and subscription transactions
              </p>
            </div>
          </div>

          {payments.length > 0 ? (
            <div className="flex flex-col gap-3">
              {payments.map((payment) => (
                <div
                  key={payment.id}
                  className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="size-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="size-5" />
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-extrabold text-zinc-900">
                          {payment.invoiceNumber || payment.reference || payment.id}
                        </span>
                        {(payment.methodDisplay || payment.method) && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white border border-zinc-200 text-zinc-600">
                            {payment.methodDisplay || payment.method}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-zinc-500 truncate">
                        {[
                          payment.studentName,
                          payment.itemDescription,
                          payment.reference ? `Ref: ${payment.reference}` : null,
                        ]
                          .filter(Boolean)
                          .join(" â€¢ ")}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <span className="text-xs text-zinc-500">
                      {formatDate(payment.paidAt)}
                    </span>
                    <div className="text-right">
                      <span className="text-base font-extrabold text-emerald-700 block">
                        {Number(payment.amount).toLocaleString()}{" "}
                        {!payment.currency ||
                        payment.currency.trim().toUpperCase() === "SAR"
                          ? currency
                          : payment.currency}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-600">
                        {payment.status || "Completed"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
              No payment transactions recorded yet.
            </div>
          )}
        </section>
      )}
    </div>
  )
}
