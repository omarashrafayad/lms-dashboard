import LoginForm from "@/features/auth/template/login-form"
import { getPublicAuthReferenceDataAction } from "@/features/auth/api/auth"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Sign In | Innovation LMS",
  description: "Sign in or create your Innovation LMS account.",
}

export default async function LoginPage() {
  const referenceData = await getPublicAuthReferenceDataAction()
  return (
    <LoginForm
      initialMode="login"
      initialReferenceData={referenceData}
    />
  )
}
