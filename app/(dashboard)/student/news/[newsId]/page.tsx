import { StudentNewsDetailView } from "@/features/student-portal/components/StudentNewsDetailView"

interface PageProps {
  params: Promise<{ newsId: string }>
}

export default async function StudentNewsDetailPage({ params }: PageProps) {
  const { newsId } = await params
  return <StudentNewsDetailView newsId={newsId} />
}
