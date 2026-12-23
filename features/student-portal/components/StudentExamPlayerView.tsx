"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  Clock,
  AlertTriangle,
  Flag,
  ChevronLeft,
  ChevronRight,
  Send,
  FileCheck,
  AlertCircle,
  Loader2,
  Eye,
  CalendarOff,
  Award,
  CheckCircle2,
  Calendar,
} from "lucide-react"
import { PageHeader } from "@/components/layout/PageHeader"
import {
  useStudentExam,
  useSubmitStudentExamAttempt,
} from "../hooks/useStudentPortal"
import { StudentExamQuestion } from "../types/studentApi.types"

interface StudentExamPlayerViewProps {
  examId: string
}

export function StudentExamPlayerView({ examId }: StudentExamPlayerViewProps) {
  const router = useRouter()
  const { data, isLoading, isError, error, refetch } = useStudentExam(examId)
  const submitMutation = useSubmitStudentExamAttempt(examId)

  const [currentQuestionIndex, setCurrentQuestionIndex] = React.useState(0)
  const [answers, setAnswers] = React.useState<Record<string, string>>({})
  const [flagged, setFlagged] = React.useState<Record<string, boolean>>({})
  const [timeLeftSeconds, setTimeLeftSeconds] = React.useState(3600)
  const [elapsedSeconds, setElapsedSeconds] = React.useState(0)
  const [showConfirmSubmit, setShowConfirmSubmit] = React.useState(false)
  const [submitError, setSubmitError] = React.useState<string | null>(null)

  const exam = data?.exam
  const access = data?.access
  const questions: StudentExamQuestion[] = React.useMemo(
    () =>
      [...(data?.questions || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [data?.questions]
  )

  React.useEffect(() => {
    if (exam?.durationMinutes) {
      setTimeLeftSeconds(exam.durationMinutes * 60)
      setElapsedSeconds(0)
    }
  }, [exam?.durationMinutes])

  React.useEffect(() => {
    if (!exam || access?.canAttempt === false) return
    const timer = setInterval(() => {
      setElapsedSeconds((e) => e + 1)
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [exam, access?.canAttempt])

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const formatDate = (iso?: string) => {
    if (!iso) return "â€”"
    try {
      return new Date(iso).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    } catch {
      return iso
    }
  }

  const currentQuestion = questions[currentQuestionIndex]

  const handleSelectOption = (option: string) => {
    if (!currentQuestion) return
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: option }))
  }

  const handleTextAnswer = (text: string) => {
    if (!currentQuestion) return
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: text }))
  }

  const toggleFlag = () => {
    if (!currentQuestion) return
    setFlagged((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }))
  }

  const answeredCount = Object.keys(answers).filter((k) => !!answers[k]).length
  const unansweredCount = Math.max(0, questions.length - answeredCount)

  const handleConfirmSubmit = async () => {
    setShowConfirmSubmit(false)
    setSubmitError(null)
    try {
      const payload = {
        answers: questions.map((q) => ({
          questionId: q.id,
          answer: answers[q.id] || "",
        })),
        timeSpentSeconds: elapsedSeconds,
      }
      await submitMutation.mutateAsync(payload)
      router.push(`/student/exams/${examId}/result`)
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.message ||
          "We couldn't submit your exam right now. Please check your connection and try again."
      )
    }
  }

  // Friendly, clear explanation when student cannot enter exam
  const getUnavailableDetails = () => {
    const apiErrMsg =
      (error as any)?.response?.data?.message ||
      (error as any)?.response?.data?.title ||
      ""
    const reason = (access?.closedReason || apiErrMsg || "").trim()
    const lowerReason = reason.toLowerCase()

    const noRemaining =
      access && access.remainingAttempts <= 0 && access.attemptsUsed > 0

    if (noRemaining) {
      return {
        title: "All Exam Attempts Completed",
        subtitle: `You have completed ${access.attemptsUsed} of ${
          exam?.attemptsAllowed ?? access.attemptsUsed
        } allowed attempt(s) for this examination. You can review your submitted grade and performance below.`,
        canViewResult: true,
      }
    }

    const now = Date.now()
    const availableFromTs = exam?.availableFrom ? Date.parse(exam.availableFrom) : NaN
    if (!Number.isNaN(availableFromTs) && availableFromTs > now) {
      return {
        title: "Exam Has Not Started Yet",
        subtitle: `This examination is scheduled to open on ${formatDate(
          exam?.availableFrom
        )}. Please return once the scheduled window begins.`,
        canViewResult: Boolean(access?.result || (access?.attemptsUsed ?? 0) > 0),
      }
    }

    const availableToTs = exam?.availableTo ? Date.parse(exam.availableTo) : NaN
    if (
      (!Number.isNaN(availableToTs) && availableToTs < now) ||
      lowerReason.includes("expired") ||
      lowerReason.includes("ended")
    ) {
      return {
        title: "Examination Window Has Ended",
        subtitle:
          reason ||
          `The submission window for this assessment closed on ${formatDate(
            exam?.availableTo
          )}.`,
        canViewResult: Boolean(access?.result || (access?.attemptsUsed ?? 0) > 0),
      }
    }

    return {
      title: "Unable to Access This Examination",
      subtitle:
        reason ||
        "This examination is not currently open for new attempts. Please contact your instructor if you believe this is unexpected.",
      canViewResult: Boolean(access?.result || (access?.attemptsUsed ?? 0) > 0),
    }
  }

  const unavailableInfo = getUnavailableDetails()

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={exam?.title || "Examination"}
        description={
          exam
            ? `${exam.subjects?.join(", ") || "Assessment"} â€¢ ${exam.level || ""} â€¢ Total Marks: ${exam.totalPoints} pts`
            : "Official examination session"
        }
      />

      <main className="p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto flex flex-col gap-6 pb-16">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => router.push("/student/exams")}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#243B53] hover:bg-[#1E3348] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <ChevronLeft className="size-4" />
            <span>Back to My Exams</span>
          </button>

          {exam && access?.canAttempt !== false && questions.length > 0 && (
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-sm font-bold border shadow-2xs ${
                timeLeftSeconds < 300
                  ? "bg-rose-50 text-rose-600 border-rose-200 animate-pulse"
                  : "bg-white text-zinc-900 border-zinc-200"
              }`}
            >
              <Clock className="size-4 text-brand-orange" />
              <span>{formatTimer(timeLeftSeconds)}</span>
            </div>
          )}
        </div>

        {submitError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <div className="p-16 rounded-3xl bg-white border border-zinc-200/80 flex flex-col items-center justify-center gap-3 shadow-2xs">
            <Loader2 className="size-8 animate-spin text-brand-orange" />
            <p className="text-xs font-semibold text-zinc-500">
              Loading examination details and questions...
            </p>
          </div>
        ) : isError || (access && !access.canAttempt) ? (
          /* Friendly Unavailable / Access Denied Card */
          <div className="p-8 md:p-12 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col items-center text-center gap-6">
            <div className="size-18 rounded-2xl bg-amber-50 text-brand-orange border border-amber-200/70 flex items-center justify-center shadow-2xs">
              <CalendarOff className="size-9" />
            </div>

            <div className="flex flex-col gap-2 max-w-lg">
              <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 text-amber-900 w-fit mx-auto">
                Exam Access Notice
              </span>
              <h2 className="text-xl font-extrabold text-zinc-900">
                {unavailableInfo.title}
              </h2>
              <p className="text-xs md:text-sm text-zinc-600 leading-relaxed">
                {unavailableInfo.subtitle}
              </p>
            </div>

            {/* Helpful Context Summary when exam metadata is available */}
            {exam && (
              <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-zinc-50 border border-zinc-200/70 text-left text-xs">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] font-bold uppercase text-zinc-400">
                    Exam Window
                  </span>
                  <span className="font-semibold text-zinc-800 flex items-center gap-1">
                    <Calendar className="size-3.5 text-brand-orange shrink-0" />
                    <span className="truncate">{formatDate(exam.availableFrom)}</span>
                  </span>
                  <span className="text-[11px] text-zinc-500 pl-4.5">
                    to {formatDate(exam.availableTo)}
                  </span>
                </div>

                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] font-bold uppercase text-zinc-400">
                    Attempts Used
                  </span>
                  <span className="font-bold text-zinc-900">
                    {access?.attemptsUsed ?? 0} / {exam.attemptsAllowed || 1} Attempts
                  </span>
                  <span className="text-[11px] text-zinc-500">
                    Remaining: {access?.remainingAttempts ?? 0}
                  </span>
                </div>

                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] font-bold uppercase text-zinc-400">
                    Latest Status
                  </span>
                  {access?.result ? (
                    <span className="font-bold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="size-3.5" />
                      {access.result.earnedPoints} / {exam.totalPoints} pts (
                      {access.result.status})
                    </span>
                  ) : (
                    <span className="font-semibold text-zinc-700">
                      Passing Score: {exam.passingScore}%
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => router.push("/student/exams")}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#243B53] hover:bg-[#1E3348] text-white text-xs font-bold cursor-pointer transition-colors"
              >
                <ChevronLeft className="size-4" />
                <span>Back to My Exams</span>
              </button>

              {isError && !access && (
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white text-xs font-bold cursor-pointer"
                >
                  <span>Try Again</span>
                </button>
              )}

              {unavailableInfo.canViewResult && (
                <button
                  type="button"
                  onClick={() => router.push(`/student/exams/${examId}/result`)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white text-xs font-bold cursor-pointer shadow-2xs"
                >
                  <Eye className="size-4" />
                  <span>View My Result</span>
                </button>
              )}
            </div>
          </div>
        ) : questions.length === 0 ? (
          <div className="p-12 rounded-3xl bg-white border border-zinc-200/80 text-center flex flex-col items-center gap-3 shadow-2xs">
            <Award className="size-10 text-zinc-300" />
            <h3 className="text-base font-bold text-zinc-900">
              No Questions Ready Yet
            </h3>
            <p className="text-xs text-zinc-500 max-w-md">
              This examination does not have any published questions at the moment. Please check back later or contact your instructor.
            </p>
            <button
              type="button"
              onClick={() => router.push("/student/exams")}
              className="mt-1 px-5 py-2.5 rounded-xl bg-brand-orange text-white text-xs font-bold hover:brightness-105 cursor-pointer"
            >
              Return to My Exams
            </button>
          </div>
        ) : (
          /* Active Exam Questions Interface */
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Left 3 Cols: Question Area */}
            <div className="lg:col-span-3 p-6 md:p-7 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200/60">
                    Question {currentQuestionIndex + 1} of {questions.length} â€¢{" "}
                    {currentQuestion?.points || 0} Points
                  </span>

                  <button
                    type="button"
                    onClick={toggleFlag}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      flagged[currentQuestion?.id]
                        ? "bg-brand-orange text-white"
                        : "bg-[#243B53] hover:bg-[#1E3348] text-white"
                    }`}
                  >
                    <Flag className="size-3.5" />
                    <span>
                      {flagged[currentQuestion?.id]
                        ? "Flagged for Review"
                        : "Flag Question"}
                    </span>
                  </button>
                </div>

                {/* Question Text */}
                <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200/80">
                  <h3 className="text-sm md:text-base font-bold text-zinc-900 leading-relaxed">
                    {currentQuestion?.questionText}
                  </h3>
                </div>

                {/* Options */}
                {currentQuestion?.options && currentQuestion.options.length > 0 ? (
                  <div className="flex flex-col gap-3">
                    {currentQuestion.options.map((option, idx) => {
                      const isSelected = answers[currentQuestion.id] === option
                      const letter = String.fromCharCode(65 + idx)

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectOption(option)}
                          className={`flex items-center gap-3.5 p-4 rounded-2xl border text-left text-xs md:text-sm font-medium transition-all cursor-pointer ${
                            isSelected
                              ? "bg-amber-50 border-brand-orange ring-2 ring-brand-orange/20 text-[#1E3348] font-bold shadow-2xs"
                              : "bg-white border-zinc-200 hover:bg-zinc-50 text-zinc-700"
                          }`}
                        >
                          <span
                            className={`size-8 rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0 ${
                              isSelected
                                ? "bg-brand-orange text-white"
                                : "bg-zinc-100 text-zinc-600"
                            }`}
                          >
                            {letter}
                          </span>
                          <span className="flex-1">{option}</span>
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-zinc-600">
                      Write your detailed answer:
                    </label>
                    <textarea
                      rows={5}
                      value={answers[currentQuestion?.id] || ""}
                      onChange={(e) => handleTextAnswer(e.target.value)}
                      placeholder="Type your response here..."
                      className="w-full p-4 rounded-2xl bg-zinc-50 border border-zinc-200 text-xs md:text-sm text-zinc-800 placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-brand-orange/40"
                    />
                  </div>
                )}
              </div>

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setCurrentQuestionIndex((i) => Math.max(0, i - 1))}
                  disabled={currentQuestionIndex === 0}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#243B53] hover:bg-[#1E3348] text-white font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronLeft className="size-4" />
                  <span>Previous</span>
                </button>

                {currentQuestionIndex < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentQuestionIndex((i) => Math.min(questions.length - 1, i + 1))
                    }
                    className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs shadow-2xs cursor-pointer"
                  >
                    <span>Next Question</span>
                    <ChevronRight className="size-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitMutation.isPending}
                    onClick={() => setShowConfirmSubmit(true)}
                    className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-2xs cursor-pointer"
                  >
                    <Send className="size-3.5" />
                    <span>
                      {submitMutation.isPending ? "Submitting..." : "Submit Assessment"}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Right 1 Col: Navigator */}
            <div className="flex flex-col gap-4 p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs h-fit">
              <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
                Question Navigator
              </h4>

              <div className="grid grid-cols-5 gap-2">
                {questions.map((q, idx) => {
                  const isCurrent = idx === currentQuestionIndex
                  const isAnswered = !!answers[q.id]
                  const isFlag = !!flagged[q.id]

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentQuestionIndex(idx)}
                      className={`relative size-9 rounded-xl font-bold text-xs flex items-center justify-center transition-all cursor-pointer ${
                        isCurrent
                          ? "bg-brand-orange text-white ring-2 ring-brand-orange/30 shadow-2xs"
                          : isAnswered
                          ? "bg-emerald-600 text-white"
                          : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                      }`}
                    >
                      {idx + 1}
                      {isFlag && (
                        <span className="absolute -top-1 -right-1 size-2.5 bg-amber-500 rounded-full ring-2 ring-white" />
                      )}
                    </button>
                  )
                })}
              </div>

              <div className="flex flex-col gap-2 pt-3 border-t border-zinc-200 text-xs">
                <div className="flex items-center justify-between text-zinc-600">
                  <span className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-emerald-600" />
                    Answered
                  </span>
                  <span className="font-bold">{answeredCount}</span>
                </div>
                <div className="flex items-center justify-between text-zinc-600">
                  <span className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-zinc-300" />
                    Unanswered
                  </span>
                  <span className="font-bold">{unansweredCount}</span>
                </div>
                <div className="flex items-center justify-between text-zinc-600">
                  <span className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-amber-500" />
                    Flagged
                  </span>
                  <span className="font-bold">
                    {Object.values(flagged).filter(Boolean).length}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={submitMutation.isPending}
                onClick={() => setShowConfirmSubmit(true)}
                className="w-full mt-2 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="size-3.5" />
                <span>
                  {submitMutation.isPending ? "Submitting..." : "Finish & Submit"}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Submit Confirmation Modal */}
        {showConfirmSubmit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#243B53]/65 backdrop-blur-xs animate-in fade-in duration-150">
            <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl flex flex-col gap-4 text-center">
              <div className="size-14 rounded-full bg-amber-50 text-brand-orange flex items-center justify-center mx-auto">
                <AlertTriangle className="size-7" />
              </div>

              <div className="flex flex-col gap-1">
                <h3 className="text-lg font-bold text-zinc-900">
                  Submit Examination?
                </h3>
                <p className="text-xs text-zinc-500">
                  You have answered {answeredCount} out of {questions.length} questions.
                  {unansweredCount > 0 && (
                    <span className="text-rose-600 font-semibold block mt-1">
                      Warning: {unansweredCount} questions are still unanswered.
                    </span>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmSubmit(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[#243B53] hover:bg-[#1E3348] text-white font-bold text-xs cursor-pointer"
                >
                  Return to Questions
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSubmit}
                  className="flex-1 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs cursor-pointer shadow-md"
                >
                  Confirm & Submit
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
