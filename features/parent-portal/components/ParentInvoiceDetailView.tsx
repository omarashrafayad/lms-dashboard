"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Printer,
  CheckCircle2,
  CreditCard,
  Calendar,
  User,
  Receipt,
  ShieldCheck,
} from "lucide-react"
import { toast } from "sonner"
import { useParentPortalStore } from "../stores/useParentPortalStore"
import { ParentPayment } from "../types/parentPortal.types"

interface ParentInvoiceDetailViewProps {
  invoiceId: string
}

export function ParentInvoiceDetailView({
  invoiceId,
}: ParentInvoiceDetailViewProps) {
  const invoices = useParentPortalStore((s) => s.invoices)
  const profile = useParentPortalStore((s) => s.profile)
  const payInvoice = useParentPortalStore((s) => s.payInvoice)

  const [selectedMethod, setSelectedMethod] =
    React.useState<ParentPayment["method"]>("Credit Card")
  const [isPaying, setIsPaying] = React.useState(false)

  const invoice = invoices.find((inv) => inv.id === invoiceId) || invoices[0]

  const subtotal = invoice.items.reduce((sum, item) => sum + item.amount, 0)

  const handlePayNow = () => {
    setIsPaying(true)
    setTimeout(() => {
      payInvoice(invoice.id, selectedMethod)
      setIsPaying(false)
      toast.success(
        `Invoice ${invoice.invoiceNumber} paid successfully via ${selectedMethod}!`
      )
    }, 600)
  }

  return (
    <div className="flex flex-col gap-7">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/parent/finance"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-zinc-200/80 hover:border-brand-orange text-xs font-bold text-zinc-700 transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Finance & Invoices</span>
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
        <div className="p-6 md:p-8 bg-gradient-to-br from-zinc-900 via-zinc-900 to-amber-950 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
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
              {invoice.invoiceNumber}
            </h1>
            <p className="text-xs text-zinc-300">{invoice.notes}</p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border ${
                invoice.status === "Paid"
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/30"
                  : invoice.status === "Pending"
                  ? "bg-amber-500/20 text-amber-300 border-amber-400/30"
                  : "bg-rose-500/20 text-rose-300 border-rose-400/30"
              }`}
            >
              {invoice.status}
            </span>
            <span className="text-3xl font-extrabold text-amber-300">
              {invoice.amount.toLocaleString()} EGP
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
                {profile.fullName}
              </span>
              <span className="text-xs text-zinc-500">{profile.email}</span>
              <span className="text-xs text-zinc-500">{profile.phone}</span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Student Beneficiary
              </span>
              <span className="text-sm font-extrabold text-zinc-900">
                {invoice.childName}
              </span>
              <span className="text-xs text-zinc-500">
                Academic Year 2025 / 2026
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Invoice Dates
              </span>
              <span className="text-xs text-zinc-600 flex items-center gap-1.5">
                <Calendar className="size-3.5 text-zinc-400" />
                Issued: <strong className="text-zinc-900">{invoice.issueDate}</strong>
              </span>
              <span className="text-xs text-zinc-600 flex items-center gap-1.5">
                <Calendar className="size-3.5 text-zinc-400" />
                Due Date: <strong className="text-zinc-900">{invoice.dueDate}</strong>
              </span>
              {invoice.paidDate && (
                <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5" />
                  Paid on {invoice.paidDate}
                </span>
              )}
            </div>
          </div>

          {/* Line Items Table */}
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
                {invoice.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-4 pr-4 font-bold text-zinc-900">
                      {item.description}
                    </td>
                    <td className="py-4 px-4 text-xs text-zinc-500">
                      {item.childName}
                    </td>
                    <td className="py-4 pl-4 text-right font-extrabold text-zinc-900">
                      {item.amount.toLocaleString()} EGP
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals Box */}
          <div className="flex justify-end">
            <div className="w-full sm:w-80 p-5 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex flex-col gap-2.5 text-xs">
              <div className="flex items-center justify-between text-zinc-600">
                <span>Subtotal</span>
                <span className="font-bold text-zinc-900">
                  {subtotal.toLocaleString()} EGP
                </span>
              </div>
              {invoice.discount > 0 && (
                <div className="flex items-center justify-between text-emerald-700">
                  <span>Sibling / Promo Discount</span>
                  <span className="font-bold">
                    -{invoice.discount.toLocaleString()} EGP
                  </span>
                </div>
              )}
              <div className="h-px bg-zinc-200 my-1" />
              <div className="flex items-center justify-between text-base font-extrabold text-zinc-900">
                <span>Total Due</span>
                <span>{invoice.amount.toLocaleString()} EGP</span>
              </div>
            </div>
          </div>

          {/* Payment Action or Paid Receipt Info */}
          {invoice.status === "Paid" ? (
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="size-6 text-emerald-600 shrink-0" />
                <div>
                  <h3 className="text-sm font-extrabold text-emerald-900">
                    Payment Verified & Settled
                  </h3>
                  <p className="text-xs text-emerald-700">
                    Paid via {invoice.paymentMethod} • Reference:{" "}
                    <strong>{invoice.paymentReference}</strong>
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-800">
                {invoice.paidDate}
              </span>
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-[#FFF9F2] border border-amber-200/80 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="flex flex-col gap-2">
                <h3 className="text-sm font-extrabold text-zinc-900 flex items-center gap-2">
                  <ShieldCheck className="size-4 text-brand-orange" />
                  <span>Settle This Invoice Online</span>
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    ["Credit Card", "InstaPay", "Fawry", "Bank Transfer"] as const
                  ).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setSelectedMethod(method)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        selectedMethod === method
                          ? "bg-zinc-900 text-white border-zinc-900"
                          : "bg-white text-zinc-600 border-zinc-200 hover:border-brand-orange"
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handlePayNow}
                disabled={isPaying}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-60 shrink-0"
              >
                <CreditCard className="size-4" />
                <span>
                  {isPaying
                    ? "Processing Payment..."
                    : `Pay ${invoice.amount.toLocaleString()} EGP`}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
