"use client"

import * as React from "react"
import { Check, ClipboardList } from "lucide-react"
import { ExamItem, ExamLevel, ExamStatus, ExamType } from "../../types/exam.types"
import { UniInput } from "@/components/shared/UniInput"
import { UniSelect } from "@/components/shared/UniSelect"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"

interface ExamFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (examData: Partial<ExamItem>) => void
  initialData?: ExamItem | null
}

const EXAM_TYPE_OPTIONS = [
  { label: "Monthly Exam", value: "Monthly" },
  { label: "Subject Exam", value: "Subject" },
  { label: "Course Exam", value: "Course" },
]

const EXAM_LEVEL_OPTIONS = [
  { label: "Beginner", value: "Beginner" },
  { label: "Intermediate", value: "Intermediate" },
  { label: "Advanced", value: "Advanced" },
]

const EDUCATION_STAGE_OPTIONS = [
  { label: "Primary", value: "Primary" },
  { label: "Preparatory", value: "Preparatory" },
  { label: "Secondary", value: "Secondary" },
]

const TERM_OPTIONS = [
  { label: "Term 1", value: "Term 1" },
  { label: "Term 2", value: "Term 2" },
]

const STATUS_OPTIONS = [
  { label: "Published", value: "Published" },
  { label: "Draft", value: "Draft" },
  { label: "Archived", value: "Archived" },
]

export function ExamFormModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: ExamFormModalProps) {
  const [formData, setFormData] = React.useState({
    title: "",
    type: "Monthly" as ExamType,
    level: "Beginner" as ExamLevel,
    subject: "Mathematics",
    educationStage: "Primary",
    academicYear: "2026 / 2027",
    term: "Term 1",
    month: "October",
    questionsCount: 20,
    totalPoints: 40,
    durationMinutes: 30,
    attemptsAllowed: 1,
    passingScorePercent: 60,
    status: "Published" as ExamStatus,
  })

  React.useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || "",
        type: (initialData.examType || initialData.type || "Monthly") as ExamType,
        level: (initialData.level || "Beginner") as ExamLevel,
        subject:
          initialData.subject ||
          (initialData.subjects && initialData.subjects.length > 0
            ? initialData.subjects[0]
            : "Mathematics"),
        educationStage: initialData.educationStage || "Primary",
        academicYear: initialData.academicYear || "2026 / 2027",
        term: initialData.term || "Term 1",
        month: initialData.month || "October",
        questionsCount:
          initialData.questionsCount || initialData.questionCount || 20,
        totalPoints: initialData.totalPoints || 40,
        durationMinutes: initialData.durationMinutes || 30,
        attemptsAllowed: initialData.attemptsAllowed || 1,
        passingScorePercent:
          typeof initialData.passingScore === "number"
            ? initialData.passingScore
            : initialData.passingScorePercent || 60,
        status: (initialData.status || "Published") as ExamStatus,
      })
    } else {
      setFormData({
        title: "",
        type: "Monthly",
        level: "Beginner",
        subject: "Mathematics",
        educationStage: "Primary",
        academicYear: "2026 / 2027",
        term: "Term 1",
        month: "October",
        questionsCount: 20,
        totalPoints: 40,
        durationMinutes: 30,
        attemptsAllowed: 1,
        passingScorePercent: 60,
        status: "Published",
      })
    }
  }, [initialData, isOpen])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      ...formData,
      examType: formData.type,
      durationMinutes: formData.durationMinutes,
      passingScore: formData.passingScorePercent,
      duration: `${formData.durationMinutes} min`,
      passingScorePercent: formData.passingScorePercent,
    })
    onClose()
  }

  return (
    <AdminModal
      open={isOpen}
      onClose={onClose}
      maxWidth="max-w-xl"
      icon={<ClipboardList className="size-5" />}
      title={initialData ? "Edit Exam" : "Add New Exam"}
      subtitle="Configure exam schedule, grading rules, and academic metadata."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <UniInput
          label="Exam Title"
          required
          value={formData.title}
          onValueChange={(v) => setFormData({ ...formData, title: v })}
          placeholder="e.g. Math — October Monthly Exam"
          autoFocus
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <UniSelect
            label="Exam Type"
            value={formData.type}
            onValueChange={(v) =>
              setFormData({ ...formData, type: v as ExamType })
            }
            options={EXAM_TYPE_OPTIONS}
          />

          <UniSelect
            label="Level"
            value={formData.level}
            onValueChange={(v) =>
              setFormData({ ...formData, level: v as ExamLevel })
            }
            options={EXAM_LEVEL_OPTIONS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <UniInput
            label="Subject"
            value={formData.subject}
            onValueChange={(v) => setFormData({ ...formData, subject: v })}
            placeholder="e.g. Mathematics"
          />

          <UniSelect
            label="Education Stage"
            value={formData.educationStage}
            onValueChange={(v) =>
              setFormData({ ...formData, educationStage: v })
            }
            options={EDUCATION_STAGE_OPTIONS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <UniInput
            label="Academic Year"
            value={formData.academicYear}
            onValueChange={(v) =>
              setFormData({ ...formData, academicYear: v })
            }
          />

          <UniSelect
            label="Term"
            value={formData.term}
            onValueChange={(v) => setFormData({ ...formData, term: v })}
            options={TERM_OPTIONS}
          />

          <UniInput
            label="Month"
            value={formData.month}
            onValueChange={(v) => setFormData({ ...formData, month: v })}
            placeholder="e.g. October"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <UniInput
            label="Questions"
            type="number"
            min={1}
            value={formData.questionsCount}
            onValueChange={(v) =>
              setFormData({ ...formData, questionsCount: parseInt(v, 10) || 0 })
            }
          />

          <UniInput
            label="Total Points"
            type="number"
            min={1}
            value={formData.totalPoints}
            onValueChange={(v) =>
              setFormData({ ...formData, totalPoints: parseInt(v, 10) || 0 })
            }
          />

          <UniInput
            label="Duration (min)"
            type="number"
            min={1}
            value={formData.durationMinutes}
            onValueChange={(v) =>
              setFormData({
                ...formData,
                durationMinutes: parseInt(v, 10) || 0,
              })
            }
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <UniInput
            label="Passing Score (%)"
            type="number"
            min={1}
            max={100}
            value={formData.passingScorePercent}
            onValueChange={(v) =>
              setFormData({
                ...formData,
                passingScorePercent: parseInt(v, 10) || 0,
              })
            }
          />

          <UniInput
            label="Attempts Allowed"
            type="number"
            min={1}
            value={formData.attemptsAllowed}
            onValueChange={(v) =>
              setFormData({
                ...formData,
                attemptsAllowed: parseInt(v, 10) || 1,
              })
            }
          />

          <UniSelect
            label="Status"
            value={formData.status}
            onValueChange={(v) =>
              setFormData({ ...formData, status: v as ExamStatus })
            }
            options={STATUS_OPTIONS}
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100 mt-1">
          <button
            type="button"
            onClick={onClose}
            className={ADMIN_MODAL_CANCEL_BTN}
          >
            Cancel
          </button>
          <button type="submit" className={ADMIN_MODAL_PRIMARY_BTN}>
            <Check className="size-4" />
            <span>{initialData ? "Save Changes" : "Create Exam"}</span>
          </button>
        </div>
      </form>
    </AdminModal>
  )
}
