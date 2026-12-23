"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { UniInput } from "@/components/shared/UniInput"
import { UniSelect } from "@/components/shared/UniSelect"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import { CreateLessonPayload } from "../../types/curriculum.types"
import { Loader2, FileText } from "lucide-react"

export interface AddLessonModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  chapterId?: string | null
  unitId?: string | null
  courseId?: string | null
  defaultOrder?: number
  onAddLesson: (payload: CreateLessonPayload) => Promise<any> | void
  isSubmitting?: boolean
}

const ACCESS_TYPE_OPTIONS = [
  { label: "Premium", value: "Premium" },
  { label: "Free", value: "Free" },
]

const STATUS_OPTIONS = [
  { label: "Active (Published)", value: "Active" },
  { label: "Draft (Inactive)", value: "Draft" },
]

export function AddLessonModal({
  open,
  onOpenChange,
  unitId,
  courseId,
  defaultOrder = 1,
  onAddLesson,
  isSubmitting = false,
}: AddLessonModalProps) {
  const [name, setName] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [lessonOrder, setLessonOrder] = React.useState<number>(defaultOrder)
  const [duration, setDuration] = React.useState<number>(30)
  const [accessType, setAccessType] = React.useState<string>("Premium")
  const [status, setStatus] = React.useState<string>("Active")

  React.useEffect(() => {
    if (open) {
      setName("")
      setDescription("")
      setLessonOrder(defaultOrder)
      setDuration(30)
      setAccessType("Premium")
      setStatus("Active")
    }
  }, [open, defaultOrder])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || (!unitId && !courseId)) return

    await onAddLesson({
      unitId: unitId || undefined,
      courseId: courseId || undefined,
      name: name.trim(),
      description: description.trim(),
      lessonOrder: Number(lessonOrder) || 1,
      duration: Number(duration) || 0,
      accessType,
      status,
    })
  }

  return (
    <AdminModal
      open={open}
      onClose={() => onOpenChange(false)}
      disableClose={isSubmitting}
      maxWidth="max-w-lg"
      icon={<FileText className="size-5" />}
      title="Add Lesson"
      subtitle={`Configure and add a new lesson to this ${courseId ? "course" : "unit"}.`}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <UniInput
          label="Lesson Name"
          value={name}
          onValueChange={setName}
          placeholder="e.g. Lesson 1: Introduction to Quadratic Formula"
          required
          autoFocus
        />

        <UniInput
          label="Description"
          multiline
          rows={2}
          value={description}
          onValueChange={setDescription}
          placeholder="Key concepts and summary covered in this lesson..."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <UniInput
            label="Lesson Order"
            type="number"
            min={1}
            value={lessonOrder}
            onValueChange={(v) => setLessonOrder(parseInt(v, 10) || 1)}
            required
          />

          <UniInput
            label="Duration (minutes)"
            type="number"
            min={0}
            value={duration}
            onValueChange={(v) => setDuration(parseInt(v, 10) || 0)}
            placeholder="e.g. 45"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <UniSelect
            label="Access Type"
            value={accessType}
            onValueChange={setAccessType}
            options={ACCESS_TYPE_OPTIONS}
            required
          />

          <UniSelect
            label="Status"
            value={status}
            onValueChange={setStatus}
            options={STATUS_OPTIONS}
            required
          />
        </div>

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
            <span>{isSubmitting ? "Adding Lesson..." : "Add Lesson"}</span>
          </Button>
        </div>
      </form>
    </AdminModal>
  )
}
