"use client"

import { ExamWizardForm } from "../components/form/ExamWizardForm"

interface ExamEditPageProps {
  id: string
}

export default function ExamEditPage({ id }: ExamEditPageProps) {
  return <ExamWizardForm mode="edit" examId={id} />
}
