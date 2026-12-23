"use client"

import * as React from "react"
import {
  HelpCircle,
  Plus,
  Trash2,
  Loader2,
  CheckCircle2,
  FolderPlus,
  Layers,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { UniInput } from "@/components/shared/UniInput"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import { useCreateQuiz } from "../../hooks/useCurriculum"
import { toast } from "sonner"

export interface CreateQuizQuestionPayload {
  questionText: string
  options: string
  correctAnswer: string
  explanation: string
  order: number
}

export interface CreateQuizGroupPayload {
  name: string
  order: number
  questions: CreateQuizQuestionPayload[]
}

export interface CreateQuizPayload {
  lessonId: string
  title: string
  passingScore: number
  timeLimit: number
  isPublished: boolean
  groups: CreateQuizGroupPayload[]
}

export interface AddQuizModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  lessonId: string
  onSuccess?: () => void
}

interface QuestionDraft {
  id: string
  questionText: string
  options: string
  correctAnswer: string
  explanation: string
}

interface QuestionGroupDraft {
  id: string
  title: string
  questions: QuestionDraft[]
}

const createInitialGroup = (): QuestionGroupDraft => ({
  id: `g-${Date.now()}`,
  title: "Group 1",
  questions: [
    {
      id: `q-${Date.now()}-1`,
      questionText: "",
      options: "Option A, Option B, Option C, Option D",
      correctAnswer: "Option A",
      explanation: "",
    },
  ],
})

export function AddQuizModal({
  open,
  onOpenChange,
  lessonId,
  onSuccess,
}: AddQuizModalProps) {
  const [title, setTitle] = React.useState("")
  const [passingScore, setPassingScore] = React.useState<number>(70)
  const [timeLimit, setTimeLimit] = React.useState<number>(15)
  const [isPublished, setIsPublished] = React.useState<boolean>(true)

  const [groups, setGroups] = React.useState<QuestionGroupDraft[]>([
    createInitialGroup(),
  ])

  const createQuizMutation = useCreateQuiz()

  const handleAddGroup = () => {
    setGroups((prev) => [
      ...prev,
      {
        id: `g-${Date.now()}`,
        title: `Group ${prev.length + 1}`,
        questions: [
          {
            id: `q-${Date.now()}`,
            questionText: "",
            options: "Option A, Option B, Option C, Option D",
            correctAnswer: "Option A",
            explanation: "",
          },
        ],
      },
    ])
  }

  const handleRemoveGroup = (groupId: string) => {
    if (groups.length <= 1) {
      toast.error("The quiz must have at least one group")
      return
    }
    setGroups((prev) => prev.filter((g) => g.id !== groupId))
  }

  const handleGroupTitleChange = (groupId: string, newTitle: string) => {
    setGroups((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, title: newTitle } : g))
    )
  }

  const handleAddQuestion = (groupId: string) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g
        return {
          ...g,
          questions: [
            ...g.questions,
            {
              id: `q-${Date.now()}`,
              questionText: "",
              options: "Option A, Option B, Option C, Option D",
              correctAnswer: "Option A",
              explanation: "",
            },
          ],
        }
      })
    )
  }

  const handleRemoveQuestion = (groupId: string, questionId: string) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g
        if (g.questions.length <= 1) {
          toast.error("Each group must have at least one question")
          return g
        }
        return {
          ...g,
          questions: g.questions.filter((q) => q.id !== questionId),
        }
      })
    )
  }

  const handleQuestionChange = (
    groupId: string,
    questionId: string,
    field: keyof Omit<QuestionDraft, "id">,
    value: string
  ) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g
        return {
          ...g,
          questions: g.questions.map((q) =>
            q.id === questionId ? { ...q, [field]: value } : q
          ),
        }
      })
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      toast.error("Please enter a quiz title")
      return
    }

    const emptyGroupTitle = groups.find((g) => !g.title.trim())
    if (emptyGroupTitle) {
      toast.error("Please enter a title for all groups")
      return
    }

    const allQuestions = groups.flatMap((g) => g.questions)
    const invalidQ = allQuestions.find((q) => !q.questionText.trim())
    if (invalidQ) {
      toast.error("Please fill in question text for all questions")
      return
    }

    const payload: CreateQuizPayload = {
      lessonId,
      title: title.trim(),
      passingScore: Number(passingScore) || 70,
      timeLimit: Number(timeLimit) || 15,
      isPublished,
      groups: groups.map((g, groupIdx) => ({
        name: g.title.trim(),
        order: groupIdx + 1,
        questions: g.questions.map((q, qIdx) => ({
          questionText: q.questionText.trim(),
          options: q.options.trim(),
          correctAnswer: q.correctAnswer.trim(),
          explanation: q.explanation.trim(),
          order: qIdx + 1,
        })),
      })),
    }

    try {
      await createQuizMutation.mutateAsync(payload)
      toast.success("Quiz created successfully!")
      setTitle("")
      setGroups([createInitialGroup()])
      onOpenChange(false)
      onSuccess?.()
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.title ||
        err?.message ||
        "Failed to create quiz"
      toast.error(msg)
    }
  }

  return (
    <AdminModal
      open={open}
      onClose={() => onOpenChange(false)}
      disableClose={createQuizMutation.isPending}
      maxWidth="max-w-3xl"
      icon={<HelpCircle className="size-5" />}
      title="Create Lesson Quiz"
      subtitle="Configure assessment settings and organize your questions into groups."
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            disabled={createQuizMutation.isPending}
            onClick={() => onOpenChange(false)}
            className={ADMIN_MODAL_CANCEL_BTN}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="add-lesson-quiz-form"
            disabled={createQuizMutation.isPending}
            className={ADMIN_MODAL_PRIMARY_BTN}
          >
            {createQuizMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Creating Quiz...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="size-4" />
                <span>Create Quiz</span>
              </>
            )}
          </Button>
        </>
      }
    >
      <form
        id="add-lesson-quiz-form"
        onSubmit={handleSubmit}
        className="flex flex-col gap-5"
      >
        <UniInput
          label="Quiz Title"
          value={title}
          onValueChange={setTitle}
          placeholder="e.g. Chapter Review Quiz"
          required
          autoFocus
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
            label="Time Limit (minutes)"
            type="number"
            min={1}
            value={timeLimit}
            onValueChange={(v) => setTimeLimit(Number(v) || 1)}
          />
        </div>

        <div className="rounded-xl border border-zinc-200/80 p-3.5 px-4 flex items-center justify-between bg-zinc-50/40">
          <div className="flex flex-col pr-4">
            <span className="text-xs font-semibold text-[#243B53]">
              Publish Immediately
            </span>
            <span className="text-[11px] text-zinc-400">
              Make this quiz visible and active for enrolled students
            </span>
          </div>
          <Switch checked={isPublished} onCheckedChange={setIsPublished} />
        </div>

        {/* Question Groups Section with Sticky Add Group Header */}
        <div className="flex flex-col gap-4 pt-2 border-t border-zinc-100">
          <div className="sticky -top-6 z-20 -mx-6 px-6 py-3 bg-white/95 backdrop-blur-sm border-b border-zinc-200/80 shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-[#F59E0B]" />
              <span className="text-xs font-bold text-[#243B53]">
                Question Groups ({groups.length})
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddGroup}
              className="h-8 px-3.5 rounded-xl bg-[#243B53] hover:bg-[#1E3A54] text-white border-[#243B53] text-xs font-semibold gap-1.5 cursor-pointer shadow-2xs"
            >
              <FolderPlus className="size-3.5 text-[#FFB543]" />
              <span>Add Group</span>
            </Button>
          </div>

          <div className="flex flex-col gap-6">
            {groups.map((group, groupIdx) => (
              <div
                key={group.id}
                className="rounded-2xl border border-zinc-200 bg-zinc-50/50 p-4 flex flex-col gap-4"
              >
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-zinc-200/70">
                  <div className="flex items-center gap-2.5 flex-1">
                    <span className="text-xs font-bold text-[#243B53] whitespace-nowrap">
                      Group {groupIdx + 1}:
                    </span>
                    <UniInput
                      value={group.title}
                      onValueChange={(v) => handleGroupTitleChange(group.id, v)}
                      placeholder="Group Title (e.g. Vocabulary, Grammar)"
                      className="flex-1 max-w-xs"
                      inputClassName="h-9 text-xs font-medium"
                      required
                    />
                  </div>
                  {groups.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveGroup(group.id)}
                      className="h-8 px-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg text-xs gap-1 cursor-pointer"
                    >
                      <Trash2 className="size-3.5" />
                      <span>Delete Group</span>
                    </Button>
                  )}
                </div>

                <div className="flex flex-col gap-3">
                  {group.questions.map((q, qIdx) => (
                    <div
                      key={q.id}
                      className="p-4 rounded-xl border border-zinc-200/90 bg-white shadow-2xs flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#243B53]">
                          Question {qIdx + 1}
                        </span>
                        {group.questions.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveQuestion(group.id, q.id)}
                            className="size-7 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        )}
                      </div>

                      <UniInput
                        label="Question Text"
                        value={q.questionText}
                        onValueChange={(v) =>
                          handleQuestionChange(group.id, q.id, "questionText", v)
                        }
                        placeholder="e.g. Which of the following is equivalent to 1/2?"
                        required
                      />

                      <UniInput
                        label="Options (comma-separated)"
                        value={q.options}
                        onValueChange={(v) =>
                          handleQuestionChange(group.id, q.id, "options", v)
                        }
                        placeholder="Option A, Option B, Option C, Option D"
                        required
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <UniInput
                          label="Correct Answer"
                          value={q.correctAnswer}
                          onValueChange={(v) =>
                            handleQuestionChange(group.id, q.id, "correctAnswer", v)
                          }
                          placeholder="e.g. Option A"
                          required
                        />

                        <UniInput
                          label="Explanation (Optional)"
                          value={q.explanation}
                          onValueChange={(v) =>
                            handleQuestionChange(group.id, q.id, "explanation", v)
                          }
                          placeholder="e.g. Because 2/4 reduces to 1/2"
                        />
                      </div>
                    </div>
                  ))}

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleAddQuestion(group.id)}
                    className="w-full h-9 mt-1 border-dashed border-zinc-300 text-[#243B53] hover:bg-zinc-100/60 rounded-xl text-xs font-semibold gap-1 cursor-pointer"
                  >
                    <Plus className="size-3.5" />
                    <span>
                      Add Question to {group.title || `Group ${groupIdx + 1}`}
                    </span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </form>
    </AdminModal>
  )
}
