"use client"

import * as React from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { CreditCard, Loader2 } from "lucide-react"
import { RecordPaymentPayload } from "../../types/subscriptions.types"
import {
  recordPaymentSchema,
  RecordPaymentFormData,
} from "../../schema/subscription.schema"
import { Button } from "@/components/ui/button"
import { UniInput } from "@/components/shared/UniInput"
import { UniSelect } from "@/components/shared/UniSelect"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import { Form } from "@/components/ui/form"
import { ApiStudent } from "@/features/admin/student/types/student.types"
import { useSubscriptionPlans } from "../../hooks/useSubscriptions"
import { StudentSearchSelect } from "../StudentSearchSelect"
import { toast } from "sonner"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"

interface RecordPaymentModalProps {
  isOpen: boolean
  onClose: () => void
  onRecord: (payload: RecordPaymentPayload) => Promise<void> | void
}

const PAYMENT_METHODS = [
  { label: "Visa / Mastercard", value: "VisaMastercard" },
  { label: "InstaPay", value: "InstaPay" },
  { label: "Vodafone Cash", value: "VodafoneCash" },
  { label: "Fawry", value: "Fawry" },
  { label: "Wallet", value: "Wallet" },
  { label: "Bank Transfer", value: "BankTransfer" },
]

export function RecordPaymentModal({
  isOpen,
  onClose,
  onRecord,
}: RecordPaymentModalProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [selectedStudent, setSelectedStudent] =
    React.useState<ApiStudent | null>(null)
  const { data: plans = [] } = useSubscriptionPlans()

  const planOptions = React.useMemo(() => {
    return [
      { label: "None / Custom Payment", value: "" },
      ...plans.map((p) => ({
        label: `${p.name} (${p.monthlyPrice ?? p.priceMonthly ?? 0} EGP)`,
        value: p.id,
      })),
    ]
  }, [plans])

  const form = useForm({
    resolver: zodResolver(recordPaymentSchema),
    defaultValues: {
      studentId: "",
      studentName: "",
      planId: "",
      amount: 750,
      discountAmount: 0,
      couponCode: "",
      method: "VisaMastercard",
      gatewayReference: "",
      itemDescription: "Subscription Payment",
    },
  })

  const watchedStudentId = useWatch({
    control: form.control,
    name: "studentId",
  })
  const watchedStudentName = useWatch({
    control: form.control,
    name: "studentName",
  })

  React.useEffect(() => {
    if (isOpen) {
      setSelectedStudent(null)
      form.reset({
        studentId: "",
        studentName: "",
        planId: "",
        amount: 750,
        discountAmount: 0,
        couponCode: "",
        method: "VisaMastercard",
        gatewayReference: `REF-${Math.floor(100000 + Math.random() * 900000)}`,
        itemDescription: "Subscription Payment",
      })
    }
  }, [isOpen, form])

  const handleStudentSelect = (student: ApiStudent | null) => {
    setSelectedStudent(student)
    if (student) {
      form.setValue("studentId", student.id, { shouldValidate: true })
      form.setValue("studentName", student.fullName || "")
    } else {
      form.setValue("studentId", "", { shouldValidate: true })
      form.setValue("studentName", "")
    }
  }

  const handlePlanSelect = (selectedPlanId: string) => {
    if (!selectedPlanId) return
    const plan = plans.find((p) => p.id === selectedPlanId)
    if (plan) {
      form.setValue("itemDescription", `${plan.name} Subscription`)
      form.setValue("amount", plan.monthlyPrice ?? plan.priceMonthly ?? 750)
    }
  }

  const onSubmit = async (data: RecordPaymentFormData) => {
    try {
      setIsSubmitting(true)
      const name = data.studentName || selectedStudent?.fullName || "Student"
      await onRecord({
        ...data,
        studentName: name,
        studentGrade: selectedStudent?.grade || "Secondary",
        payerName: name,
        itemKind: "Subscription",
      })
      onClose()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AdminModal
      open={isOpen}
      onClose={onClose}
      disableClose={isSubmitting}
      maxWidth="max-w-xl"
      icon={<CreditCard className="size-5" />}
      title="Record New Payment"
      subtitle="Register an incoming student payment or manual transaction."
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-4.5"
        >
          <StudentSearchSelect
            label="Select Student"
            required
            selectedStudentId={watchedStudentId || ""}
            selectedStudentName={
              watchedStudentName || selectedStudent?.fullName
            }
            onSelect={handleStudentSelect}
            error={
              form.formState.errors.studentId?.message as string | undefined
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UniSelect
              control={form.control}
              name="planId"
              label="Associated Plan (Optional)"
              placeholder="Select plan"
              options={planOptions}
              onChangeCallback={handlePlanSelect}
            />

            <UniSelect
              control={form.control}
              name="method"
              label="Payment Method"
              placeholder="Select method"
              options={PAYMENT_METHODS}
              required
            />
          </div>

          <UniInput
            control={form.control}
            name="itemDescription"
            label="Item / Payment Description"
            placeholder="e.g. Standard Scholar Plan - Term 1"
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UniInput
              control={form.control}
              name="amount"
              label="Amount (EGP)"
              type="number"
              placeholder="750"
              required
            />

            <UniInput
              control={form.control}
              name="discountAmount"
              label="Discount Amount (EGP)"
              type="number"
              placeholder="0"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UniInput
              control={form.control}
              name="gatewayReference"
              label="Reference / Receipt #"
              placeholder="e.g. REF-123456"
            />

            <UniInput
              control={form.control}
              name="couponCode"
              label="Coupon Code (Optional)"
              placeholder="e.g. SAVE20"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100 mt-1">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={onClose}
              className={ADMIN_MODAL_CANCEL_BTN}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className={ADMIN_MODAL_PRIMARY_BTN}
            >
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              <span>Record Payment</span>
            </Button>
          </div>
        </form>
      </Form>
    </AdminModal>
  )
}
