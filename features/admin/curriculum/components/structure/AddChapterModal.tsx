"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { UniInput } from "@/components/shared/UniInput"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import { CreateChapterPayload } from "../../types/curriculum.types"
import { Loader2, BookOpen } from "lucide-react"

export interface AddChapterModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  subjectId: string
  defaultOrder?: number
  onAddChapter: (payload: CreateChapterPayload) => Promise<void> | void
  isSubmitting?: boolean
}

export function AddChapterModal({
  open,
  onOpenChange,
  subjectId,
  defaultOrder = 1,
  onAddChapter,
  isSubmitting = false,
}: AddChapterModalProps) {
  const [name, setName] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [order, setOrder] = React.useState<number>(defaultOrder)

  React.useEffect(() => {
    if (open) {
      setName("")
      setDescription("")
      setOrder(defaultOrder)
    }
  }, [open, defaultOrder])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !subjectId) return

    await onAddChapter({
      subjectId,
      name: name.trim(),
      description: description.trim(),
      order: Number(order) || 1,
    })
  }

  return (
    <AdminModal
      open={open}
      onClose={() => onOpenChange(false)}
      disableClose={isSubmitting}
      maxWidth="max-w-md"
      icon={<BookOpen className="size-5" />}
      title="Add Chapter"
      subtitle="Create a new chapter in this curriculum structure."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <UniInput
          label="Chapter Name"
          value={name}
          onValueChange={setName}
          placeholder="e.g. Chapter 1: Introduction to Algebra"
          required
          autoFocus
        />

        <UniInput
          label="Description"
          multiline
          rows={3}
          value={description}
          onValueChange={setDescription}
          placeholder="Brief summary or learning objectives of this chapter..."
        />

        <UniInput
          label="Order / Sequence"
          type="number"
          min={1}
          value={order}
          onValueChange={(v) => setOrder(parseInt(v, 10) || 1)}
          required
        />

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100 mt-1">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => onOpenChange(false)}
            className={ADMIN_MODAL_CANCEL_BTN}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting || !name.trim()}
            className={ADMIN_MODAL_PRIMARY_BTN}
          >
            {isSubmitting && <Loader2 className="size-3.5 animate-spin" />}
            <span>{isSubmitting ? "Creating Chapter..." : "Create Chapter"}</span>
          </Button>
        </div>
      </form>
    </AdminModal>
  )
}
