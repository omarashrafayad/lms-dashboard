"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { RotateCcw, AlertTriangle } from "lucide-react"
import { TransactionItem } from "../../types/subscriptions.types"
import {
  refundPaymentSchema,
  RefundPaymentFormData,
} from "../../schema/subscription.schema"
import { Button } from "@/components/ui/button"
import { UniInput } from "@/components/shared/UniInput"
import { Form } from "@/components/ui/form"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_DANGER_BTN,
} from "@/components/shared/AdminModal"

interface RefundModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (reason: string) => void
  transaction: TransactionItem | null
}

export function RefundModal({
  isOpen,
  onClose,
  onConfirm,
  transaction,
}: RefundModalProps) {
  const form = useForm({
    resolver: zodResolver(refundPaymentSchema),
    defaultValues: {
      note: "Parent requested refund",
    },
  })

  React.useEffect(() => {
    if (isOpen) {
      form.reset({ note: "Parent requested refund" })
    }
  }, [isOpen, form])

  if (!transaction) return null

  const onSubmit = (data: RefundPaymentFormData) => {
    onConfirm(data.note)
    onClose()
  }

  return (
    <AdminModal
      open={isOpen}
      onClose={onClose}
      maxWidth="max-w-md"
      icon={<RotateCcw className="size-5" />}
      title="Issue Transaction Refund"
      subtitle={`Invoice ${transaction.invoiceNumber || transaction.id}`}
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit as any)}
          className="flex flex-col gap-4.5 text-xs"
        >
          <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200/60 flex items-start gap-2.5">
            <AlertTriangle className="size-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex flex-col gap-1 text-zinc-700">
              <span className="font-semibold text-rose-900">
                This action marks this payment as refunded.
              </span>
              <span className="text-[11px] text-zinc-500 leading-relaxed">
                Student:{" "}
                <strong>
                  {transaction.studentName || transaction.payerName || "Student"}
                </strong>
                <br />
                Amount: <strong>{transaction.amount} EGP</strong>
              </span>
            </div>
          </div>

          <UniInput
            control={form.control as any}
            name="note"
            label="Refund Justification / Reason"
            placeholder="e.g. Accidental double charge, refunded to parent"
            required
          />

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className={ADMIN_MODAL_CANCEL_BTN}
            >
              Cancel
            </Button>
            <Button type="submit" className={ADMIN_MODAL_DANGER_BTN}>
              Confirm Refund
            </Button>
          </div>
        </form>
      </Form>
    </AdminModal>
  )
}
