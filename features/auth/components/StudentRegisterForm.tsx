"use client"

import * as React from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  GraduationCap,
  Loader2,
} from "lucide-react"
import { toast } from "sonner"
import { Form } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { UniInput } from "@/components/shared/UniInput"
import { UniSelect } from "@/components/shared/UniSelect"
import {
  createStudentSchema,
  CreateStudentFormData,
} from "@/features/admin/student/schema/student.schema"
import {
  getPublicGradesByStageAction,
  registerStudentAction,
} from "../api/auth"
import {
  PublicAuthReferenceData,
  PublicRefOption,
} from "../types/auth.types"
import { cn } from "@/lib/utils"

export interface StudentRegisterFormProps {
  referenceData: PublicAuthReferenceData
  onBackToRoles: () => void
  onSuccess: (registeredEmail?: string) => void
}

export function StudentRegisterForm({
  referenceData,
  onBackToRoles,
  onSuccess,
}: StudentRegisterFormProps) {
  const [step, setStep] = React.useState<1 | 2>(1)
  const [grades, setGrades] = React.useState<PublicRefOption[]>([])
  const [isLoadingGrades, setIsLoadingGrades] = React.useState(false)

  const form = useForm<CreateStudentFormData>({
    resolver: zodResolver(createStudentSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: "",
      dateOfBirth: "",
      genderId: "",
      phoneNumber: "",
      email: "",
      password: "",
      educationSystemId: "",
      academicStageId: "",
      gradeId: "",
    },
  })

  const {
    control,
    handleSubmit,
    trigger,
    setValue,
    formState: { isSubmitting },
  } = form

  const selectedStageId = useWatch({ control, name: "academicStageId" })

  React.useEffect(() => {
    let active = true
    if (!selectedStageId) {
      setGrades([])
      return
    }
    setIsLoadingGrades(true)
    getPublicGradesByStageAction(selectedStageId)
      .then((list) => {
        if (active) setGrades(list)
      })
      .finally(() => {
        if (active) setIsLoadingGrades(false)
      })

    return () => {
      active = false
    }
  }, [selectedStageId])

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
  const gradeOptions = React.useMemo(
    () => grades.map((g) => ({ label: g.name, value: g.id })),
    [grades]
  )

  const handleNext = async () => {
    const ok = await trigger([
      "fullName",
      "dateOfBirth",
      "genderId",
      "phoneNumber",
      "email",
      "password",
    ])
    if (ok) setStep(2)
  }

  const onSubmit = async (data: CreateStudentFormData) => {
    let formattedDob = data.dateOfBirth
    if (formattedDob && !formattedDob.includes("T")) {
      const parsed = new Date(formattedDob)
      if (!Number.isNaN(parsed.getTime())) {
        formattedDob = parsed.toISOString()
      }
    }

    const res = await registerStudentAction({
      email: data.email.trim(),
      password: data.password,
      fullName: data.fullName.trim(),
      phoneNumber: data.phoneNumber.trim(),
      academicStageId: data.academicStageId,
      gradeId: data.gradeId,
      dateOfBirth: formattedDob,
      educationSystemId: data.educationSystemId,
      genderId: data.genderId,
    })

    if (res.success) {
      toast.success(res.message || "Student account created! Please sign in.")
      onSuccess(data.email.trim())
    } else {
      toast.error(res.error || "Failed to register student account.")
    }
  }

  const inputCls =
    "h-10 text-xs rounded-xl border-zinc-200/90 bg-white focus-visible:border-[#F59E0B] focus-visible:ring-[#FFB543]/25"
  const labelCls = "text-xs font-semibold text-[#243B53]"

  return (
    <div className="flex flex-col gap-4">
      {/* Header & Step Progress */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={step === 1 ? onBackToRoles : () => setStep(1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#243B53]/75 hover:text-[#243B53] transition-colors cursor-pointer"
        >
          <ArrowLeft className="size-3.5" />
          <span>{step === 1 ? "Change Role" : "Back to Personal Info"}</span>
        </button>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-[#FFB543]/40 text-[11px] font-bold text-[#B45309]">
          <GraduationCap className="size-3.5 text-[#F59E0B]" />
          Student • Step {step}/2
        </span>
      </div>

      {/* Compact Stepper Bar */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { num: 1, label: "Account & Personal" },
          { num: 2, label: "Academic Profile" },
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

      <Form {...form}>
        <form
          onSubmit={(e) => {
            if (step !== 2) {
              e.preventDefault()
              return
            }
            handleSubmit(onSubmit)(e)
          }}
          className="flex flex-col gap-3.5"
        >
          {step === 1 && (
            <>
              <UniInput
                control={control}
                name="fullName"
                label="Full Name"
                placeholder="e.g. Ahmed Khaled"
                required
                inputClassName={inputCls}
                labelClassName={labelCls}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <UniInput
                  control={control}
                  name="dateOfBirth"
                  label="Date of Birth"
                  type="date"
                  required
                  inputClassName={inputCls}
                  labelClassName={labelCls}
                />

                <UniSelect
                  control={control}
                  name="genderId"
                  label="Gender"
                  placeholder="Select gender"
                  required
                  options={genderOptions}
                  labelClassName={labelCls}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <UniInput
                  control={control}
                  name="phoneNumber"
                  label="Phone Number"
                  placeholder="+20 100 000 0000"
                  required
                  inputClassName={inputCls}
                  labelClassName={labelCls}
                />

                <UniInput
                  control={control}
                  name="email"
                  label="Email Address"
                  type="email"
                  placeholder="student@example.com"
                  required
                  inputClassName={inputCls}
                  labelClassName={labelCls}
                />
              </div>

              <UniInput
                control={control}
                name="password"
                label="Password"
                type="password"
                placeholder="Create a strong password (min 6 chars)"
                required
                inputClassName={inputCls}
                labelClassName={labelCls}
              />

              <Button
                type="button"
                onClick={handleNext}
                className="w-full h-11 mt-1 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-bold text-xs shadow-md shadow-[#F59E0B]/25 cursor-pointer"
              >
                <span>Continue to Academic Info</span>
                <ArrowRight className="size-4 ml-1.5" />
              </Button>
            </>
          )}

          {step === 2 && (
            <>
              <UniSelect
                control={control}
                name="educationSystemId"
                label="Education System"
                placeholder="Select education system"
                required
                options={systemOptions}
                labelClassName={labelCls}
              />

              <UniSelect
                control={control}
                name="academicStageId"
                label="Academic Stage"
                placeholder="Select academic stage"
                required
                options={stageOptions}
                onChangeCallback={(newStageId) => {
                  if (newStageId !== selectedStageId) {
                    setValue("gradeId", "", { shouldValidate: true })
                  }
                }}
                labelClassName={labelCls}
              />

              <UniSelect
                control={control}
                name="gradeId"
                label="Grade"
                placeholder={
                  !selectedStageId
                    ? "Select academic stage first"
                    : isLoadingGrades
                      ? "Loading grades..."
                      : "Select grade"
                }
                required
                disabled={!selectedStageId || isLoadingGrades}
                isLoading={isLoadingGrades}
                options={gradeOptions}
                labelClassName={labelCls}
              />

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 mt-2 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-bold text-xs shadow-md shadow-[#F59E0B]/25 cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 mr-2 animate-spin" />
                    Creating Student Account...
                  </>
                ) : (
                  "Create Student Account"
                )}
              </Button>
            </>
          )}
        </form>
      </Form>
    </div>
  )
}
