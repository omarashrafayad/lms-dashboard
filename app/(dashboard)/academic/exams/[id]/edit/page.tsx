import { Metadata } from "next"
import ExamEditPage from "@/features/dashboard/exam/template/examEditPage"

export const metadata: Metadata = {
  title: "Edit Exam | Scholar LMS Admin",
  description: "Update exam details, academic mapping, questions, and availability.",
}

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function Page({ params }: PageProps) {
  const { id } = await params
  return <ExamEditPage id={id} />
}
