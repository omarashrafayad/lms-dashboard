"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRight, Loader2, LockKeyhole, Mail } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { UniInput } from "@/components/shared/UniInput"
import { loginFormData, loginSchema } from "../schemas/auth.schema"
import { loginAction } from "../api/auth"
import { useAuthStore } from "@/stores/useAuthStore"

export interface SignInPanelProps {
  prefilledEmail?: string
  onSwitchToRegister: () => void
}

export function SignInPanel({
  prefilledEmail,
  onSwitchToRegister,
}: SignInPanelProps) {
  const router = useRouter()
  const [rememberMe, setRememberMe] = React.useState(true)

  const form = useForm<loginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: {
      email: prefilledEmail || "",
      password: "",
    },
  })

  const {
    handleSubmit,
    control,
    setValue,
    formState: { isSubmitting },
  } = form

  React.useEffect(() => {
    if (prefilledEmail) {
      setValue("email", prefilledEmail)
    }
  }, [prefilledEmail, setValue])

  const onSubmit = async (data: loginFormData) => {
    try {
      const res = await loginAction(data)
      if (res?.success) {
        if (res?.data?.user) {
          useAuthStore.getState().setAuth(res.data.user)
          if (res.data.accessToken) {
            useAuthStore.getState().setToken(res.data.accessToken)
          }
        }
        toast.success("Welcome back! Redirecting to your portal...")
        router.push("/overview")
      } else {
        toast.error(res?.error || "Login failed. Please check your credentials.")
      }
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : "An unexpected error occurred. Please try again."
      )
    }
  }

  return (
    <div className="w-full max-w-[420px] mx-auto flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF4DE] border border-[#FFB543]/45 text-[#B45309] text-[11px] font-bold self-start">
          <LockKeyhole className="size-3.5 text-[#F59E0B]" />
          Secure Portal Access
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#243B53] tracking-tight mt-1">
          Sign In
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500">
          Enter your credentials to access your Student, Instructor, Parent, or
          Admin dashboard.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4.5">
          <UniInput
            control={control}
            name="email"
            label="Email Address"
            placeholder="name@innovation-lms.edu"
            type="email"
            required
            leftIcon={<Mail className="size-4 text-zinc-400" />}
            inputClassName="h-11 text-xs sm:text-sm rounded-xl border-zinc-200/90 bg-white focus-visible:border-[#F59E0B] focus-visible:ring-[#FFB543]/25"
            labelClassName="text-xs font-semibold text-[#243B53]"
          />

          <UniInput
            control={control}
            name="password"
            label="Password"
            placeholder="Enter your password"
            type="password"
            required
            leftIcon={<LockKeyhole className="size-4 text-zinc-400" />}
            inputClassName="h-11 text-xs sm:text-sm rounded-xl border-zinc-200/90 bg-white focus-visible:border-[#F59E0B] focus-visible:ring-[#FFB543]/25"
            labelClassName="text-xs font-semibold text-[#243B53]"
          />

          <div className="flex items-center justify-between gap-2 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none text-zinc-600">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="size-4 rounded border-zinc-300 accent-[#F59E0B] cursor-pointer"
              />
              <span>Remember me</span>
            </label>

            <Link
              href="/auth/forgot-password"
              className="font-semibold text-[#D97706] hover:text-[#243B53] transition-colors"
            >
              Forgot Password?
            </Link>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11.5 mt-1 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-bold text-sm shadow-lg shadow-[#F59E0B]/25 transition-all cursor-pointer active:scale-[0.99] disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <span>Sign In to Portal</span>
                <ArrowRight className="ml-2 size-4" />
              </>
            )}
          </Button>
        </form>
      </Form>

      {/* Bottom Register Prompt */}
      <div className="pt-4 border-t border-zinc-100 text-center text-xs text-zinc-500">
        Don&apos;t have an account yet?{" "}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="font-extrabold text-[#243B53] hover:text-[#D97706] underline underline-offset-4 transition-colors cursor-pointer"
        >
          Create Account
        </button>
      </div>
    </div>
  )
}
