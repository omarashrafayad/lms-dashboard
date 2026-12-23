"use client"

import * as React from "react"
import { RefreshCw, Loader2 } from "lucide-react"
import { useChangeSessionStatus } from "../../hooks/useSessions"
import { useAuthStore } from "@/stores/useAuthStore"
import { toast } from "sonner"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"

interface ChangeSessionStatusModalProps {
  isOpen: boolean
  onClose: () => void
  sessionId: string
  currentStatus?: string
  sessionTitle?: string
}

const STATUS_OPTIONS = [
  {
    value: "Upcoming",
    label: "Upcoming (قادمة)",
    color: "text-blue-700 bg-blue-50 border-blue-200",
  },
  {
    value: "In Progress",
    label: "In Progress (جارية الآن)",
    color: "text-amber-700 bg-amber-50 border-amber-200",
  },
  {
    value: "Completed",
    label: "Completed (مكتملة)",
    color: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
  {
    value: "Missed",
    label: "Missed (فائتة)",
    color: "text-orange-700 bg-orange-50 border-orange-200",
  },
  {
    value: "Cancelled",
    label: "Cancelled (ملغية)",
    color: "text-rose-700 bg-rose-50 border-rose-200",
  },
]

export function ChangeSessionStatusModal({
  isOpen,
  onClose,
  sessionId,
  currentStatus = "Upcoming",
  sessionTitle,
}: ChangeSessionStatusModalProps) {
  const user = useAuthStore().user
  const [selectedStatus, setSelectedStatus] = React.useState(currentStatus)
  const changeStatusMutation = useChangeSessionStatus()
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  React.useEffect(() => {
    setSelectedStatus(currentStatus)
  }, [currentStatus])

  const handleConfirmChange = async () => {
    try {
      setIsSubmitting(true)
      const adminId = user?.id && user.id.length === 36 ? user.id : undefined

      await changeStatusMutation.mutateAsync({
        sessionId,
        payload: {
          status: selectedStatus,
          adminId,
          adminName: user?.fullName || "Administrator",
        },
      })
      toast.success(`Session status changed to ${selectedStatus}.`)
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
      icon={<RefreshCw className="size-5" />}
      title="Change Session Status"
      subtitle={sessionTitle || `Session: ${sessionId.slice(0, 8)}`}
    >
      <div className="flex flex-col gap-4 text-xs">
        <span className="font-semibold text-[#243B53]">Select new status:</span>
        <div className="flex flex-col gap-2">
          {STATUS_OPTIONS.map((opt) => {
            const isSelected = selectedStatus === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSelectedStatus(opt.value)}
                className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? "border-[#F59E0B] bg-amber-50/50 shadow-2xs font-bold text-[#243B53]"
                    : "border-zinc-200/80 hover:bg-zinc-50 text-zinc-700"
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full border ${opt.color}`}
                >
                  {opt.value}
                </span>
              </button>
            )
          })}
        </div>

        <div className="pt-4 border-t border-zinc-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className={ADMIN_MODAL_CANCEL_BTN}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmChange}
            disabled={isSubmitting}
            className={ADMIN_MODAL_PRIMARY_BTN}
          >
            {isSubmitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <RefreshCw className="size-4" />
            )}
            <span>Update Status</span>
          </button>
        </div>
      </div>
    </AdminModal>
  )
}
