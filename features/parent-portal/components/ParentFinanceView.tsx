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
} from "lucide-react"
import { cn } from "@/lib/utils"
import { MOCK_FINANCIAL_OVERVIEW } from "../data/mockParentData"
import { useParentPortalStore } from "../stores/useParentPortalStore"

export function ParentFinanceView() {
  const invoices = useParentPortalStore((s) => s.invoices)
  const payments = useParentPortalStore((s) => s.payments)
  const [activeTab, setActiveTab] = React.useState<"invoices" | "payments">(
    "invoices"
  )

  const totalFees = invoices.reduce((sum, inv) => sum + inv.amount, 0)
  const totalPaid = invoices
    .filter((inv) => inv.status === "Paid")
    .reduce((sum, inv) => sum + inv.amount, 0)
  const remainingBalance = totalFees - totalPaid
  const paidPercent =
    totalFees > 0 ? Math.round((totalPaid / totalFees) * 100) : 100

  const paymentStatus =
    remainingBalance === 0
      ? "Paid"
      : invoices.some((i) => i.status === "Overdue")
      ? "Overdue"
      : "Partially Paid"

  const getInvoiceBadge = (status: string) => {
    switch (status) {
      case "Paid":
        return "bg-emerald-100 text-emerald-700 border-emerald-200/70"
      case "Pending":
        return "bg-amber-100 text-amber-800 border-amber-200/70"
      default:
        return "bg-rose-100 text-rose-700 border-rose-200/70"
    }
  }

  return (
    <div className="flex flex-col gap-7">
      {/* Financial Overview Hero Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-amber-950 p-6 md:p-8 text-white shadow-lg">
        <div className="absolute -right-14 -top-14 size-64 rounded-full bg-brand-orange/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
                  Tuition & Billing Summary
                </span>
                <span
                  className={cn(
                    "px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                    paymentStatus === "Paid"
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/30"
                      : paymentStatus === "Overdue"
                      ? "bg-rose-500/20 text-rose-300 border-rose-400/30"
                      : "bg-amber-500/20 text-amber-300 border-amber-400/30"
                  )}
                >
                  {paymentStatus}
                </span>
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                {remainingBalance.toLocaleString()} {MOCK_FINANCIAL_OVERVIEW.currency}{" "}
                <span className="text-sm font-medium text-zinc-400">
                  remaining balance
                </span>
              </h2>
            </div>

            <div className="flex items-center gap-2 text-xs text-zinc-300 bg-white/10 border border-white/10 px-4 py-2.5 rounded-2xl self-start sm:self-center">
              <Calendar className="size-4 text-brand-orange" />
              <span>
                Next Due Date:{" "}
                <strong className="text-white">
                  {MOCK_FINANCIAL_OVERVIEW.nextDueDate}
                </strong>
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-300">
                Payment Progress ({paidPercent}% settled)
              </span>
              <span className="font-bold text-amber-300">
                {totalPaid.toLocaleString()} / {totalFees.toLocaleString()}{" "}
                {MOCK_FINANCIAL_OVERVIEW.currency}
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
                <span className="text-[11px] text-zinc-300 block">Total Fees</span>
                <span className="text-lg font-extrabold text-white">
                  {totalFees.toLocaleString()} EGP
                </span>
              </div>
              <Wallet className="size-5 text-zinc-300" />
            </div>

            <div className="p-4 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-zinc-300 block">Total Paid</span>
                <span className="text-lg font-extrabold text-emerald-300">
                  {totalPaid.toLocaleString()} EGP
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
                  {remainingBalance.toLocaleString()} EGP
                </span>
              </div>
              <AlertCircle className="size-5 text-amber-300" />
            </div>
          </div>
        </div>
      </section>

      {/* Tabs Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center p-1 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs self-start">
          <button
            type="button"
            onClick={() => setActiveTab("invoices")}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer",
              activeTab === "invoices"
                ? "bg-zinc-900 text-white shadow-xs"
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
                ? "bg-zinc-900 text-white shadow-xs"
                : "text-zinc-500 hover:text-zinc-900"
            )}
          >
            <Receipt className="size-3.5" />
            <span>Payment History ({payments.length})</span>
          </button>
        </div>
      </div>

      {/* Invoices List */}
      {activeTab === "invoices" ? (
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
                      {invoice.invoiceNumber}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getInvoiceBadge(
                        invoice.status
                      )}`}
                    >
                      {invoice.status}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-brand-orange truncate">
                    {invoice.childName}
                  </span>
                  <p className="text-[11px] text-zinc-500 truncate">
                    {invoice.notes}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-lg font-extrabold text-zinc-900 block">
                    {invoice.amount.toLocaleString()} EGP
                  </span>
                  <span className="text-[10px] text-zinc-400">
                    {invoice.items.length} item(s)
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-500">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Calendar className="size-3 text-zinc-400" />
                    Issued: {invoice.issueDate}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="size-3 text-zinc-400" />
                    Due: {invoice.dueDate}
                  </span>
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
        /* Payments History List */
        <section className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/60">
              <CreditCard className="size-4" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-zinc-900">
                Completed Payments
              </h2>
              <p className="text-[11px] text-zinc-500">
                All verified tuition and course transactions
              </p>
            </div>
          </div>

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
                        {payment.invoiceNumber}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white border border-zinc-200 text-zinc-600">
                        {payment.method}
                      </span>
                    </div>
                    <span className="text-xs text-zinc-500 truncate">
                      {payment.childName} • Ref: {payment.reference}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <span className="text-xs text-zinc-500">{payment.date}</span>
                  <div className="text-right">
                    <span className="text-base font-extrabold text-emerald-700 block">
                      {payment.amount.toLocaleString()} EGP
                    </span>
                    <span className="text-[10px] font-bold text-emerald-600">
                      {payment.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
