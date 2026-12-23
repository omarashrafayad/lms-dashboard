"use client"

import * as React from "react"
import { AlertTriangle, Loader2 } from "lucide-react"
import { useCancelSession } from "../../hooks/useSessions"
import { toast } from "sonner"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import { UniInput } from "@/components/shared/UniInput"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_DANGER_BTN,
} from "@/components/shared/AdminModal"

interface CancelSessionModalProps {
  isOpen: boolean
  onClose: () => void
  sessionId: string
  teacherId?: string
  sessionTitle?: string
}

export function CancelSessionModal({
  isOpen,
  onClose,
  sessionId,
  teacherId,
  sessionTitle,
}: CancelSessionModalProps) {
  const cancelMutation = useCancelSession()
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [customTeacherId, setCustomTeacherId] = React.useState(teacherId || "")

  React.useEffect(() => {
    if (teacherId) setCustomTeacherId(teacherId)
  }, [teacherId])

  const handleConfirmCancel = async () => {
    const effectiveTeacherId = (customTeacherId || teacherId || "").trim()
    if (!effectiveTeacherId) {
      toast.error("Teacher ID is required to cancel this session.")
      return
    }

    try {
      setIsSubmitting(true)
      await cancelMutation.mutateAsync({
        sessionId,
        payload: {
          teacherId: effectiveTeacherId,
        },
      })
      toast.success("Session cancelled successfully.")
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
      maxWidth="max-w-md"
      icon={<AlertTriangle className="size-5" />}
      title="Cancel Session"
      subtitle={sessionTitle || `Session: ${sessionId.slice(0, 8)}`}
    >
      <div className="flex flex-col gap-4 text-xs text-zinc-600">
        <p className="leading-relaxed">
          Are you sure you want to cancel this scheduled session? All booked
          students will be notified, and the session status will be updated to{" "}
          <span className="font-bold text-rose-600">Cancelled</span>.
        </p>

        <div className="p-3.5 bg-zinc-50 rounded-xl border border-zinc-200/80 flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold text-zinc-400">
            Session ID:
          </span>
          <span className="font-mono font-semibold text-[#243B53] break-all">
            {sessionId}
          </span>
          {teacherId ? (
            <>
              <span className="text-[11px] font-semibold text-zinc-400 mt-1">
                Teacher ID:
              </span>
              <span className="font-mono font-semibold text-[#243B53] break-all">
                {teacherId}
              </span>
            </>
          ) : (
            <div className="mt-2">
              <UniInput
                label="Teacher ID (UUID)"
                required
                value={customTeacherId}
                onValueChange={setCustomTeacherId}
                placeholder="e.g. 3fa85f64-5717-4562-b3fc-2c963f66afa6"
                inputClassName="font-mono"
              />
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-zinc-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className={ADMIN_MODAL_CANCEL_BTN}
          >
            Keep Session
          </button>
          <button
            type="button"
            onClick={handleConfirmCancel}
            disabled={isSubmitting}
            className={ADMIN_MODAL_DANGER_BTN}
          >
            {isSubmitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <AlertTriangle className="size-4" />
            )}
            <span>Confirm Cancellation</span>
          </button>
        </div>
      </div>
    </AdminModal>
  )
}
