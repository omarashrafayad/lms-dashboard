import PrivacyPolicyDetailPage from "@/features/admin/privacy-policies/template/PrivacyPolicyDetailPage"

export const metadata = {
  title: "Privacy Policy Details | LMS Admin",
  description: "View, edit, publish, or delete a privacy policy document.",
}

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function PrivacyPolicyDetailRoute({ params }: PageProps) {
  const { id } = await params
  return <PrivacyPolicyDetailPage privacyPolicyId={id} />
}
