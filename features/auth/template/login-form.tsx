"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { AnimatePresence, motion } from "motion/react"
import { AuthShowcasePanel } from "../components/AuthShowcasePanel"
import { SignInPanel } from "../components/SignInPanel"
import { RegisterFlowPanel } from "../components/RegisterFlowPanel"
import { getPublicAuthReferenceDataAction } from "../api/auth"
import {
  AuthMode,
  PublicAuthReferenceData,
  RegisterRoleOption,
} from "../types/auth.types"
import { cn } from "@/lib/utils"

export interface LoginFormProps {
  initialMode?: AuthMode
  initialReferenceData?: PublicAuthReferenceData
}

const EMPTY_REF_DATA: PublicAuthReferenceData = {
  genders: [],
  academicStages: [],
  educationSystems: [],
  subjects: [],
}

export default function LoginForm({
  initialMode = "login",
  initialReferenceData,
}: LoginFormProps = {}) {
  const [mode, setMode] = React.useState<AuthMode>(initialMode)
  const [selectedRole, setSelectedRole] =
    React.useState<RegisterRoleOption | null>(null)
  const [prefilledEmail, setPrefilledEmail] = React.useState<string>("")
  const [referenceData, setReferenceData] =
    React.useState<PublicAuthReferenceData>(
      initialReferenceData || EMPTY_REF_DATA
    )

  // Fallback client load of reference data if server didn't pass it
  React.useEffect(() => {
    const hasAny =
      referenceData.genders.length > 0 ||
      referenceData.academicStages.length > 0
    if (hasAny) return

    let active = true
    getPublicAuthReferenceDataAction()
      .then((data) => {
        if (active) setReferenceData(data)
      })
      .catch(() => {
        // ignore silent load errors
      })

    return () => {
      active = false
    }
  }, [referenceData.genders.length, referenceData.academicStages.length])

  const handleSwitchMode = React.useCallback(
    (nextMode: AuthMode, emailForLogin?: string) => {
      if (emailForLogin) {
        setPrefilledEmail(emailForLogin)
      }
      if (nextMode === "login") {
        setSelectedRole(null)
      }
      setMode(nextMode)

      if (typeof window !== "undefined") {
        const targetPath = nextMode === "register" ? "/register" : "/login"
        if (window.location.pathname !== targetPath) {
          window.history.replaceState(null, "", targetPath)
        }
      }
    },
    []
  )

  const isRegister = mode === "register"

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-[#FFF7E8] via-[#F8FAFC] to-[#EBF1F6] p-3 sm:p-5 lg:p-8 overflow-x-clip">
      {/* Subtle Ambient Background Texture */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(36,59,83,0.06)_1px,transparent_0)] [background-size:26px_26px]" />
      <div className="pointer-events-none fixed -top-24 -left-24 size-96 rounded-full bg-[#FFB543]/20 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-24 -right-24 size-96 rounded-full bg-[#243B53]/12 blur-3xl" />

      {/* Main Animated Split Auth Shell */}
      <div className="relative z-10 w-full max-w-[1160px] bg-white rounded-3xl lg:rounded-[2.25rem] shadow-[0_28px_70px_-20px_rgba(36,59,83,0.22)] border border-[#243B53]/10 overflow-hidden lg:min-h-[680px] flex flex-col lg:block">
        {/* Mobile & Tablet Compact Navy Header + Mode Switcher (< lg) */}
        <div className="lg:hidden relative overflow-hidden bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1B3147] text-white p-5 flex flex-col gap-4">
          <div className="pointer-events-none absolute -top-12 -right-12 size-40 rounded-full bg-[#FFB543]/25 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between gap-3">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="size-9 rounded-xl bg-white p-1.5 border border-[#FFB543]/60 flex items-center justify-center shrink-0">
                <Image
                  src="/INNOVATION LOGO.png"
                  alt="Innovation LMS"
                  width={28}
                  height={28}
                  priority
                  className="h-full w-auto object-contain"
                />
              </div>
              <div>
                <span className="font-extrabold text-sm text-white block leading-none">
                  Innovation LMS
                </span>
                <span className="text-[10px] font-semibold text-[#FFD27D]">
                  Smart Education Ecosystem
                </span>
              </div>
            </Link>

            <Link
              href="/"
              className="text-[11px] font-bold text-slate-200 px-2.5 py-1 rounded-lg bg-white/10 border border-white/15"
            >
              Home
            </Link>
          </div>

          <div className="relative z-10 grid grid-cols-2 p-1 rounded-xl bg-white/10 border border-white/15">
            <button
              type="button"
              onClick={() => handleSwitchMode("login")}
              className={cn(
                "py-2 rounded-lg text-xs font-bold transition-all cursor-pointer",
                !isRegister
                  ? "bg-gradient-to-r from-[#FFB543] to-[#F59E0B] text-white shadow-sm"
                  : "text-slate-200"
              )}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode("register")}
              className={cn(
                "py-2 rounded-lg text-xs font-bold transition-all cursor-pointer",
                isRegister
                  ? "bg-gradient-to-r from-[#FFB543] to-[#F59E0B] text-white shadow-sm"
                  : "text-slate-200"
              )}
            >
              Create Account
            </button>
          </div>
        </div>

        {/* DESKTOP ANIMATED SHOWCASE PANEL (Glides Left <-> Right, SSR-safe) */}
        <div
          className={cn(
            "hidden lg:block lg:absolute lg:inset-y-0 lg:left-0 lg:w-1/2 z-20 will-change-transform transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
            isRegister ? "lg:translate-x-full" : "lg:translate-x-0"
          )}
        >
          <AuthShowcasePanel
            mode={mode}
            selectedRole={selectedRole}
            onSwitchMode={(next) => handleSwitchMode(next)}
          />
        </div>

        {/* FORM PANEL (Glides Right <-> Left on Desktop to swap places with Showcase) */}
        <div
          className={cn(
            "w-full lg:w-1/2 lg:ml-auto lg:min-h-[680px] bg-white flex flex-col justify-center p-5 sm:p-8 lg:p-10 xl:p-12 will-change-transform transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
            isRegister ? "lg:-translate-x-full" : "lg:translate-x-0"
          )}
        >
          <AnimatePresence mode="wait">
            {!isRegister ? (
              <motion.div
                key="signin-view"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                <SignInPanel
                  prefilledEmail={prefilledEmail}
                  onSwitchToRegister={() => handleSwitchMode("register")}
                />
              </motion.div>
            ) : (
              <motion.div
                key="register-view"
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                <RegisterFlowPanel
                  selectedRole={selectedRole}
                  onSelectRole={setSelectedRole}
                  referenceData={referenceData}
                  onSwitchToLogin={(email) => handleSwitchMode("login", email)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
