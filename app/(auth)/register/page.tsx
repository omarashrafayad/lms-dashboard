import LoginForm from "@/features/auth/template/login-form"
import { getPublicAuthReferenceDataAction } from "@/features/auth/api/auth"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Create Account | Innovation LMS",
  description:
    "Register as a Student, Instructor, or Parent on Innovation LMS.",
}

export default async function RegisterPage() {
  const referenceData = await getPublicAuthReferenceDataAction()
  return (
    <LoginForm
      initialMode="register"
      initialReferenceData={referenceData}
    />
  )
}
