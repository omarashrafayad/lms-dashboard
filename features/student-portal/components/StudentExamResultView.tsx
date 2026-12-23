"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "motion/react"
import {
  ChevronLeft,
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Trophy,
  Sparkles,
} from "lucide-react"
import { PageHeader } from "@/components/layout/PageHeader"
import { useStudentExamResult } from "../hooks/useStudentPortal"

interface StudentExamResultViewProps {
  examId: string
}

const CONFETTI_PIECES = Array.from({ length: 28 }).map((_, idx) => ({
  id: idx,
  left: `${(idx * 3.7 + (idx % 3) * 5) % 98}%`,
  delay: (idx % 7) * 0.08,
  duration: 2.2 + (idx % 5) * 0.35,
  rotate: (idx % 2 === 0 ? 1 : -1) * (180 + (idx % 4) * 90),
  size: 7 + (idx % 4) * 3,
  color: [
    "#FFB543",
    "#10B981",
    "#3B82F6",
    "#F43F5E",
    "#A855F7",
    "#FACC15",
  ][idx % 6],
}))

export function StudentExamResultView({ examId }: StudentExamResultViewProps) {
  const router = useRouter()
  const [expandedQuestions, setExpandedQuestions] = React.useState<
    Record<string, boolean>
  >({})
  const [showCelebration, setShowCelebration] = React.useState(true)

  const { data, isLoading, isFetching, isError, refetch } = useStudentExamResult(
    examId,
    true
  )

  const isWaitingForResult = isLoading || isFetching
  const payload = isWaitingForResult ? null : data
  const resultObj = payload?.result || payload
  const examObj = payload?.exam

  const score = resultObj?.earnedPoints ?? resultObj?.score ?? 0
  const totalPoints = examObj?.totalPoints ?? payload?.totalPoints ?? 100
  const pct =
    payload?.percentage ??
    (totalPoints > 0 ? Math.round((score / totalPoints) * 100) : resultObj?.score ?? 0)
  const correctCount = resultObj?.correctAnswers ?? 0
  const wrongCount = resultObj?.wrongAnswers ?? 0
  const completionMinutes = resultObj?.completionMinutes ?? 0
  const attempts = resultObj?.attempts ?? 1
  const statusText = resultObj?.status || (pct >= 50 ? "Passed" : "Not Passed")
  const isPassed = Boolean(
    payload &&
      (payload.passed ??
        (statusText.toLowerCase().includes("pass") ||
          pct >= (examObj?.passingScore ?? 50)))
  )

  const completedAtFormatted = resultObj?.completedAt
    ? new Date(resultObj.completedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Submitted"

  const answers = payload?.answers || []

  React.useEffect(() => {
    if (isPassed) {
      setShowCelebration(true)
      const timer = setTimeout(() => setShowCelebration(false), 4500)
      return () => clearTimeout(timer)
    }
  }, [isPassed])

  const toggleQuestion = (id: string) => {
    setExpandedQuestions((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div className="flex flex-col min-h-full relative overflow-hidden">
      <AnimatePresence>
        {isPassed && showCelebration && (
          <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
            {CONFETTI_PIECES.map((piece) => (
              <motion.div
                key={piece.id}
                initial={{ y: -40, opacity: 1, rotate: 0, scale: 0.9 }}
                animate={{
                  y: "105vh",
                  opacity: [1, 1, 0],
                  rotate: piece.rotate,
                  scale: [1, 1.15, 0.85],
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: piece.duration,
                  delay: piece.delay,
                  ease: "easeOut",
                }}
                style={{
                  position: "absolute",
                  left: piece.left,
                  width: piece.size,
                  height: piece.size * 0.65,
                  backgroundColor: piece.color,
                  borderRadius: "3px",
                }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      <PageHeader
        title={examObj?.title || "Examination Result"}
        description={
          examObj?.subjects?.length
            ? `${examObj.subjects.join(", ")} â€¢ Evaluation & Answer Review`
            : "Official assessment score report and breakdown"
        }
      />

      <main className="p-4 sm:p-6 lg:p-8 max-w-5xl w-full mx-auto flex flex-col gap-6 pb-16">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => router.push("/student/exams")}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#243B53] hover:bg-[#1E3348] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <ChevronLeft className="size-4" />
            <span>Back to My Exams</span>
          </button>
        </div>

        {isWaitingForResult ? (
          <div className="p-16 rounded-3xl bg-white border border-zinc-200/80 flex flex-col items-center justify-center gap-3 shadow-2xs">
            <Loader2 className="size-8 animate-spin text-brand-orange" />
            <p className="text-xs font-semibold text-zinc-500">
              Loading assessment result...
            </p>
          </div>
        ) : isError || !payload ? (
          <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3 shadow-2xs">
            <AlertCircle className="size-10 text-rose-500" />
            <h3 className="text-base font-bold text-zinc-900">
              Could not load exam result
            </h3>
            <p className="text-xs text-zinc-500 max-w-md">
              We were unable to retrieve your examination report right now.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-5 py-2.5 rounded-xl bg-brand-orange text-white text-xs font-bold hover:brightness-105 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Score Hero Card */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 210, damping: 20 }}
              className={`relative overflow-hidden p-7 md:p-8 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-6 text-white shadow-xl ${
                isPassed
                  ? "bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-900 border-emerald-500"
                  : "bg-gradient-to-br from-rose-700 to-red-900 border-rose-600"
              }`}
            >
              <div className="relative z-10 flex items-center gap-4">
                <div className="size-16 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                  {isPassed ? (
                    <Trophy className="size-8 text-amber-300" />
                  ) : (
                    <Award className="size-8 text-white" />
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white w-fit">
                    {isPassed && <Sparkles className="size-3 text-amber-300" />}
                    {statusText}
                  </span>
                  <h2 className="text-xl font-extrabold leading-tight">
                    {examObj?.title || "Examination Result"}
                  </h2>
                  <span className="text-xs text-white/80">
                    Attempts Used: {attempts} â€¢ Completed: {completedAtFormatted}
                  </span>
                </div>
              </div>

              <div className="relative z-10 flex flex-col sm:items-end bg-[#1E3A54]/30 px-6 py-4 rounded-2xl border border-white/15 shrink-0">
                <span className="text-xs text-white/75">Final Score</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold">{score}</span>
                  <span className="text-sm opacity-75">/ {totalPoints}</span>
                </div>
                <span className="text-xs font-bold text-amber-300">{pct}% Grade</span>
              </div>
            </motion.div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs text-xs">
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] text-zinc-400">Correct Answers</span>
                <span className="font-bold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="size-3.5" /> {correctCount} Questions
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] text-zinc-400">Wrong Answers</span>
                <span className="font-bold text-rose-600 flex items-center gap-1">
                  <XCircle className="size-3.5" /> {wrongCount} Questions
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] text-zinc-400">Completion Time</span>
                <span className="font-bold text-zinc-800 flex items-center gap-1">
                  <Clock className="size-3.5 text-brand-orange" /> {completionMinutes} mins
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] text-zinc-400">Submission Date</span>
                <span className="font-bold text-zinc-800">{completedAtFormatted}</span>
              </div>
            </div>

            {/* Question-by-Question Review */}
            {answers.length > 0 && (
              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-extrabold text-zinc-900">
                  Question-by-Question Review ({answers.length})
                </h3>

                {answers.map((ans, idx) => {
                  const isExpanded = !!expandedQuestions[ans.questionId]
                  return (
                    <div
                      key={ans.questionId}
                      className="p-4 rounded-2xl border border-zinc-200/80 bg-white flex flex-col gap-3 shadow-2xs"
                    >
                      <div
                        onClick={() => toggleQuestion(ans.questionId)}
                        className="flex items-center justify-between cursor-pointer gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`size-6 rounded-lg text-white text-xs font-bold flex items-center justify-center shrink-0 ${
                              ans.isCorrect ? "bg-emerald-600" : "bg-rose-600"
                            }`}
                          >
                            {ans.order || idx + 1}
                          </span>
                          <span className="text-xs font-bold text-zinc-800 truncate">
                            {ans.questionText || `Question ${idx + 1}`}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              ans.isCorrect
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-rose-50 text-rose-700"
                            }`}
                          >
                            {ans.isCorrect ? "Correct" : "Incorrect"}
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="size-4 text-zinc-400" />
                          ) : (
                            <ChevronDown className="size-4 text-zinc-400" />
                          )}
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="pt-2 border-t border-zinc-100 flex flex-col gap-2 text-xs">
                          <p className="text-zinc-800 font-medium">{ans.questionText}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                              <span className="text-[10px] font-bold uppercase text-zinc-400 block">
                                Your Answer
                              </span>
                              <span className="font-bold text-zinc-900">
                                {ans.submittedAnswer || "No answer"}
                              </span>
                            </div>
                            {ans.correctAnswerText && (
                              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                                <span className="text-[10px] font-bold uppercase text-emerald-700 block">
                                  Correct Answer
                                </span>
                                <span className="font-bold text-emerald-950">
                                  {ans.correctAnswerText}
                                </span>
                              </div>
                            )}
                          </div>
                          {ans.explanation && (
                            <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-600">
                              <span className="font-bold text-zinc-900">
                                Explanation:{" "}
                              </span>
                              {ans.explanation}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
