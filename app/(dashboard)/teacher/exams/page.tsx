"use client"

import { PageHeader } from "@/components/layout/PageHeader"
import { TeacherExamsPage } from "@/features/teacher-portal/components/TeacherExamsPage"

export default function TeacherExamsRoute() {
  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Exams & Assessment Center"
        description="Author standardized midterm exams, formative quizzes, question pools, and inspect grading performance."
      />
      <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        <TeacherExamsPage />
      </main>
    </div>
  )
}
