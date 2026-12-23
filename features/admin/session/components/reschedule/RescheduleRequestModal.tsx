"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { CalendarClock, Loader2 } from "lucide-react"
import { useRequestReschedule } from "../../hooks/useSessions"
import { toast } from "sonner"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import { useAuthStore } from "@/stores/useAuthStore"
import { Form } from "@/components/ui/form"
import { UniInput } from "@/components/shared/UniInput"
import { UniSelect } from "@/components/shared/UniSelect"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"

const rescheduleSchema = z.object({
  newDate: z.string().min(1, "Please select a date"),
  newTime: z.string().min(1, "Please select a time"),
  durationMinutes: z.coerce.number().min(15, "Minimum duration is 15 minutes"),
  requestedBy: z.string().min(1, "Please specify requester role"),
  note: z
    .string()
    .min(3, "Please provide a reason or note (at least 3 characters)"),
  requestedById: z.string(),
})

type RescheduleFormValues = z.infer<typeof rescheduleSchema>

const REQUESTER_OPTIONS = [
  { label: "Admin", value: "Admin" },
  { label: "Teacher", value: "Teacher" },
  { label: "Student", value: "Student" },
]

interface RescheduleRequestModalProps {
  isOpen: boolean
  onClose: () => void
  sessionId: string
  sessionTitle?: string
  currentDate?: string
  currentTime?: string
  teacherId?: string
  teacherName?: string
  studentId?: string
  studentName?: string
}

export function RescheduleRequestModal({
  isOpen,
  onClose,
  sessionId,
  sessionTitle,
  currentDate,
  currentTime,
  teacherName,
}: RescheduleRequestModalProps) {
  const user = useAuthStore().user
  const rescheduleMutation = useRequestReschedule()

  const form = useForm({
    resolver: zodResolver(rescheduleSchema),
    defaultValues: {
      newDate: "",
      requestedById: "",
      newTime: "",
      durationMinutes: 60,
      requestedBy: "Admin",
      note: "",
    },
  })

  const {
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = form

  const onSubmit = async (values: RescheduleFormValues) => {
    try {
      const combinedDateTime = new Date(
        `${values.newDate}T${values.newTime}:00`
      ).toISOString()

      await rescheduleMutation.mutateAsync({
        sessionId,
        payload: {
          requestedBy: values.requestedBy,
          requestedById: user?.id || "102010201020",
          requestedByName: user?.fullName || "Admin",
          newStart: combinedDateTime,
          durationMinutes: Number(values.durationMinutes) || 60,
          note: values.note,
        },
      })

      toast.success("Reschedule request submitted successfully.")
      reset()
      onClose()
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  return (
    <AdminModal
      open={isOpen}
      onClose={onClose}
      disableClose={isSubmitting || rescheduleMutation.isPending}
      maxWidth="max-w-lg"
      icon={<CalendarClock className="size-5" />}
      title="Request Session Reschedule"
      subtitle={sessionTitle || `Session ID: ${sessionId.slice(0, 8)}`}
    >
      <div className="flex flex-col gap-4.5">
        {(currentDate || currentTime || teacherName) && (
          <div className="px-4 py-3 bg-zinc-50 rounded-xl border border-zinc-200/80 text-xs text-zinc-600 flex flex-wrap gap-4">
            {currentDate && (
              <div>
                <span className="text-zinc-400">Current Date:</span>{" "}
                <span className="font-semibold text-[#243B53]">
                  {currentDate}
                </span>
              </div>
            )}
            {currentTime && (
              <div>
                <span className="text-zinc-400">Time:</span>{" "}
                <span className="font-semibold text-[#243B53]">
                  {currentTime}
                </span>
              </div>
            )}
            {teacherName && (
              <div>
                <span className="text-zinc-400">Teacher:</span>{" "}
                <span className="font-semibold text-[#243B53]">
                  {teacherName}
                </span>
              </div>
            )}
          </div>
        )}

        <Form {...form}>
          <form
            onSubmit={handleSubmit(onSubmit as any)}
            className="flex flex-col gap-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <UniInput
                control={form.control as any}
                name="newDate"
                label="Proposed New Date"
                type="date"
                required
              />

              <UniInput
                control={form.control as any}
                name="newTime"
                label="Proposed New Time"
                type="time"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <UniInput
                control={form.control as any}
                name="durationMinutes"
                label="Duration (minutes)"
                type="number"
                min={15}
                step={15}
                required
              />

              <UniSelect
                control={form.control as any}
                name="requestedBy"
                label="Requested By"
                options={REQUESTER_OPTIONS}
              />
            </div>

            <UniInput
              control={form.control as any}
              name="note"
              label="Reason / Reschedule Note"
              multiline
              rows={3}
              placeholder="Explain why the session needs to be rescheduled..."
              required
            />

            <div className="pt-4 border-t border-zinc-100 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting || rescheduleMutation.isPending}
                className={ADMIN_MODAL_CANCEL_BTN}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || rescheduleMutation.isPending}
                className={ADMIN_MODAL_PRIMARY_BTN}
              >
                {isSubmitting || rescheduleMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <CalendarClock className="size-4" />
                )}
                <span>Send Request</span>
              </button>
            </div>
          </form>
        </Form>
      </div>
    </AdminModal>
  )
}
