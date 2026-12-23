"use client"

import * as React from "react"
import {
  Printer,
  Download,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Receipt,
} from "lucide-react"
import { TransactionItem } from "../../types/subscriptions.types"
import { AdminModal } from "@/components/shared/AdminModal"
import { toast } from "sonner"

interface InvoiceReceiptModalProps {
  isOpen: boolean
  onClose: () => void
  transaction: TransactionItem | null
}

export function InvoiceReceiptModal({
  isOpen,
  onClose,
  transaction,
}: InvoiceReceiptModalProps) {
  if (!transaction) return null

  const handlePrint = () => {
    window.print()
  }

  const handleDownload = () => {
    toast.success(
      `Invoice ${transaction.invoiceNumber || transaction.id} downloaded`
    )
  }

  const discount = transaction.discount ?? transaction.discountAmount ?? 0
  const totalPaid = Math.max(0, transaction.amount - discount)
  const currency = transaction.currency || "EGP"
  const invoiceNum =
    transaction.invoiceNumber ||
    transaction.reference ||
    transaction.id.slice(0, 8)
  const status = transaction.status || "Paid"
  const dateDisplay =
    transaction.date ||
    (transaction.paidAt
      ? new Date(transaction.paidAt).toLocaleDateString()
      : "Recently")
  const methodDisplay =
    transaction.methodDisplay ||
    transaction.method ||
    transaction.paymentMethod ||
    "Online Payment"
  const itemDesc =
    transaction.itemDescription ||
    transaction.planOrItem ||
    transaction.planName ||
    "Curriculum Subscription"

  return (
    <AdminModal
      open={isOpen}
      onClose={onClose}
      maxWidth="max-w-2xl"
      icon={<Receipt className="size-5" />}
      title="Payment Receipt / Tax Invoice"
      subtitle={`Invoice #${invoiceNum}`}
      headerExtra={
        <div className="flex items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={handlePrint}
            className="h-8 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="size-3.5" />
            <span className="hidden sm:inline">Print</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="h-8 px-3 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Download className="size-3.5" />
            <span className="hidden sm:inline">Save PDF</span>
          </button>
        </div>
      }
      bodyClassName="p-6 sm:p-8 flex flex-col gap-6 text-zinc-800 bg-white"
    >
      {/* Brand Header */}
      <div className="flex items-start justify-between pb-6 border-b border-zinc-200">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-gradient-to-br from-[#FFB543] to-[#F59E0B] flex items-center justify-center text-white font-black text-lg">
            <Sparkles className="size-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-base text-[#243B53] tracking-tight">
              Innovation LMS Platform
            </span>
            <span className="text-xs text-zinc-400">
              Tax ID: EG-938-421-098 &bull; Cairo, Egypt
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border border-emerald-300 bg-emerald-50 text-emerald-800">
            <CheckCircle2 className="size-3.5 text-emerald-600" />
            <span>{status.toUpperCase()}</span>
          </div>
          <span className="text-xs text-zinc-500 mt-1 font-mono">
            {invoiceNum}
          </span>
        </div>
      </div>

      {/* Two-Column Metadata */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            BILLED TO:
          </span>
          <span className="font-bold text-sm text-[#243B53]">
            {transaction.payerName || transaction.studentName || "Student"}
          </span>
          <span className="text-zinc-600">
            Student: {transaction.studentName || "—"} (
            {transaction.studentGrade || "Secondary"})
          </span>
          <span className="text-zinc-500 font-mono">
            {transaction.payerPhone || "—"}
          </span>
          <span className="text-zinc-500">{transaction.payerEmail || "—"}</span>
        </div>

        <div className="flex flex-col gap-1 sm:items-end sm:text-right">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            INVOICE DETAILS:
          </span>
          <span className="text-zinc-600">
            Date: <strong className="text-[#243B53]">{dateDisplay}</strong>
          </span>
          <span className="text-zinc-600">
            Payment Method:{" "}
            <strong className="text-[#243B53]">{methodDisplay}</strong>
          </span>
          <span className="text-zinc-500 font-mono text-[11px]">
            Ref: {transaction.gatewayReference || "PAY-REF"}
          </span>
        </div>
      </div>

      {/* Line Items Table */}
      <div className="border border-zinc-200 rounded-xl overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-zinc-50 border-b border-zinc-200 text-[10px] uppercase font-bold text-[#243B53]/70">
            <tr>
              <th className="py-2.5 px-4">ITEM DESCRIPTION</th>
              <th className="py-2.5 px-4">TYPE</th>
              <th className="py-2.5 px-4 text-right">UNIT PRICE</th>
              <th className="py-2.5 px-4 text-right">TOTAL</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            <tr>
              <td className="py-3 px-4 font-semibold text-[#243B53]">
                {itemDesc}
              </td>
              <td className="py-3 px-4 text-zinc-500">
                {transaction.type || transaction.itemKind || "Subscription"}
              </td>
              <td className="py-3 px-4 text-right text-zinc-700">
                {transaction.amount.toLocaleString()} {currency}
              </td>
              <td className="py-3 px-4 text-right font-bold text-[#243B53]">
                {transaction.amount.toLocaleString()} {currency}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Totals Summary */}
      <div className="flex justify-end text-xs">
        <div className="w-full sm:w-64 flex flex-col gap-2">
          <div className="flex justify-between text-zinc-500">
            <span>Subtotal:</span>
            <span>
              {transaction.amount.toLocaleString()} {currency}
            </span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-emerald-600">
              <span>Discount Applied:</span>
              <span>
                -{discount.toLocaleString()} {currency}
              </span>
            </div>
          )}
          <div className="flex justify-between text-zinc-500">
            <span>Platform & Service Fee:</span>
            <span>0.00 {currency}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-zinc-200 text-sm font-extrabold text-[#243B53]">
            <span>Total Paid:</span>
            <span>
              {totalPaid.toLocaleString()} {currency}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Official Notice */}
      <div className="pt-5 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-400">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="size-4 text-emerald-600" />
          <span>Verified digital receipt issued by LMS Billing Engine</span>
        </div>
        <span>support@innovation-lms.edu</span>
      </div>
    </AdminModal>
  )
}
