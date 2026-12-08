import {
  StudentLessonQuiz,
  StudentLessonQuizGroup,
} from "../types/studentApi.types"

export interface QuizActionState {
  showActionButton: boolean
  actionLabel: "Start Quiz" | "Take / Continue Quiz"
  showResultButton: boolean
}

export function getLessonQuizActionState(
  quiz: StudentLessonQuiz | null | undefined,
  quizGroups: StudentLessonQuizGroup[] = []
): QuizActionState {
  const sortedGroups = [...(quizGroups || [])].sort(
    (a, b) => (a.position ?? a.order ?? 0) - (b.position ?? b.order ?? 0)
  )
  const lastGroup =
    sortedGroups.length > 0 ? sortedGroups[sortedGroups.length - 1] : null

  const isLastGroup = lastGroup
    ? quiz?.groupId === lastGroup.id ||
      ((quiz?.totalPositions ?? 0) > 0 &&
        (quiz?.position ?? 0) >= (quiz?.totalPositions ?? 0))
    : true

  const hasPassedQuizOrLastGroup =
    (isLastGroup && Boolean(quiz?.hasPassed || lastGroup?.hasPassed)) ||
    Boolean(quiz?.isComplete && quiz?.hasPassed)

  const totalAttempts =
    (quiz?.attempts ?? 0) > 0 || sortedGroups.some((g) => (g.attempts ?? 0) > 0)

  const showActionButton = !hasPassedQuizOrLastGroup
  const actionLabel = totalAttempts ? "Take / Continue Quiz" : "Start Quiz"
  const showResultButton = totalAttempts || Boolean(quiz?.hasPassed)

  return {
    showActionButton,
    actionLabel,
    showResultButton,
  }
}
