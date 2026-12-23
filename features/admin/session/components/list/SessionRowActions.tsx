"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  MoreHorizontal,
  Eye,
  Pencil,
  Trash2,
  CalendarClock,
  UserCheck,
  RefreshCw,
  Ban,
} from "lucide-react"
import { SessionItem } from "../../types/session.types"
import { useDeleteSession } from "../../hooks/useSessions"
import { RescheduleRequestModal } from "../reschedule/RescheduleRequestModal"
import { BookSessionModal } from "../booking/BookSessionModal"
import { ChangeSessionStatusModal } from "../booking/ChangeSessionStatusModal"
import { CancelSessionModal } from "../booking/CancelSessionModal"
import { toast } from "sonner"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import { PermissionGate } from "@/components/shared/PermissionGate"
import { confirmDialog } from "@/components/shared/ConfirmDialog"

export interface SessionRowActionsProps {
  session: SessionItem
}

export function SessionRowActions({ session }: SessionRowActionsProps) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [rescheduleOpen, setRescheduleOpen] = React.useState(false)
  const [bookOpen, setBookOpen] = React.useState(false)
  const [statusOpen, setStatusOpen] = React.useState(false)
  const [cancelOpen, setCancelOpen] = React.useState(false)
  const menuRef = React.useRef<HTMLDivElement>(null)
  const deleteMutation = useDeleteSession()

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside)
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [open])

  const handleDelete = async () => {
    setOpen(false)
    const confirmed = await confirmDialog({
      title: "Delete Session",
      message: "Are you sure you want to delete this session? This action cannot be undone.",
      confirmText: "Delete Session",
      variant: "danger",
    })
    if (!confirmed) return
    try {
      await deleteMutation.mutateAsync(session.id)
      toast.success(
        `Session ${session.sessionNumber || session.sessionId || session.id} deleted successfully.`
      )
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const sessionTitle =
    session.subject ||
    session.courseName ||
    `Session #${session.sessionNumber || session.id.slice(0, 8)}`

  return (
    <div className="relative inline-block text-left" ref={menuRef}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setOpen(!open)
        }}
        className="size-8 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 flex items-center justify-center transition-colors cursor-pointer"
        title="Actions"
      >
        <MoreHorizontal className="size-4" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 w-48 rounded-xl bg-white border border-zinc-200/80 shadow-lg py-1.5 z-40 animate-in fade-in zoom-in-95 duration-100">
          <PermissionGate permission="curriculum.session.view">
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                router.push(`/sessions/${session.id}`)
              }}
              className="flex items-center gap-2.5 w-full px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900 transition-colors text-left cursor-pointer"
            >
              <Eye className="size-3.5 text-zinc-400" />
              <span>View Details</span>
            </button>
          </PermissionGate>

          <PermissionGate permission="curriculum.session.update">
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                router.push(`/sessions/${session.id}/edit`)
              }}
              className="flex items-center gap-2.5 w-full px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900 transition-colors text-left cursor-pointer"
            >
              <Pencil className="size-3.5 text-zinc-400" />
              <span>Edit Session</span>
            </button>
          </PermissionGate>

          <PermissionGate permission="curriculum.session.update">
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                setCancelOpen(true)
              }}
              className="flex items-center gap-2.5 w-full px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 transition-colors text-left cursor-pointer"
            >
              <Ban className="size-3.5 text-rose-500" />
              <span>Cancel Session</span>
            </button>
          </PermissionGate>

          <PermissionGate permission="curriculum.session.delete">
            <div className="my-1 border-t border-zinc-100" />

            <button
              type="button"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="flex items-center gap-2.5 w-full px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors text-left cursor-pointer"
            >
              <Trash2 className="size-3.5 text-rose-500" />
              <span>Delete Session</span>
            </button>
          </PermissionGate>
        </div>
      )}

      <CancelSessionModal
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        sessionId={session.id}
        teacherId={session.teacherId}
        sessionTitle={sessionTitle}
      />
    </div>
  )
}
