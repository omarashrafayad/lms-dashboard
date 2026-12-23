"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import {
  ExamDetailHeader,
  DetailTabType,
} from "../components/detail/ExamDetailHeader"
import { ExamOverviewTab } from "../components/detail/ExamOverviewTab"
import { ExamStudentsTab } from "../components/detail/ExamStudentsTab"
import { ExamAnalyticsTab } from "../components/detail/ExamAnalyticsTab"
import { ExamActivityHistoryTab } from "../components/detail/ExamActivityHistoryTab"
import { useExam, useUpdateExam, useDuplicateExam } from "../hooks/useExams"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import GlobalError from "@/components/shared/globalerror"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"

interface ExamDetailPageProps {
  id: string
}

export default function ExamDetailPage({ id }: ExamDetailPageProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialTab = (searchParams.get("tab") as DetailTabType) || "overview"

  const { data: exam, isLoading, isError } = useExam(id)
  const updateExamMutation = useUpdateExam(id)
  const duplicateExamMutation = useDuplicateExam()

  const [activeTab, setActiveTab] = React.useState<DetailTabType>(initialTab)

  const handleDuplicate = async () => {
    if (!exam) return
    try {
      const copy = await duplicateExamMutation.mutateAsync(exam.id)
      toast.success(`Exam duplicated: "${copy?.title || exam.title}"`)
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleArchive = async () => {
    if (!exam) return
    try {
      await updateExamMutation.mutateAsync({
        examId: exam.id,
        data: { status: "Archived" },
      })
      toast.success(`Exam "${exam.title}" archived`)
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  if (isLoading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <LoadingSpinner title="Loading exam details..." />
      </div>
    )
  }

  if (isError || !exam) {
    return (
      <div className="flex-1 p-8">
        <GlobalError />
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-full">
      <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-8 max-w-[1400px] w-full mx-auto pb-24">
        {/* Detail Header */}
        <ExamDetailHeader
          exam={exam}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onPreview={() => router.push(`/academic/exams/${exam.id}/preview`)}
          onDuplicate={handleDuplicate}
          onArchive={handleArchive}
          onEdit={() => router.push(`/academic/exams/${exam.id}/edit`)}
        />

        {activeTab === "overview" && <ExamOverviewTab exam={exam} />}

        {activeTab === "students" && <ExamStudentsTab exam={exam} />}

        {activeTab === "analytics" && <ExamAnalyticsTab exam={exam} />}

        {activeTab === "history" && <ExamActivityHistoryTab exam={exam} />}
      </main>
    </div>
  )
}
