"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import {
  ArrowRight,
  GraduationCap,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react"
import {
  PublicAuthReferenceData,
  RegisterRoleOption,
} from "../types/auth.types"
import { StudentRegisterForm } from "./StudentRegisterForm"
import { TeacherRegisterForm } from "./TeacherRegisterForm"
import { ParentRegisterForm } from "./ParentRegisterForm"
import { cn } from "@/lib/utils"

const ROLE_CARDS: {
  id: RegisterRoleOption
  title: string
  subtitle: string
  badge: string
  icon: React.ComponentType<{ className?: string }>
  iconBg: string
  borderHover: string
}[] = [
  {
    id: "student",
    title: "Student",
    subtitle:
      "Access grade curricula, HD video lessons, PDF study packs, online exams & live classes.",
    badge: "Learner Portal",
    icon: GraduationCap,
    iconBg: "bg-amber-50 text-[#D97706] border-amber-200/80",
    borderHover: "hover:border-[#F59E0B] hover:bg-[#FFF9EE]/60",
  },
  {
    id: "teacher",
    title: "Teacher / Instructor",
    subtitle:
      "Teach HD LiveKit classes, set your weekly availability slots, and mentor students.",
    badge: "Faculty Portal",
    icon: UserCheck,
    iconBg: "bg-[#243B53]/10 text-[#243B53] border-[#243B53]/20",
    borderHover: "hover:border-[#243B53] hover:bg-[#F0F4F8]/70",
  },
  {
    id: "parent",
    title: "Parent / Guardian",
    subtitle:
      "Link existing children by student code or register new child accounts & track progress.",
    badge: "Family Portal",
    icon: Users,
    iconBg: "bg-teal-50 text-[#0D9488] border-teal-200/80",
    borderHover: "hover:border-[#0D9488] hover:bg-teal-50/40",
  },
]

export interface RegisterFlowPanelProps {
  selectedRole: RegisterRoleOption | null
  onSelectRole: (role: RegisterRoleOption | null) => void
  referenceData: PublicAuthReferenceData
  onSwitchToLogin: (prefilledEmail?: string) => void
}

export function RegisterFlowPanel({
  selectedRole,
  onSelectRole,
  referenceData,
  onSwitchToLogin,
}: RegisterFlowPanelProps) {
  return (
    <div className="w-full max-w-[490px] mx-auto flex flex-col gap-4">
      <AnimatePresence mode="wait">
        {!selectedRole ? (
          <motion.div
            key="role-picker"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col gap-5"
          >
            <div className="flex flex-col gap-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#243B53] text-white text-[11px] font-bold self-start">
                <Sparkles className="size-3.5 text-[#FFB543]" />
                Create Account
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#243B53] tracking-tight mt-1">
                Who are you registering as?
              </h1>
              <p className="text-xs sm:text-sm text-zinc-500">
                Select your role below to begin your tailored registration flow.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {ROLE_CARDS.map((card) => {
                const Icon = card.icon
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => onSelectRole(card.id)}
                    className={cn(
                      "w-full p-4 rounded-2xl bg-white border border-zinc-200/90 shadow-2xs text-left transition-all duration-200 flex items-center gap-4 group cursor-pointer active:scale-[0.99]",
                      card.borderHover
                    )}
                  >
                    <div
                      className={cn(
                        "size-12 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105",
                        card.iconBg
                      )}
                    >
                      <Icon className="size-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-[#243B53] group-hover:text-[#D97706] transition-colors">
                          {card.title}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-[10px] font-bold text-zinc-500">
                          {card.badge}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500 mt-0.5 leading-snug line-clamp-2">
                        {card.subtitle}
                      </p>
                    </div>
                    <ArrowRight className="size-4 text-zinc-300 group-hover:text-[#F59E0B] group-hover:translate-x-1 transition-all shrink-0" />
                  </button>
                )
              })}
            </div>

            <div className="pt-3 border-t border-zinc-100 text-center text-xs text-zinc-500">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => onSwitchToLogin()}
                className="font-extrabold text-[#243B53] hover:text-[#D97706] underline underline-offset-4 transition-colors cursor-pointer"
              >
                Sign In
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={`role-form-${selectedRole}`}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.25 }}
          >
            {selectedRole === "student" && (
              <StudentRegisterForm
                referenceData={referenceData}
                onBackToRoles={() => onSelectRole(null)}
                onSuccess={(email) => {
                  onSelectRole(null)
                  onSwitchToLogin(email)
                }}
              />
            )}

            {selectedRole === "teacher" && (
              <TeacherRegisterForm
                referenceData={referenceData}
                onBackToRoles={() => onSelectRole(null)}
                onSuccess={(email) => {
                  onSelectRole(null)
                  onSwitchToLogin(email)
                }}
              />
            )}

            {selectedRole === "parent" && (
              <ParentRegisterForm
                referenceData={referenceData}
                onBackToRoles={() => onSelectRole(null)}
                onSuccess={(email) => {
                  onSelectRole(null)
                  onSwitchToLogin(email)
                }}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
