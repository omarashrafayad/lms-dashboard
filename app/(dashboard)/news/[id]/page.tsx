import NewsDetailPage from "@/features/admin/news/template/newsDetailPage"

export const metadata = {
  title: "News Article Details | LMS Admin",
  description: "View, edit, publish, or delete a news article.",
}

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function NewsDetailRoute({ params }: PageProps) {
  const { id } = await params
  return <NewsDetailPage newsId={id} />
}
