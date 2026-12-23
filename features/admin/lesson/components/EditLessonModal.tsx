"use client"

import * as React from "react"
import { BookOpen, Loader2 } from "lucide-react"
import { useUpdateLesson } from "../hooks/useLessons"
import { LessonDetailFull } from "../types/lesson.types"
import { UniInput } from "@/components/shared/UniInput"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import { toast } from "sonner"

export interface EditLessonModalProps {
  isOpen: boolean
  onClose: () => void
  lesson: LessonDetailFull
  onUpdated?: (updated: LessonDetailFull) => void
}

export function EditLessonModal({
  isOpen,
  onClose,
  lesson,
  onUpdated,
}: EditLessonModalProps) {
  const [title, setTitle] = React.useState(lesson.title)
  const [description, setDescription] = React.useState(lesson.overview.description)
  const [order, setOrder] = React.useState(String(lesson.order))
  const [duration, setDuration] = React.useState(lesson.overview.duration)

  const updateMutation = useUpdateLesson()

  React.useEffect(() => {
    if (isOpen) {
      setTitle(lesson.title)
      setDescription(lesson.overview.description)
      setOrder(String(lesson.order))
      setDuration(lesson.overview.duration)
    }
  }, [isOpen, lesson])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title.trim()) {
      toast.error("Lesson Title is required")
      return
    }

    try {
      const updated = await updateMutation.mutateAsync({
        lessonId: lesson.id,
        data: {
          title: title.trim(),
          description: description.trim(),
          order: Number(order) || 1,
          duration: duration.trim() || "30 min",
        },
      })
      toast.success("Lesson updated successfully")
      if (onUpdated) {
        onUpdated(updated)
      }
      onClose()
    } catch (err: any) {
      toast.error(err?.message || "Failed to update lesson")
    }
  }

  return (
    <AdminModal
      open={isOpen}
      onClose={onClose}
      disableClose={updateMutation.isPending}
      maxWidth="max-w-lg"
      icon={<BookOpen className="size-5" />}
      title="Edit Lesson"
      subtitle="Update the lesson title, description, order, and duration."
    >
      <form onSubmit={handleSave} className="flex flex-col gap-4.5">
        <UniInput
          label="Lesson Title"
          value={title}
          onValueChange={setTitle}
          placeholder="e.g. Reading Comprehension — Short Stories"
          required
          autoFocus
        />

        <UniInput
          label="Description"
          multiline
          rows={4}
          value={description}
          onValueChange={setDescription}
          placeholder="Strategies for understanding short narrative texts."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <UniInput
            label="Lesson Order"
            value={order}
            onValueChange={setOrder}
            placeholder="1"
          />

          <UniInput
            label="Duration"
            value={duration}
            onValueChange={setDuration}
            placeholder="40 min"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100 mt-1">
          <button
            type="button"
            disabled={updateMutation.isPending}
            onClick={onClose}
            className={ADMIN_MODAL_CANCEL_BTN}
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={updateMutation.isPending}
            className={ADMIN_MODAL_PRIMARY_BTN}
          >
            {updateMutation.isPending && (
              <Loader2 className="size-3.5 animate-spin" />
            )}
            <span>Save Changes</span>
          </button>
        </div>
      </form>
    </AdminModal>
  )
}
