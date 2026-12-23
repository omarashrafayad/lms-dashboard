"use client"

import * as React from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { UserCheck, Loader2 } from "lucide-react"
import {
  SubscriptionPlan,
  AssignPlanPayload,
} from "../../types/subscriptions.types"
import {
  assignPlanSchema,
  AssignPlanFormData,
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
import { StudentSearchSelect } from "../StudentSearchSelect"
import { toast } from "sonner"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"

interface AssignSubscriptionModalProps {
  isOpen: boolean
  onClose: () => void
  onAssign: (data: AssignPlanPayload) => Promise<void> | void
  plans: SubscriptionPlan[]
  initialPlan?: SubscriptionPlan | null
}

const BILLING_CYCLE_OPTIONS = [
  { label: "Monthly", value: "Monthly" },
  { label: "Annual", value: "Annual" },
]

export function AssignSubscriptionModal({
  isOpen,
  onClose,
  onAssign,
  plans,
  initialPlan,
}: AssignSubscriptionModalProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [selectedStudent, setSelectedStudent] =
    React.useState<ApiStudent | null>(null)

  const planOptions = React.useMemo(() => {
    return plans.map((p) => ({
      label: `${p.name} (${p.monthlyPrice ?? p.priceMonthly ?? 0} EGP/mo)`,
      value: p.id,
    }))
  }, [plans])

  const form = useForm({
    resolver: zodResolver(assignPlanSchema),
    defaultValues: {
      studentId: "",
      studentName: "",
      studentGrade: "Secondary 1",
      planId: initialPlan?.id || (plans[0]?.id ?? ""),
      billingCycle: "Monthly",
      parentName: "",
      parentPhone: "",
      autoRenew: true,
      notes: "",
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
      if (initialPlan) {
        form.setValue("planId", initialPlan.id)
      } else if (plans.length > 0 && !form.getValues("planId")) {
        form.setValue("planId", plans[0].id)
      }
    } else {
      setSelectedStudent(null)
    }
  }, [isOpen, initialPlan, plans, form])

  const handleStudentSelect = (student: ApiStudent | null) => {
    setSelectedStudent(student)
    if (student) {
      form.setValue("studentId", student.id, { shouldValidate: true })
      form.setValue("studentName", student.fullName || "")
      form.setValue("studentGrade", student.grade || "Secondary 1")
      const maybeParents = (student as any).parents
      if (Array.isArray(maybeParents) && maybeParents.length > 0) {
        form.setValue("parentName", maybeParents[0].fullName || "")
        form.setValue("parentPhone", maybeParents[0].phoneNumber || "")
      }
    } else {
      form.setValue("studentId", "", { shouldValidate: true })
      form.setValue("studentName", "")
    }
  }

  const onSubmit = async (data: AssignPlanFormData) => {
    try {
      setIsSubmitting(true)
      const studentName =
        data.studentName || selectedStudent?.fullName || "Student"
      await onAssign({
        ...data,
        studentName,
        studentGrade:
          data.studentGrade || selectedStudent?.grade || "Secondary 1",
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
      icon={<UserCheck className="size-5" />}
      title="Assign Subscription to Student"
      subtitle="Enroll a student into an academic plan and set billing cycle."
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit as any)}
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
              control={form.control as any}
              name="planId"
              label="Subscription Plan"
              placeholder="Select plan"
              options={planOptions}
              required
            />

            <UniSelect
              control={form.control as any}
              name="billingCycle"
              label="Billing Cycle"
              placeholder="Select cycle"
              options={BILLING_CYCLE_OPTIONS}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UniInput
              control={form.control as any}
              name="parentName"
              label="Parent Name (Optional)"
              placeholder="Guardian Full Name"
            />

            <UniInput
              control={form.control as any}
              name="parentPhone"
              label="Parent Phone"
              placeholder="+20 100 000 0000"
            />
          </div>

          <UniInput
            control={form.control as any}
            name="notes"
            label="Administrative Notes"
            placeholder="e.g. Paid in cash at reception"
          />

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
              <span>Assign Plan</span>
            </Button>
          </div>
        </form>
      </Form>
    </AdminModal>
  )
}
