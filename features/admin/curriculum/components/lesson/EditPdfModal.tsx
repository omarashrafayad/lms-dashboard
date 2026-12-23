"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { UniInput } from "@/components/shared/UniInput"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import { FileText, Loader2 } from "lucide-react"
import { ContentPdfResponse } from "../../types/curriculum.types"
import { usePdfById, useUpdatePdf } from "../../hooks/useCurriculum"
import { toast } from "sonner"

export interface EditPdfModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  pdfId?: string
  pdf?: ContentPdfResponse | null
  lessonId?: string
  onSuccess?: () => void
}

export function EditPdfModal({
  open,
  onOpenChange,
  pdfId,
  pdf,
  lessonId,
  onSuccess,
}: EditPdfModalProps) {
  const activePdfId = pdfId || pdf?.id
  const { data: serverPdf, isLoading: isLoadingPdf } = usePdfById(
    open && activePdfId ? activePdfId : undefined
  )
  const updatePdfMutation = useUpdatePdf()

  const [title, setTitle] = React.useState("")
  const [isOfflineAvailable, setIsOfflineAvailable] = React.useState(true)

  React.useEffect(() => {
    const current = serverPdf || pdf
    if (current) {
      setTitle(current.title || "")
      setIsOfflineAvailable(current.isOfflineAvailable ?? true)
    }
  }, [serverPdf, pdf, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !activePdfId) return

    try {
      if (lessonId) {
        await updatePdfMutation.mutateAsync({
          pdfId: activePdfId,
          lessonId,
          data: {
            title: title.trim(),
            isOfflineAvailable,
          },
        })
        toast.success("PDF updated successfully!")
      }
      onOpenChange(false)
      onSuccess?.()
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to update PDF")
    }
  }

  return (
    <AdminModal
      open={open}
      onClose={() => onOpenChange(false)}
      disableClose={updatePdfMutation.isPending}
      maxWidth="max-w-md"
      icon={<FileText className="size-5" />}
      title="Edit PDF Resource"
      subtitle="Update the title and offline availability for this PDF document."
    >
      {isLoadingPdf ? (
        <div className="py-10 flex flex-col items-center justify-center gap-2">
          <Loader2 className="size-6 text-[#F59E0B] animate-spin" />
          <span className="text-xs text-zinc-500">Loading PDF details...</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <UniInput
            label="PDF Title"
            value={title}
            onValueChange={setTitle}
            placeholder="Enter PDF title"
            required
            autoFocus
          />

          <div className="flex items-center justify-between p-3.5 rounded-xl border border-zinc-200/80 bg-zinc-50/40">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-[#243B53]">
                Offline Download
              </span>
              <span className="text-[11px] text-zinc-400">
                Allow students to download this PDF for offline reading.
              </span>
            </div>
            <Switch
              checked={isOfflineAvailable}
              onCheckedChange={setIsOfflineAvailable}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100 mt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className={ADMIN_MODAL_CANCEL_BTN}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updatePdfMutation.isPending}
              className={ADMIN_MODAL_PRIMARY_BTN}
            >
              {updatePdfMutation.isPending && (
                <Loader2 className="size-4 animate-spin" />
              )}
              <span>Save Changes</span>
            </Button>
          </div>
        </form>
      )}
    </AdminModal>
  )
}
