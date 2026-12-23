"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight, Eye } from "lucide-react"
import { LessonQuizData } from "../../types/lesson.types"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"

export interface ExamPreviewModalProps {
  isOpen: boolean
  onClose: () => void
  quiz: LessonQuizData
  subjectName?: string
}

export function ExamPreviewModal({
  isOpen,
  onClose,
  quiz,
  subjectName = "Mathematics Fundamentals",
}: ExamPreviewModalProps) {
  const [currentIndex, setCurrentIndex] = React.useState(0)
  const [selectedOptionId, setSelectedOptionId] = React.useState<string | null>(
    null
  )

  const questions =
    quiz.questions && quiz.questions.length > 0
      ? quiz.questions
      : [
          {
            id: "q-default",
            text: "No questions added yet.",
            type: "Multiple Choice" as const,
            points: 1,
            required: true,
            options: [
              { id: "opt-1", text: "Option A", isCorrect: true },
              { id: "opt-2", text: "Option B", isCorrect: false },
            ],
          },
        ]

  const currentQ = questions[Math.min(currentIndex, questions.length - 1)]
  const totalQuestions = questions.length
  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100)
  const optionLetters = ["A", "B", "C", "D", "E", "F"]

  return (
    <AdminModal
      open={isOpen}
      onClose={onClose}
      maxWidth="max-w-2xl"
      icon={<Eye className="size-5" />}
      title={quiz.title || "Exam Preview"}
      subtitle={`${subjectName} · ${totalQuestions} questions · ${quiz.timeLimit || 30} min · Passing score ${quiz.passingScore || 60}%`}
      headerExtra={
        <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/10 text-slate-100 border border-white/15">
          Student Preview · Read-only
        </span>
      }
      footer={
        <div className="w-full flex items-center justify-between">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => {
              setCurrentIndex((prev) => Math.max(0, prev - 1))
              setSelectedOptionId(null)
            }}
            className={`${ADMIN_MODAL_CANCEL_BTN} inline-flex items-center gap-1.5`}
          >
            <ChevronLeft className="size-4" />
            <span>Previous</span>
          </button>

          <button
            type="button"
            disabled={currentIndex === totalQuestions - 1}
            onClick={() => {
              setCurrentIndex((prev) =>
                Math.min(totalQuestions - 1, prev + 1)
              )
              setSelectedOptionId(null)
            }}
            className={ADMIN_MODAL_PRIMARY_BTN}
          >
            <span>Next</span>
            <ChevronRight className="size-4" />
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#243B53]">
            <span>
              Question {currentIndex + 1} of {totalQuestions}
            </span>
            <span>{progressPercent}%</span>
          </div>
          <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#FFB543] to-[#F59E0B] rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="bg-zinc-50/50 rounded-2xl border border-zinc-200/80 p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[11px] font-bold tracking-wider text-[#243B53]/70 uppercase">
              {currentQ.type.toUpperCase()} · {currentQ.points} PTS
            </span>
            {currentQ.required && (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-[#F59E0B] border border-amber-200/70">
                Required
              </span>
            )}
          </div>

          <h2 className="text-base font-bold text-[#243B53] leading-snug" dir="auto">
            {currentQ.text || "Untitled Question"}
          </h2>

          <div className="flex flex-col gap-2.5 pt-1">
            {currentQ.options.map((option, optIdx) => {
              const isSelected = selectedOptionId === option.id
              const letter = optionLetters[optIdx] || `${optIdx + 1}`

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSelectedOptionId(option.id)}
                  className={`w-full p-3.5 rounded-xl border text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#F59E0B] bg-amber-50/50 ring-1 ring-[#F59E0B]/30"
                      : "border-zinc-200 hover:border-[#243B53]/30 bg-white"
                  }`}
                >
                  <span
                    className={`size-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? "bg-[#F59E0B] text-white"
                        : "bg-[#243B53]/10 text-[#243B53]"
                    }`}
                  >
                    {letter}
                  </span>
                  <span
                    className={`text-xs leading-relaxed ${
                      isSelected
                        ? "text-[#243B53] font-bold"
                        : "text-zinc-700 font-medium"
                    }`}
                    dir="auto"
                  >
                    {option.text || `Option ${optIdx + 1}`}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </AdminModal>
  )
}
