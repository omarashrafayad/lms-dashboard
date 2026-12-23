"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { motion, AnimatePresence } from "motion/react"
import {
  ChevronLeft,
  Award,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Loader2,
  AlertCircle,
  Layers,
  Sparkles,
  Trophy,
  Clock,
} from "lucide-react"
import { PageHeader } from "@/components/layout/PageHeader"
import {
  useStudentQuiz,
  useStudentQuizResult,
  useNextStudentQuizGroup,
} from "../hooks/useStudentPortal"

interface StudentQuizResultViewProps {
  quizId: string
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

export function StudentQuizResultView({ quizId }: StudentQuizResultViewProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const lessonId = searchParams.get("lessonId") || ""
  const subjectId = searchParams.get("subjectId") || ""
  const courseId = searchParams.get("courseId") || ""

  const [actionError, setActionError] = React.useState<string | null>(null)
  const [showCelebration, setShowCelebration] = React.useState(true)

  const { data: quiz } = useStudentQuiz(quizId)
  const {
    data: resultData,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useStudentQuizResult(quizId, true)

  const nextGroupMutation = useNextStudentQuizGroup(quizId)

  const queryParamsString = React.useMemo(() => {
    const p = new URLSearchParams()
    if (lessonId) p.set("lessonId", lessonId)
    if (subjectId) p.set("subjectId", subjectId)
    if (courseId) p.set("courseId", courseId)
    return p.toString()
  }, [lessonId, subjectId, courseId])

  const quizRunnerHref = `/student/quizzes/${quizId}${
    queryParamsString ? `?${queryParamsString}` : ""
  }`

  const backToLessonHref = React.useMemo(() => {
    if (subjectId && lessonId) return `/student/subjects/${subjectId}/lessons/${lessonId}`
    if (courseId && lessonId) return `/student/courses/${courseId}/lessons/${lessonId}`
    if (subjectId) return `/student/subjects/${subjectId}`
    return "/student/subjects"
  }, [subjectId, courseId, lessonId])

  const isWaitingForFreshResult = isLoading || isFetching
  const attempt = isWaitingForFreshResult ? undefined : resultData?.attempt
  const passed = Boolean(attempt?.passed)

  React.useEffect(() => {
    if (passed) {
      setShowCelebration(true)
      const timer = setTimeout(() => setShowCelebration(false), 4500)
      return () => clearTimeout(timer)
    }
  }, [passed, attempt?.id])

  const handleNextGroup = async (currentGroupId: string) => {
    setActionError(null)
    try {
      await nextGroupMutation.mutateAsync(currentGroupId)
      router.push(quizRunnerHref)
    } catch (err: any) {
      setActionError(
        err?.response?.data?.message || "Unable to load the next quiz group."
      )
    }
  }

  const formatTimeSpent = (seconds: number) => {
    if (!seconds || seconds <= 0) return "0s"
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return m > 0 ? `${m}m ${s}s` : `${s}s`
  }

  return (
    <div className="flex flex-col min-h-full relative overflow-hidden">
      {/* Pass Celebration Confetti Overlay */}
      <AnimatePresence>
        {passed && showCelebration && (
          <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
            {CONFETTI_PIECES.map((piece) => (
              <motion.div
                key={piece.id}
                initial={{
                  y: -40,
                  opacity: 1,
                  rotate: 0,
                  scale: 0.9,
                }}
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
        title={attempt?.title || quiz?.title || "Quiz Result"}
        description={
          attempt?.groupName
            ? `${attempt.groupName} â€¢ Detailed Evaluation & Answer Review`
            : "Your quiz score breakdown and answer explanations"
        }
      />

      <main className="p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto flex flex-col gap-6 pb-16">
        {/* Top Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => router.push(backToLessonHref)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#243B53] hover:bg-[#1E3348] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <ChevronLeft className="size-4" />
            <span>Back to Lesson</span>
          </button>

        </div>

        {actionError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {isWaitingForFreshResult ? (
          <div className="p-16 rounded-3xl bg-white border border-zinc-200/80 flex flex-col items-center justify-center gap-3">
            <Loader2 className="size-8 animate-spin text-brand-orange" />
            <p className="text-xs font-semibold text-zinc-500">
              Loading quiz evaluation...
            </p>
          </div>
        ) : isError && !resultData ? (
          <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3">
            <AlertCircle className="size-10 text-rose-500" />
            <h3 className="text-base font-bold text-zinc-900">
              Could not load quiz result
            </h3>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-5 py-2.5 rounded-xl bg-brand-orange text-white text-xs font-bold hover:brightness-105 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : !attempt ? (
          <div className="p-12 rounded-3xl bg-white border border-zinc-200 text-center flex flex-col items-center gap-4">
            <Award className="size-12 text-brand-orange" />
            <div className="flex flex-col gap-1">
              <h3 className="text-base font-bold text-zinc-900">
                No Completed Attempt Yet
              </h3>
              <p className="text-xs text-zinc-500">
                Complete and submit the quiz first to see your score and review.
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.push(quizRunnerHref)}
              className="px-5 py-2.5 rounded-xl bg-brand-orange text-white text-xs font-bold hover:brightness-105 cursor-pointer"
            >
              Take Quiz Now
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Animated Hero Result Card */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 210, damping: 20 }}
              className={`relative overflow-hidden p-7 md:p-8 rounded-3xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 ${
                passed
                  ? "bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-900"
                  : "bg-gradient-to-br from-rose-700 to-red-900"
              }`}
            >
              {/* Animated background glow on pass */}
              {passed && (
                <motion.div
                  animate={{
                    scale: [1, 1.25, 1],
                    opacity: [0.2, 0.35, 0.2],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 3,
                    ease: "easeInOut",
                  }}
                  className="absolute -right-12 -top-12 size-64 rounded-full bg-amber-300/30 blur-3xl pointer-events-none"
                />
              )}

              <div className="relative z-10 flex items-center gap-5">
                <motion.div
                  initial={{ scale: 0, rotate: -25 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 14,
                    delay: 0.15,
                  }}
                  className="size-18 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0 shadow-lg"
                >
                  {passed ? (
                    <Trophy className="size-9 text-amber-300" />
                  ) : (
                    <Award className="size-9 text-white" />
                  )}
                </motion.div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-white/20 w-fit">
                      {passed ? (
                        <>
                          <Sparkles className="size-3 text-amber-300" />
                          Congratulations! Passed
                        </>
                      ) : (
                        "Not Passed Yet"
                      )}
                    </span>
                  </div>

                  <h2 className="text-xl md:text-2xl font-extrabold leading-tight">
                    {attempt.title || quiz?.title}
                  </h2>

                  <span className="text-xs text-white/85 flex flex-wrap items-center gap-2">
                    <span>{attempt.groupName}</span>
                    <span>â€¢</span>
                    <span>Passing Score: {attempt.passingScore}%</span>
                    <span>â€¢</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3" />
                      {formatTimeSpent(attempt.timeSpentSeconds)}
                    </span>
                  </span>
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="relative z-10 flex items-center gap-6 bg-[#1E3A54]/30 px-6 py-4 rounded-2xl border border-white/15 backdrop-blur-xs shrink-0"
              >
                <div className="text-center">
                  <span className="text-xs text-white/75 block">Your Score</span>
                  <span className="text-4xl font-extrabold text-amber-300 tracking-tight">
                    {attempt.percentage}%
                  </span>
                </div>
                <div className="h-12 w-px bg-white/20" />
                <div className="text-xs flex flex-col gap-1">
                  <span className="text-emerald-200 font-bold">
                    Correct: {attempt.correctAnswers} / {attempt.totalQuestions}
                  </span>
                  <span className="text-rose-200 font-bold">
                    Wrong: {attempt.wrongAnswers}
                  </span>
                  <span className="text-white/80 font-medium">
                    Attempts: {attempt.attempts}
                  </span>
                </div>
              </motion.div>
            </motion.div>

            {/* Placement & Progression Bar */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-wrap items-center justify-between gap-3 p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs"
            >
              {resultData?.placement ? (
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600">
                  <Layers className="size-4 text-brand-orange" />
                  <span className="font-bold text-zinc-800">
                    {resultData.placement.subject.name}
                  </span>
                  <span>â€¢</span>
                  <span>{resultData.placement.chapter.name}</span>
                  <span>â€¢</span>
                  <span>{resultData.placement.unit.name}</span>
                </div>
              ) : (
                <div />
              )}

              <div className="flex flex-wrap items-center gap-2">
                {/* {!passed && (
                  <button
                    type="button"
                    onClick={() => router.push(quizRunnerHref)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#243B53] hover:bg-[#1E3348] text-white text-xs font-bold cursor-pointer"
                  >
                    <RotateCcw className="size-3.5" />
                    <span>Retake Group</span>
                  </button>
                )} */}

                {attempt.hasMoreGroups && attempt.nextGroupId && (
                  <button
                    type="button"
                    disabled={nextGroupMutation.isPending}
                    onClick={() => handleNextGroup(attempt.quizGroupId)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white text-xs font-bold shadow-2xs cursor-pointer"
                  >
                    <span>
                      {nextGroupMutation.isPending
                        ? "Loading Next Group..."
                        : "Proceed to Next Group"}
                    </span>
                    <ArrowRight className="size-4" />
                  </button>
                )}
              </div>
            </motion.div>

            {/* Detailed Answer Review */}
            {resultData?.answers && resultData.answers.length > 0 && (
              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-extrabold text-zinc-900">
                  Answer Review & Explanations ({resultData.answers.length})
                </h3>
                {resultData.answers.map((ans, idx) => (
                  <motion.div
                    key={ans.questionId}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + idx * 0.05 }}
                    className={`p-5 rounded-2xl bg-white border shadow-2xs flex flex-col gap-3 ${
                      ans.isCorrect ? "border-emerald-200" : "border-rose-200"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span
                          className={`size-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                            ans.isCorrect
                              ? "bg-emerald-600 text-white"
                              : "bg-rose-600 text-white"
                          }`}
                        >
                          {ans.order || idx + 1}
                        </span>
                        <h4 className="text-sm font-bold text-zinc-900">
                          {ans.questionText}
                        </h4>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                          ans.isCorrect
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {ans.isCorrect ? (
                          <>
                            <CheckCircle2 className="size-3" /> Correct
                          </>
                        ) : (
                          <>
                            <XCircle className="size-3" /> Incorrect
                          </>
                        )}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div
                        className={`p-3 rounded-xl border ${
                          ans.isCorrect
                            ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                            : "bg-rose-50 border-rose-200 text-rose-900"
                        }`}
                      >
                        <span className="text-[10px] font-bold uppercase block opacity-75">
                          Your Answer
                        </span>
                        <span className="font-bold">
                          {ans.submittedAnswer || "No answer submitted"}
                        </span>
                      </div>

                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                        <span className="text-[10px] font-bold uppercase block opacity-75">
                          Correct Answer
                        </span>
                        <span className="font-bold">{ans.correctAnswerText}</span>
                      </div>
                    </div>

                    {ans.explanation && (
                      <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-700">
                        <span className="font-bold text-zinc-900">Explanation: </span>
                        {ans.explanation}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
