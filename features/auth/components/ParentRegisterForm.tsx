"use client"

import * as React from "react"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Link2,
  Loader2,
  Plus,
  SearchCheck,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { UniInput } from "@/components/shared/UniInput"
import { UniSelect } from "@/components/shared/UniSelect"
import {
  getPublicGradesByStageAction,
  registerParentWithExistingChildrenAction,
  registerParentWithNewChildrenAction,
  verifyParentChildAction,
} from "../api/auth"
import {
  PublicAuthReferenceData,
  PublicRefOption,
  VerifiedChildInfo,
} from "../types/auth.types"
import { cn } from "@/lib/utils"

type ParentChildFlow = "existing" | "new"

interface NewChildDraft {
  localId: string
  fullName: string
  dateOfBirth: string
  genderId: string
  educationSystemId: string
  academicStageId: string
  gradeId: string
  loginIdentifier: string
  password: string
}

function createEmptyChild(): NewChildDraft {
  return {
    localId: crypto.randomUUID(),
    fullName: "",
    dateOfBirth: "",
    genderId: "",
    educationSystemId: "",
    academicStageId: "",
    gradeId: "",
    loginIdentifier: "",
    password: "",
  }
}

export interface ParentRegisterFormProps {
  referenceData: PublicAuthReferenceData
  onBackToRoles: () => void
  onSuccess: (registeredEmail?: string) => void
}

export function ParentRegisterForm({
  referenceData,
  onBackToRoles,
  onSuccess,
}: ParentRegisterFormProps) {
  const [step, setStep] = React.useState<1 | 2>(1)
  const [childFlow, setChildFlow] = React.useState<ParentChildFlow>("existing")

  // Parent Account fields
  const [fullName, setFullName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [phoneNumber, setPhoneNumber] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")

  // Flow A: Existing Children verification
  const [studentCodeInput, setStudentCodeInput] = React.useState("")
  const [isVerifyingCode, setIsVerifyingCode] = React.useState(false)
  const [verifiedChildren, setVerifiedChildren] = React.useState<VerifiedChildInfo[]>([])

  // Flow B: New Children
  const [newChildren, setNewChildren] = React.useState<NewChildDraft[]>(() => [
    createEmptyChild(),
  ])
  const [gradesByStage, setGradesByStage] = React.useState<
    Record<string, PublicRefOption[]>
  >({})
  const [loadingStageIds, setLoadingStageIds] = React.useState<Record<string, boolean>>({})

  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const genderOptions = React.useMemo(
    () => referenceData.genders.map((g) => ({ label: g.name, value: g.id })),
    [referenceData.genders]
  )
  const systemOptions = React.useMemo(
    () =>
      referenceData.educationSystems.map((s) => ({ label: s.name, value: s.id })),
    [referenceData.educationSystems]
  )
  const stageOptions = React.useMemo(
    () =>
      referenceData.academicStages.map((st) => ({ label: st.name, value: st.id })),
    [referenceData.academicStages]
  )

  const loadGradesForStage = React.useCallback(
    async (stageId: string) => {
      if (!stageId || gradesByStage[stageId]) return
      setLoadingStageIds((prev) => ({ ...prev, [stageId]: true }))
      try {
        const list = await getPublicGradesByStageAction(stageId)
        setGradesByStage((prev) => ({ ...prev, [stageId]: list }))
      } finally {
        setLoadingStageIds((prev) => ({ ...prev, [stageId]: false }))
      }
    },
    [gradesByStage]
  )

  const handleNextFromParentStep = () => {
    if (fullName.trim().length < 2) {
      toast.error("Please enter your full name (at least 2 characters).")
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Please enter a valid email address.")
      return
    }
    if (phoneNumber.trim().length < 5) {
      toast.error("Please enter a valid phone number.")
      return
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.")
      return
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.")
      return
    }
    setStep(2)
  }

  const handleVerifyChild = async () => {
    const code = studentCodeInput.trim()
    if (!code) {
      toast.error("Please enter a student code to verify.")
      return
    }

    if (
      verifiedChildren.some(
        (c) =>
          (c.studentCode || "").toLowerCase() === code.toLowerCase() ||
          c.studentId.toLowerCase() === code.toLowerCase()
      )
    ) {
      toast.info("This student is already added to your linked children list.")
      return
    }

    setIsVerifyingCode(true)
    try {
      const res = await verifyParentChildAction(code)
      if (res.success && res.data) {
        const child: VerifiedChildInfo = {
          ...res.data,
          studentCode: res.data.studentCode || code,
        }
        setVerifiedChildren((prev) => [...prev, child])
        setStudentCodeInput("")
        toast.success(`Verified ${child.fullName || code}!`)
      } else {
        toast.error(res.error || "Could not verify student code.")
      }
    } finally {
      setIsVerifyingCode(false)
    }
  }

  const updateChildField = (
    localId: string,
    field: keyof NewChildDraft,
    value: string
  ) => {
    setNewChildren((prev) =>
      prev.map((c) => {
        if (c.localId !== localId) return c
        if (field === "academicStageId" && value !== c.academicStageId) {
          void loadGradesForStage(value)
          return { ...c, academicStageId: value, gradeId: "" }
        }
        return { ...c, [field]: value }
      })
    )
  }

  const handleSubmitExisting = async () => {
    if (verifiedChildren.length === 0) {
      toast.error("Please verify and add at least one child first.")
      return
    }

    setIsSubmitting(true)
    try {
      const res = await registerParentWithExistingChildrenAction({
        fullName: fullName.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
        password,
        confirmPassword,
        children: verifiedChildren.map((c) => ({
          studentIdentifier: c.studentCode || c.email || c.studentId,
        })),
      })

      if (res.success) {
        toast.success(
          res.message || "Parent account created successfully! Please sign in."
        )
        onSuccess(email.trim())
      } else {
        toast.error(res.error || "Parent registration failed.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmitNew = async () => {
    for (let i = 0; i < newChildren.length; i++) {
      const c = newChildren[i]
      const label = `Child #${i + 1}`
      if (c.fullName.trim().length < 2) {
        toast.error(`${label}: Full name is required.`)
        return
      }
      if (!c.dateOfBirth) {
        toast.error(`${label}: Date of birth is required.`)
        return
      }
      if (!c.genderId) {
        toast.error(`${label}: Gender is required.`)
        return
      }
      if (!c.educationSystemId || !c.academicStageId || !c.gradeId) {
        toast.error(`${label}: Education system, stage, and grade are required.`)
        return
      }
      if (!c.loginIdentifier.trim()) {
        toast.error(`${label}: Email or username is required.`)
        return
      }
      if (c.password.length < 6) {
        toast.error(`${label}: Password must be at least 6 characters.`)
        return
      }
    }

    setIsSubmitting(true)
    try {
      const res = await registerParentWithNewChildrenAction({
        fullName: fullName.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
        password,
        confirmPassword,
        children: newChildren.map((c) => {
          const parsedDob = new Date(c.dateOfBirth)
          return {
            fullName: c.fullName.trim(),
            dateOfBirth: Number.isNaN(parsedDob.getTime())
              ? c.dateOfBirth
              : parsedDob.toISOString(),
            academicStageId: c.academicStageId,
            gradeId: c.gradeId,
            educationSystemId: c.educationSystemId,
            loginIdentifier: c.loginIdentifier.trim(),
            password: c.password,
            genderId: c.genderId,
          }
        }),
      })

      if (res.success) {
        toast.success(
          res.message ||
            "Parent and child accounts created successfully! Please sign in."
        )
        onSuccess(email.trim())
      } else {
        toast.error(res.error || "Parent registration failed.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputCls =
    "h-9.5 text-xs rounded-xl border-zinc-200/90 bg-white focus-visible:border-[#F59E0B] focus-visible:ring-[#FFB543]/25"
  const labelCls = "text-xs font-semibold text-[#243B53]"

  return (
    <div className="flex flex-col gap-3.5">
      {/* Top Nav */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={step === 1 ? onBackToRoles : () => setStep(1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#243B53]/75 hover:text-[#243B53] transition-colors cursor-pointer"
        >
          <ArrowLeft className="size-3.5" />
          <span>{step === 1 ? "Change Role" : "Back to Parent Info"}</span>
        </button>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-50 border border-teal-200 text-[11px] font-bold text-[#0F766E]">
          <Users className="size-3.5 text-[#0D9488]" />
          Parent • Step {step}/2
        </span>
      </div>

      {/* Step Indicator */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { num: 1, label: "Parent Account" },
          {
            num: 2,
            label:
              childFlow === "existing" ? "Verify Existing Child" : "Register New Child",
          },
        ].map((item) => {
          const active = step === item.num
          const done = step > item.num
          return (
            <div
              key={item.num}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-all",
                active
                  ? "bg-[#243B53] text-white border-[#243B53]"
                  : done
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-zinc-50 text-zinc-400 border-zinc-200/70"
              )}
            >
              <span
                className={cn(
                  "size-5 rounded-full text-[10px] font-extrabold flex items-center justify-center shrink-0",
                  active
                    ? "bg-[#FFB543] text-[#1E3348]"
                    : done
                      ? "bg-emerald-500 text-white"
                      : "bg-zinc-200 text-zinc-500"
                )}
              >
                {done ? <Check className="size-3 stroke-[3]" /> : item.num}
              </span>
              <span className="truncate">{item.label}</span>
            </div>
          )
        })}
      </div>

      {/* STEP 1: Parent Details + Choose Existing vs New Children */}
      {step === 1 && (
        <div className="flex flex-col gap-3">
          {/* Registration Mode Switcher */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setChildFlow("existing")}
              className={cn(
                "p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2",
                childFlow === "existing"
                  ? "bg-[#FFF9EE] border-[#F59E0B] ring-1 ring-[#FFB543]/40"
                  : "bg-white border-zinc-200 hover:border-zinc-300"
              )}
            >
              <span
                className={cn(
                  "size-7 rounded-lg flex items-center justify-center shrink-0",
                  childFlow === "existing"
                    ? "bg-[#F59E0B] text-white"
                    : "bg-zinc-100 text-zinc-500"
                )}
              >
                <Link2 className="size-3.5" />
              </span>
              <div className="min-w-0">
                <span className="text-xs font-bold text-[#243B53] block truncate">
                  Existing Child
                </span>
                <span className="text-[10px] text-zinc-500 block leading-tight">
                  Verify by student code
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setChildFlow("new")}
              className={cn(
                "p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2",
                childFlow === "new"
                  ? "bg-[#FFF9EE] border-[#F59E0B] ring-1 ring-[#FFB543]/40"
                  : "bg-white border-zinc-200 hover:border-zinc-300"
              )}
            >
              <span
                className={cn(
                  "size-7 rounded-lg flex items-center justify-center shrink-0",
                  childFlow === "new"
                    ? "bg-[#243B53] text-[#FFB543]"
                    : "bg-zinc-100 text-zinc-500"
                )}
              >
                <UserPlus className="size-3.5" />
              </span>
              <div className="min-w-0">
                <span className="text-xs font-bold text-[#243B53] block truncate">
                  New Child
                </span>
                <span className="text-[10px] text-zinc-500 block leading-tight">
                  Create child account(s)
                </span>
              </div>
            </button>
          </div>

          <UniInput
            label="Parent Full Name"
            placeholder="e.g. Khaled Yehya"
            required
            value={fullName}
            onValueChange={setFullName}
            inputClassName={inputCls}
            labelClassName={labelCls}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <UniInput
              label="Email Address"
              type="email"
              placeholder="parent@example.com"
              required
              value={email}
              onValueChange={setEmail}
              inputClassName={inputCls}
              labelClassName={labelCls}
            />
            <UniInput
              label="Phone Number"
              placeholder="+20 100 000 0000"
              required
              value={phoneNumber}
              onValueChange={setPhoneNumber}
              inputClassName={inputCls}
              labelClassName={labelCls}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <UniInput
              label="Password"
              type="password"
              placeholder="Min 6 characters"
              required
              value={password}
              onValueChange={setPassword}
              inputClassName={inputCls}
              labelClassName={labelCls}
            />
            <UniInput
              label="Confirm Password"
              type="password"
              placeholder="Re-enter password"
              required
              value={confirmPassword}
              onValueChange={setConfirmPassword}
              inputClassName={inputCls}
              labelClassName={labelCls}
            />
          </div>

          <Button
            type="button"
            onClick={handleNextFromParentStep}
            className="w-full h-10.5 mt-1 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-bold text-xs shadow-md shadow-[#F59E0B]/25 cursor-pointer"
          >
            <span>
              {childFlow === "existing"
                ? "Continue to Verify Child Code"
                : "Continue to Add Child Details"}
            </span>
            <ArrowRight className="size-4 ml-1.5" />
          </Button>
        </div>
      )}

      {/* STEP 2A: Verify & Link Existing Children */}
      {step === 2 && childFlow === "existing" && (
        <div className="flex flex-col gap-3.5">
          <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#243B53]/12 flex flex-col gap-2.5">
            <span className="text-xs font-bold text-[#243B53]">
              Verify Student Code
            </span>
            <p className="text-[11px] text-zinc-500">
              Enter your child&apos;s student code (e.g. <code className="font-mono text-[#243B53]">STU-2026-41A0B3</code>) to verify and link them to your account.
            </p>
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <UniInput
                  placeholder="Enter student code..."
                  value={studentCodeInput}
                  onValueChange={setStudentCodeInput}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      void handleVerifyChild()
                    }
                  }}
                  inputClassName={inputCls}
                />
              </div>
              <Button
                type="button"
                onClick={handleVerifyChild}
                disabled={isVerifyingCode}
                className="h-9.5 px-4 rounded-xl bg-[#243B53] hover:bg-[#1D3145] text-white font-bold text-xs cursor-pointer shrink-0"
              >
                {isVerifyingCode ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <>
                    <SearchCheck className="size-3.5 mr-1.5 text-[#FFB543]" />
                    Verify
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Verified Children List */}
          <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
            {verifiedChildren.length === 0 ? (
              <div className="p-5 rounded-2xl border border-dashed border-zinc-200 text-center text-xs text-zinc-400">
                No children verified yet. Verify at least one student code above.
              </div>
            ) : (
              verifiedChildren.map((child) => (
                <div
                  key={child.studentId}
                  className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200/80 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="size-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <CheckCircle2 className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-[#243B53] block truncate">
                        {child.fullName || "Verified Student"}
                      </span>
                      <span className="text-[11px] text-zinc-500 block truncate">
                        {[
                          child.studentCode,
                          child.grade,
                          child.academicStage,
                          child.educationSystem,
                        ]
                          .filter(Boolean)
                          .join(" • ")}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setVerifiedChildren((prev) =>
                        prev.filter((c) => c.studentId !== child.studentId)
                      )
                    }
                    className="size-7 rounded-lg hover:bg-rose-100 text-rose-500 flex items-center justify-center cursor-pointer shrink-0"
                    title="Remove child"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          <Button
            type="button"
            disabled={isSubmitting || verifiedChildren.length === 0}
            onClick={handleSubmitExisting}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-bold text-xs shadow-md shadow-[#F59E0B]/25 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 mr-2 animate-spin" />
                Registering Parent Account...
              </>
            ) : (
              `Create Parent Account (${verifiedChildren.length} ${
                verifiedChildren.length === 1 ? "Child" : "Children"
              })`
            )}
          </Button>
        </div>
      )}

      {/* STEP 2B: Register with New Children */}
      {step === 2 && childFlow === "new" && (
        <div className="flex flex-col gap-3">
          <div className="max-h-[340px] overflow-y-auto flex flex-col gap-3 pr-1">
            {newChildren.map((child, idx) => {
              const stageGrades = gradesByStage[child.academicStageId] || []
              const isStageLoading = Boolean(loadingStageIds[child.academicStageId])
              const gradeOpts = stageGrades.map((g) => ({
                label: g.name,
                value: g.id,
              }))

              return (
                <div
                  key={child.localId}
                  className="p-3.5 rounded-2xl bg-[#FAFBFD] border border-zinc-200/80 flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-zinc-200/60">
                    <span className="text-xs font-extrabold text-[#243B53]">
                      Child #{idx + 1} Information
                    </span>
                    {newChildren.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setNewChildren((prev) =>
                            prev.filter((c) => c.localId !== child.localId)
                          )
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-500 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="size-3" />
                        Remove
                      </button>
                    )}
                  </div>

                  <UniInput
                    label="Child Full Name"
                    placeholder="e.g. Salma Khaled"
                    required
                    value={child.fullName}
                    onValueChange={(v) =>
                      updateChildField(child.localId, "fullName", v)
                    }
                    inputClassName={inputCls}
                    labelClassName={labelCls}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <UniInput
                      label="Date of Birth"
                      type="date"
                      required
                      value={child.dateOfBirth}
                      onValueChange={(v) =>
                        updateChildField(child.localId, "dateOfBirth", v)
                      }
                      inputClassName={inputCls}
                      labelClassName={labelCls}
                    />
                    <UniSelect
                      label="Gender"
                      placeholder="Select gender"
                      required
                      value={child.genderId}
                      onValueChange={(v) =>
                        updateChildField(child.localId, "genderId", v)
                      }
                      options={genderOptions}
                      labelClassName={labelCls}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <UniSelect
                      label="Education System"
                      placeholder="Select system"
                      required
                      value={child.educationSystemId}
                      onValueChange={(v) =>
                        updateChildField(child.localId, "educationSystemId", v)
                      }
                      options={systemOptions}
                      labelClassName={labelCls}
                    />
                    <UniSelect
                      label="Academic Stage"
                      placeholder="Select stage"
                      required
                      value={child.academicStageId}
                      onValueChange={(v) =>
                        updateChildField(child.localId, "academicStageId", v)
                      }
                      options={stageOptions}
                      labelClassName={labelCls}
                    />
                  </div>

                  <UniSelect
                    label="Grade"
                    placeholder={
                      !child.academicStageId
                        ? "Select academic stage first"
                        : isStageLoading
                          ? "Loading grades..."
                          : "Select grade"
                    }
                    required
                    disabled={!child.academicStageId || isStageLoading}
                    isLoading={isStageLoading}
                    value={child.gradeId}
                    onValueChange={(v) =>
                      updateChildField(child.localId, "gradeId", v)
                    }
                    options={gradeOpts}
                    labelClassName={labelCls}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <UniInput
                      label="Child Login Email / Username"
                      placeholder="child@example.com"
                      required
                      value={child.loginIdentifier}
                      onValueChange={(v) =>
                        updateChildField(child.localId, "loginIdentifier", v)
                      }
                      inputClassName={inputCls}
                      labelClassName={labelCls}
                    />
                    <UniInput
                      label="Child Password"
                      type="password"
                      placeholder="Min 6 chars"
                      required
                      value={child.password}
                      onValueChange={(v) =>
                        updateChildField(child.localId, "password", v)
                      }
                      inputClassName={inputCls}
                      labelClassName={labelCls}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              setNewChildren((prev) => [...prev, createEmptyChild()])
            }
            className="w-full h-9.5 rounded-xl border border-dashed border-[#243B53]/30 hover:border-[#F59E0B] bg-white hover:bg-[#FFF9EE] text-xs font-bold text-[#243B53] hover:text-[#D97706] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="size-3.5" />
            <span>Add Another Child</span>
          </button>

          <Button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmitNew}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-bold text-xs shadow-md shadow-[#F59E0B]/25 cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 mr-2 animate-spin" />
                Creating Parent &amp; Child Accounts...
              </>
            ) : (
              `Create Parent Account (${newChildren.length} New ${
                newChildren.length === 1 ? "Child" : "Children"
              })`
            )}
          </Button>
        </div>
      )}
    </div>
  )
}
