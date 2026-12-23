"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { UniInput } from "@/components/shared/UniInput"
import { UniSelect } from "@/components/shared/UniSelect"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import { Grade } from "../types/referenceData.types"
import { useAcademicStages } from "../hooks/useReferenceData"
import { GraduationCap, Loader2 } from "lucide-react"

export interface GradeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  gradeToEdit?: Grade | null
  onSubmit: (data: {
    name: string
    academicStageId: string
    isActive: boolean
  }) => Promise<void> | void
  isSubmitting?: boolean
  defaultAcademicStageId?: string
}

export function GradeModal({
  open,
  onOpenChange,
  gradeToEdit,
  onSubmit,
  isSubmitting = false,
  defaultAcademicStageId = "",
}: GradeModalProps) {
  const isEdit = !!gradeToEdit
  const [name, setName] = React.useState("")
  const [academicStageId, setAcademicStageId] = React.useState("")
  const [isActive, setIsActive] = React.useState(true)
  const [errors, setErrors] = React.useState<{ name?: string; stage?: string }>(
    {}
  )

  const { data: stages = [], isLoading: stagesLoading } = useAcademicStages()

  const stageOptions = React.useMemo(
    () => stages.map((stage) => ({ label: stage.name, value: stage.id })),
    [stages]
  )

  React.useEffect(() => {
    if (open) {
      if (gradeToEdit) {
        setName(gradeToEdit.name || "")
        setAcademicStageId(gradeToEdit.academicStageId || "")
        setIsActive(gradeToEdit.isActive ?? true)
      } else {
        setName("")
        setAcademicStageId(defaultAcademicStageId || (stages[0]?.id ?? ""))
        setIsActive(true)
      }
      setErrors({})
    }
  }, [open, gradeToEdit, defaultAcademicStageId, stages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const nextErrors: { name?: string; stage?: string } = {}

    if (!name.trim()) {
      nextErrors.name = "Grade name is required"
    }

    if (!academicStageId.trim()) {
      nextErrors.stage = "Academic Stage is required"
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    await onSubmit({
      name: name.trim(),
      academicStageId,
      isActive,
    })
  }

  return (
    <AdminModal
      open={open}
      onClose={() => onOpenChange(false)}
      disableClose={isSubmitting}
      maxWidth="max-w-md"
      icon={<GraduationCap className="size-5" />}
      title={isEdit ? "Edit Grade" : "Add New Grade"}
      subtitle={
        isEdit
          ? "Update grade information and linked academic stage."
          : "Create a new grade level and associate it with an academic stage."
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4.5">
        <UniInput
          label="Grade Name"
          required
          autoFocus
          value={name}
          onValueChange={(v) => {
            setName(v)
            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }))
          }}
          placeholder="e.g. Grade 1, Grade 10, Year 1..."
          error={errors.name}
        />

        <UniSelect
          label="Academic Stage"
          required
          value={academicStageId}
          onValueChange={(val) => {
            setAcademicStageId(val)
            if (errors.stage)
              setErrors((prev) => ({ ...prev, stage: undefined }))
          }}
          options={stageOptions}
          isLoading={stagesLoading}
          disabled={stagesLoading}
          placeholder={
            stagesLoading ? "Loading stages..." : "Select academic stage"
          }
          error={errors.stage}
        />

        <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50/70 border border-zinc-200/80">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold text-[#243B53]">
              Active Status
            </span>
            <span className="text-[11px] text-zinc-500">
              {isActive
                ? "Grade is active and selectable by students"
                : "Grade is hidden and inactive"}
            </span>
          </div>
          <Switch checked={isActive} onCheckedChange={setIsActive} />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100 mt-1">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
            className={ADMIN_MODAL_CANCEL_BTN}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className={ADMIN_MODAL_PRIMARY_BTN}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : isEdit ? (
              "Save Changes"
            ) : (
              "Add Grade"
            )}
          </Button>
        </div>
      </form>
    </AdminModal>
  )
}
