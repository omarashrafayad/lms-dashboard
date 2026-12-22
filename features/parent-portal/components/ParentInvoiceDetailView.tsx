"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Printer,
  CheckCircle2,
  Calendar,
  User,
  Receipt,
  Loader2,
  AlertCircle,
} from "lucide-react"
import { useParentFinance, useParentMe } from "../hooks/useParentPortal"

interface ParentInvoiceDetailViewProps {
  invoiceId: string
}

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

export function ParentInvoiceDetailView({
  invoiceId,
}: ParentInvoiceDetailViewProps) {
  const { data: finance, isLoading, isError, refetch } = useParentFinance()
  const { data: me } = useParentMe()

  if (isLoading) {
    return (
      <div className="p-14 rounded-3xl bg-white border border-zinc-200/80 flex items-center justify-center gap-2 text-xs font-semibold text-zinc-500">
        <Loader2 className="size-5 animate-spin text-brand-orange" />
        <span>Loading invoice details...</span>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3 shadow-2xs">
        <AlertCircle className="size-10 text-rose-500" />
        <h3 className="text-base font-bold text-zinc-900">
          Unable to load invoice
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

  const invoices = finance?.invoices ?? []
  const invoice = invoices.find((inv) => inv.id === invoiceId) || invoices[0]

  if (!invoice) {
    return (
      <div className="p-12 rounded-3xl bg-white border border-zinc-200/80 text-center flex flex-col items-center gap-3">
        <Receipt className="size-10 text-zinc-300" />
        <h3 className="text-base font-bold text-zinc-900">Invoice not found</h3>
        <Link
          href="/parent/finance"
          className="px-4 py-2 rounded-xl bg-[#243B53] text-white text-xs font-bold"
        >
          Back to Finance
        </Link>
      </div>
    )
  }

  const rawCurrency = invoice.currency || finance?.summary?.currency
  const currency =
    !rawCurrency || rawCurrency.trim().toUpperCase() === "SAR"
      ? "EGP"
      : rawCurrency
  const subtotal = invoice.amount + (invoice.discountAmount || 0)
  const isPaid =
    (invoice.status || "").toLowerCase().includes("paid") &&
    !(invoice.status || "").toLowerCase().includes("unpaid") &&
    !(invoice.status || "").toLowerCase().includes("partial")

  const relatedPayment = (finance?.payments ?? []).find(
    (p) => p.invoiceNumber && p.invoiceNumber === invoice.invoiceNumber
  )

  return (
    <div className="flex flex-col gap-7">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/parent/finance"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-zinc-200/80 hover:border-brand-orange text-xs font-bold text-zinc-700 transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Finance &amp; Invoices</span>
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-zinc-200/80 hover:border-brand-orange text-xs font-bold text-zinc-700 transition-colors cursor-pointer"
        >
          <Printer className="size-4" />
          <span>Print Invoice</span>
        </button>
      </div>

      {/* Main Invoice Card */}
      <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm overflow-hidden">
        {/* Invoice Dark Header */}
        <div className="p-6 md:p-8 bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-brand-orange/20 text-brand-orange border border-brand-orange/30">
                <Receipt className="size-5" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                Official Tuition Invoice
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {invoice.invoiceNumber || invoice.id}
            </h1>
            <p className="text-xs text-zinc-300">
              {invoice.itemDescription || "Student Subscription / Tuition Fee"}
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border ${
                isPaid
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/30"
                  : "bg-amber-500/20 text-amber-300 border-amber-400/30"
              }`}
            >
              {invoice.status || "Pending"}
            </span>
            <span className="text-3xl font-extrabold text-amber-300">
              {Number(invoice.amount).toLocaleString()} {currency}
            </span>
          </div>
        </div>

        {/* Invoice Metadata */}
        <div className="p-6 md:p-8 flex flex-col gap-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pb-6 border-b border-zinc-100">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Billed To (Guardian)
              </span>
              <span className="text-sm font-extrabold text-zinc-900 flex items-center gap-1.5">
                <User className="size-3.5 text-brand-orange" />
                {me?.fullName || "Parent Account"}
              </span>
              {me?.email && (
                <span className="text-xs text-zinc-500">{me.email}</span>
              )}
              {me?.phoneNumber && (
                <span className="text-xs text-zinc-500">{me.phoneNumber}</span>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Student Beneficiary
              </span>
              <span className="text-sm font-extrabold text-zinc-900">
                {invoice.studentName || "Enrolled Student"}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Invoice Dates
              </span>
              <span className="text-xs text-zinc-600 flex items-center gap-1.5">
                <Calendar className="size-3.5 text-zinc-400" />
                Issued:{" "}
                <strong className="text-zinc-900">
                  {formatDate(invoice.issuedAt)}
                </strong>
              </span>
              {invoice.dueAt && (
                <span className="text-xs text-zinc-600 flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-zinc-400" />
                  Due Date:{" "}
                  <strong className="text-zinc-900">
                    {formatDate(invoice.dueAt)}
                  </strong>
                </span>
              )}
            </div>
          </div>

          {/* Item Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  <th className="py-3 pr-4">Description</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 pl-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-sm">
                <tr>
                  <td className="py-4 pr-4 font-bold text-zinc-900">
                    {invoice.itemDescription || "Academic Subscription Fee"}
                  </td>
                  <td className="py-4 px-4 text-xs text-zinc-500">
                    {invoice.studentName || "â€”"}
                  </td>
                  <td className="py-4 pl-4 text-right font-extrabold text-zinc-900">
                    {Number(subtotal).toLocaleString()} {currency}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Totals Box */}
          <div className="flex justify-end">
            <div className="w-full sm:w-80 p-5 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-2.5 text-xs">
              <div className="flex items-center justify-between text-zinc-600">
                <span>Subtotal</span>
                <span className="font-bold text-zinc-900">
                  {Number(subtotal).toLocaleString()} {currency}
                </span>
              </div>
              {invoice.discountAmount > 0 && (
                <div className="flex items-center justify-between text-emerald-700">
                  <span>Discount</span>
                  <span className="font-bold">
                    -{Number(invoice.discountAmount).toLocaleString()}{" "}
                    {currency}
                  </span>
                </div>
              )}
              <div className="h-px bg-zinc-200 my-1" />
              <div className="flex items-center justify-between text-base font-extrabold text-zinc-900">
                <span>Total</span>
                <span>
                  {Number(invoice.amount).toLocaleString()} {currency}
                </span>
              </div>
            </div>
          </div>

          {/* Paid Receipt Info */}
          {isPaid && (
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="size-6 text-emerald-600 shrink-0" />
                <div>
                  <h3 className="text-sm font-extrabold text-emerald-900">
                    Payment Verified &amp; Settled
                  </h3>
                  {relatedPayment && (
                    <p className="text-xs text-emerald-700">
                      Paid via{" "}
                      {relatedPayment.methodDisplay || relatedPayment.method}
                      {relatedPayment.reference
                        ? ` â€¢ Reference: ${relatedPayment.reference}`
                        : ""}
                    </p>
                  )}
                </div>
              </div>
              {relatedPayment?.paidAt && (
                <span className="text-xs font-bold text-emerald-800">
                  {formatDate(relatedPayment.paidAt)}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
