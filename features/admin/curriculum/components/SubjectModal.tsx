"use client"

import * as React from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { UniInput } from "@/components/shared/UniInput"
import { UniSelect } from "@/components/shared/UniSelect"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import {
  useAcademicStages,
  useEducationSystems,
  useGrades,
  useTerms,
} from "@/features/admin/reference-data/hooks/useReferenceData"
import {
  CurriculumSubject,
  CreateSubjectPayload,
} from "../types/curriculum.types"
import {
  subjectSchema,
  SubjectFormData,
} from "../schema/curriculum.schema"
import { Loader2, BookOpen } from "lucide-react"
import { cn } from "@/lib/utils"

export interface SubjectModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  subjectToEdit?: CurriculumSubject | null
  onSubmit: (payload: CreateSubjectPayload) => Promise<void> | void
  isSubmitting?: boolean
}

const COMMON_SUBJECT_SUGGESTIONS = [
  "Mathematics",
  "Science",
  "English",
  "Arabic",
  "Physics",
  "Chemistry",
  "Biology",
  "Social Studies",
]

export function SubjectModal({
  open,
  onOpenChange,
  subjectToEdit,
  onSubmit,
  isSubmitting = false,
}: SubjectModalProps) {
  const isEdit = !!subjectToEdit

  const { data: stages = [], isLoading: stagesLoading } = useAcademicStages()
  const { data: systems = [], isLoading: systemsLoading } = useEducationSystems()
  const { data: terms = [], isLoading: termsLoading } = useTerms()

  const termOptions = React.useMemo(() => {
    if (!terms || terms.length === 0) {
      return [
        { label: "Term 1", value: "Term 1" },
        { label: "Term 2", value: "Term 2" },
        { label: "Term 3", value: "Term 3" },
      ]
    }
    return terms.map((t) => ({ label: t.name, value: t.name }))
  }, [terms])

  const form = useForm<SubjectFormData>({
    resolver: zodResolver(subjectSchema),
    defaultValues: {
      name: "",
      educationStageId: "",
      gradeId: "",
      educationSystemId: "",
      term: "Term 1",
      status: "Active",
    },
    mode: "onTouched",
  })

  const { control, handleSubmit, reset, setValue, getValues } = form

  const selectedStageId = useWatch({
    control,
    name: "educationStageId",
  })

  const watchedName = useWatch({
    control,
    name: "name",
  })
  const { data: grades = [], isLoading: gradesLoading } = useGrades(
    selectedStageId || undefined
  )

  const stageOptions = React.useMemo(
    () => stages.map((st) => ({ label: st.name, value: st.id })),
    [stages]
  )

  const systemOptions = React.useMemo(
    () => systems.map((sys) => ({ label: sys.name, value: sys.id })),
    [systems]
  )

  const gradeOptions = React.useMemo(
    () => grades.map((gr) => ({ label: gr.name, value: gr.id })),
    [grades]
  )

  const handleStageChange = (newStageId: string) => {
    if (newStageId !== selectedStageId) {
      setValue("gradeId", "", {
        shouldValidate: true,
        shouldDirty: true,
      })
    }
  }

  React.useEffect(() => {
    if (open) {
      if (subjectToEdit) {
        const matchedStage = stages.find(
          (s) =>
            s.id === subjectToEdit.educationStageId ||
            s.name.toLowerCase() ===
              (subjectToEdit.educationStageName || subjectToEdit.stage || "").toLowerCase()
        )
        const stageIdVal = matchedStage?.id || subjectToEdit.educationStageId || ""

        const matchedSystem = systems.find(
          (sys) =>
            sys.id === subjectToEdit.educationSystemId ||
            sys.name.toLowerCase() ===
              (subjectToEdit.educationSystemName || subjectToEdit.system || "").toLowerCase()
        )
        const systemIdVal = matchedSystem?.id || subjectToEdit.educationSystemId || ""

        reset({
          name: subjectToEdit.name || "",
          educationStageId: stageIdVal,
          gradeId: subjectToEdit.gradeId || "",
          educationSystemId: systemIdVal,
          term: subjectToEdit.term || terms[0]?.name || "Term 1",
          status: subjectToEdit.status || "Active",
        })
      } else {
        reset({
          name: "",
          educationStageId: stages[0]?.id || "",
          gradeId: "",
          educationSystemId: systems[0]?.id || "",
          term: terms[0]?.name || "Term 1",
          status: "Active",
        })
      }
    }
  }, [open, subjectToEdit, stages, systems, terms, reset])

  React.useEffect(() => {
    if (open && subjectToEdit && !getValues("gradeId") && grades.length > 0) {
      const targetGradeName = (
        subjectToEdit.gradeName ||
        subjectToEdit.year ||
        ""
      ).toLowerCase()
      const matchedGrade = grades.find(
        (g) => g.name.toLowerCase() === targetGradeName
      )
      if (matchedGrade) {
        setValue("gradeId", matchedGrade.id, { shouldValidate: true })
      }
    }
  }, [open, subjectToEdit, grades, getValues, setValue])

  const handleFormSubmit = async ({
    name,
    educationStageId,
    gradeId,
    educationSystemId,
    term,
    status,
  }: SubjectFormData) => {
    await onSubmit({
      name: name.trim(),
      educationStageId,
      gradeId,
      educationSystemId,
      term,
      status,
    })
  }

  return (
    <AdminModal
      open={open}
      onClose={() => onOpenChange(false)}
      disableClose={isSubmitting}
      maxWidth="max-w-lg"
      icon={<BookOpen className="size-5" />}
      title={isEdit ? "Edit Subject" : "Add Subject"}
      subtitle={
        isEdit
          ? "Update subject details and academic reference classifications."
          : "Create a new subject and configure its reference data structure."
      }
    >
      <Form {...form}>
        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="flex flex-col gap-4.5"
        >
          <div className="flex flex-col gap-1.5">
            <UniInput
              control={control}
              name="name"
              label="Subject Name"
              placeholder="e.g. Mathematics, Science, Arabic..."
              required
            />

            <div className="flex flex-wrap gap-1.5 pt-1">
              {COMMON_SUBJECT_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => {
                    setValue("name", suggestion, {
                      shouldValidate: true,
                      shouldDirty: true,
                    })
                  }}
                  className={cn(
                    "text-[11px] px-2.5 py-0.5 rounded-lg border transition-all cursor-pointer",
                    watchedName === suggestion
                      ? "border-[#F59E0B] bg-amber-50 text-[#243B53] font-semibold"
                      : "border-zinc-200/80 bg-zinc-50/60 text-zinc-600 hover:bg-zinc-100 hover:text-[#243B53]"
                  )}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UniSelect
              control={control}
              name="educationStageId"
              label="Education Stage"
              placeholder={stagesLoading ? "Loading stages..." : "Select stage"}
              options={stageOptions}
              isLoading={stagesLoading}
              required
              onChangeCallback={handleStageChange}
            />

            <UniSelect
              control={control}
              name="gradeId"
              label="Academic Year / Grade"
              placeholder={
                !selectedStageId
                  ? "Select stage first"
                  : gradesLoading
                  ? "Loading grades..."
                  : gradeOptions.length === 0
                  ? "No grades found"
                  : "Select grade"
              }
              options={gradeOptions}
              disabled={!selectedStageId || gradesLoading}
              isLoading={gradesLoading}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UniSelect
              control={control}
              name="educationSystemId"
              label="Education System"
              placeholder={systemsLoading ? "Loading systems..." : "Select system"}
              options={systemOptions}
              isLoading={systemsLoading}
              required
            />

            <UniSelect
              control={control}
              name="term"
              label="Term"
              placeholder={termsLoading ? "Loading terms..." : "Select term"}
              options={termOptions}
              isLoading={termsLoading}
              required
            />
          </div>

          <UniSelect
            control={control}
            name="status"
            label="Status"
            placeholder="Select status"
            options={[
              { label: "Active", value: "Active" },
              { label: "Inactive", value: "Inactive" },
            ]}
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
              disabled={isSubmitting}
              className={ADMIN_MODAL_PRIMARY_BTN}
            >
              {isSubmitting && <Loader2 className="size-3.5 animate-spin" />}
              <span>
                {isSubmitting
                  ? isEdit
                    ? "Saving Changes..."
                    : "Creating Subject..."
                  : isEdit
                  ? "Save Changes"
                  : "Create Subject"}
              </span>
            </Button>
          </div>
        </form>
      </Form>
    </AdminModal>
  )
}
