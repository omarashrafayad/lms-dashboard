"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { CheckCircle2, XCircle, Loader2, CalendarClock } from "lucide-react"
import { useRespondReschedule } from "../../hooks/useSessions"
import { RescheduleRequestItem } from "../../types/session.types"
import { toast } from "sonner"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import { useAuthStore } from "@/stores/useAuthStore"
import { Form } from "@/components/ui/form"
import { UniInput } from "@/components/shared/UniInput"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_DANGER_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"

const respondSchema = z.object({
  decision: z.enum(["Approved", "Rejected"]),
  note: z.string().optional(),
})

type RespondFormValues = z.infer<typeof respondSchema>

interface RespondRescheduleModalProps {
  isOpen: boolean
  onClose: () => void
  request: RescheduleRequestItem | null
}

export function RespondRescheduleModal({
  isOpen,
  onClose,
  request,
}: RespondRescheduleModalProps) {
  const currentUser = useAuthStore((s) => s.user)
  const respondMutation = useRespondReschedule()

  const form = useForm<RespondFormValues>({
    resolver: zodResolver(respondSchema),
    defaultValues: {
      decision: "Approved",
      note: "",
    },
  })

  const {
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { isSubmitting },
  } = form

  const currentDecision = watch("decision")

  if (!request) return null

  const onSubmit = async (values: RespondFormValues) => {
    try {
      const respondedById =
        currentUser?.id && currentUser.id.length === 36
          ? currentUser.id
          : "00000000-0000-0000-0000-000000000001"

      await respondMutation.mutateAsync({
        sessionId: request.sessionId,
        requestId: request.id,
        payload: {
          respondedBy: "Admin",
          respondedById,
          decision: values.decision,
          note: values.note || undefined,
        },
      })

      toast.success(
        `Reschedule request was ${values.decision.toLowerCase()} successfully.`
      )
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
      disableClose={isSubmitting || respondMutation.isPending}
      maxWidth="max-w-lg"
      icon={<CalendarClock className="size-5" />}
      title="Respond to Reschedule Request"
      subtitle={`Session: ${request.sessionTitle || request.sessionId.slice(0, 8)}`}
    >
      <div className="flex flex-col gap-4.5">
        {/* Comparison card */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex flex-col gap-1 p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
              Original Slot
            </span>
            <span className="font-bold text-[#243B53]">
              {request.originalDate ||
                new Date(request.originalStart).toLocaleDateString()}
            </span>
            <span className="text-zinc-500 font-medium">
              {request.originalTimeSlot ||
                new Date(request.originalStart).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
            </span>
          </div>

          <div className="flex flex-col gap-1 p-3.5 rounded-xl bg-amber-50/50 border border-amber-200/70">
            <span className="text-[10px] font-bold text-[#D97706] uppercase tracking-wider">
              Requested New Slot
            </span>
            <span className="font-bold text-[#243B53]">
              {request.newDate ||
                new Date(request.newStart).toLocaleDateString()}
            </span>
            <span className="text-amber-800 font-medium">
              {request.newTimeSlot ||
                new Date(request.newStart).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
            </span>
          </div>
        </div>

        {request.requestNote && (
          <div className="px-4 py-3 rounded-xl bg-zinc-50 border border-zinc-200/80 text-xs">
            <span className="font-semibold text-[#243B53]">Requester Note:</span>
            <p className="text-zinc-600 italic mt-0.5">
              &ldquo;{request.requestNote}&rdquo;
            </p>
          </div>
        )}

        <Form {...form}>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4 text-xs"
          >
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-[#243B53]">
                Decision
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setValue("decision", "Approved")}
                  className={`h-11 px-4 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all cursor-pointer ${
                    currentDecision === "Approved"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-700 shadow-2xs"
                      : "bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                  }`}
                >
                  <CheckCircle2 className="size-4" />
                  <span>Approve Request</span>
                </button>

                <button
                  type="button"
                  onClick={() => setValue("decision", "Rejected")}
                  className={`h-11 px-4 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all cursor-pointer ${
                    currentDecision === "Rejected"
                      ? "bg-rose-50 border-rose-500 text-rose-700 shadow-2xs"
                      : "bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                  }`}
                >
                  <XCircle className="size-4" />
                  <span>Reject Request</span>
                </button>
              </div>
            </div>

            <UniInput
              control={form.control}
              name="note"
              label="Response Note / Reason (Optional)"
              multiline
              rows={3}
              placeholder="Add an optional comment or explanation..."
            />

            <div className="pt-4 border-t border-zinc-100 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting || respondMutation.isPending}
                className={ADMIN_MODAL_CANCEL_BTN}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || respondMutation.isPending}
                className={
                  currentDecision === "Approved"
                    ? ADMIN_MODAL_PRIMARY_BTN
                    : ADMIN_MODAL_DANGER_BTN
                }
              >
                {isSubmitting || respondMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : currentDecision === "Approved" ? (
                  <CheckCircle2 className="size-4" />
                ) : (
                  <XCircle className="size-4" />
                )}
                <span>Confirm {currentDecision}</span>
              </button>
            </div>
          </form>
        </Form>
      </div>
    </AdminModal>
  )
}
