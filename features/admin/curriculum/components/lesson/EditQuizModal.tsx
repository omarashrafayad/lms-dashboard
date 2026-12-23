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
import { HelpCircle, Loader2 } from "lucide-react"
import { useQuizById, useUpdateQuiz } from "../../hooks/useCurriculum"
import { toast } from "sonner"

export interface EditQuizModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  quizId?: string
  lessonId?: string
  onSuccess?: () => void
}

export function EditQuizModal({
  open,
  onOpenChange,
  quizId,
  lessonId,
  onSuccess,
}: EditQuizModalProps) {
  const { data: quizDetail, isLoading: isLoadingDetail } = useQuizById(
    open && quizId ? quizId : undefined
  )
  const updateQuizMutation = useUpdateQuiz()

  const [title, setTitle] = React.useState("")
  const [passingScore, setPassingScore] = React.useState<number>(70)
  const [timeLimit, setTimeLimit] = React.useState<number>(15)
  const [isPublished, setIsPublished] = React.useState<boolean>(true)

  React.useEffect(() => {
    if (quizDetail) {
      setTitle(quizDetail.title || "")
      setPassingScore(quizDetail.passingScore ?? 70)
      setTimeLimit(quizDetail.timeLimit ?? 15)
      setIsPublished(quizDetail.isPublished ?? true)
    }
  }, [quizDetail])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!quizId) return
    if (!title.trim()) {
      toast.error("Please enter a quiz title")
      return
    }

    try {
      await updateQuizMutation.mutateAsync({
        quizId,
        lessonId,
        data: {
          request: {
            lessonId,
            title: title.trim(),
            passingScore: Number(passingScore) || 70,
            timeLimit: Number(timeLimit) || 15,
            isPublished,
          },
        },
      })
      toast.success("Quiz updated successfully!")
      onOpenChange(false)
      onSuccess?.()
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.title ||
        err?.message ||
        "Failed to update quiz"
      toast.error(msg)
    }
  }

  return (
    <AdminModal
      open={open}
      onClose={() => onOpenChange(false)}
      disableClose={updateQuizMutation.isPending}
      maxWidth="max-w-lg"
      icon={<HelpCircle className="size-5" />}
      title="Edit Quiz"
      subtitle="Update the title, passing score, and time limit for this assessment quiz."
    >
      {isLoadingDetail ? (
        <div className="py-12 flex flex-col items-center justify-center gap-2">
          <Loader2 className="size-6 text-[#F59E0B] animate-spin" />
          <span className="text-xs text-zinc-500">Loading quiz details...</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <UniInput
            label="Quiz Title"
            value={title}
            onValueChange={setTitle}
            placeholder="e.g. Chapter 1 Assessment"
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UniInput
              label="Passing Score (%)"
              type="number"
              min={1}
              max={100}
              value={passingScore}
              onValueChange={(v) => setPassingScore(Number(v) || 0)}
            />

            <UniInput
              label="Time Limit (mins)"
              type="number"
              min={1}
              max={300}
              value={timeLimit}
              onValueChange={(v) => setTimeLimit(Number(v) || 1)}
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl border border-zinc-200/80 bg-zinc-50/40">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-[#243B53]">
                Published Status
              </span>
              <span className="text-[11px] text-zinc-400">
                Active quizzes are accessible to students.
              </span>
            </div>
            <Switch checked={isPublished} onCheckedChange={setIsPublished} />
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
              disabled={updateQuizMutation.isPending}
              className={ADMIN_MODAL_PRIMARY_BTN}
            >
              {updateQuizMutation.isPending && (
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
