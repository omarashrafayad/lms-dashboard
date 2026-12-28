"use client"

import * as React from "react"
import Image from "next/image"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Plus,
  Trash2,
  UploadCloud,
  UserCheck,
  FileText,
  Camera,
} from "lucide-react"
import { toast } from "sonner"
import { Form } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { UniInput } from "@/components/shared/UniInput"
import { UniSelect } from "@/components/shared/UniSelect"
import {
  createTeacherSchema,
  CreateTeacherFormData,
  DayAvailability,
  SlotItem,
} from "@/features/admin/teacher/schema/teacher.schema"
import { buildCreateTeacherFormData } from "@/features/admin/teacher/utils/teacherFormData"
import { registerTeacherAction } from "../api/auth"
import { PublicAuthReferenceData } from "../types/auth.types"
import { cn } from "@/lib/utils"

const WEEK_DAYS = [
  { name: "Sunday", dayOfWeek: 0 },
  { name: "Monday", dayOfWeek: 1 },
  { name: "Tuesday", dayOfWeek: 2 },
  { name: "Wednesday", dayOfWeek: 3 },
  { name: "Thursday", dayOfWeek: 4 },
  { name: "Friday", dayOfWeek: 5 },
  { name: "Saturday", dayOfWeek: 6 },
]

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/

interface TimeSlotPayload {
  dayOfWeek: number
  startTime: string
  endTime: string
}

function validateAndBuildAvailability(
  availability: DayAvailability[]
): TimeSlotPayload[] | null {
  const result: TimeSlotPayload[] = []
  const toMin = (t: string) => {
    const [h, m] = t.split(":").map(Number)
    return h * 60 + m
  }

  for (const day of availability) {
    if (!day.slots || day.slots.length === 0) continue

    for (const slot of day.slots) {
      if (!TIME_REGEX.test(slot.start) || !TIME_REGEX.test(slot.end)) {
        toast.error(`Invalid time format in ${day.dayName} (use HH:mm)`)
        return null
      }
      if (toMin(slot.start) >= toMin(slot.end)) {
        toast.error(
          `Start time (${slot.start}) must be before end time (${slot.end}) in ${day.dayName}`
        )
        return null
      }
    }

    const sorted = [...day.slots].sort((a, b) => toMin(a.start) - toMin(b.start))
    for (let i = 0; i < sorted.length - 1; i++) {
      if (toMin(sorted[i].end) > toMin(sorted[i + 1].start)) {
        toast.error(`Overlapping time slots in ${day.dayName}`)
        return null
      }
    }

    for (const slot of day.slots) {
      result.push({
        dayOfWeek: day.dayOfWeek,
        startTime: `${slot.start}:00`,
        endTime: `${slot.end}:00`,
      })
    }
  }

  return result
}

export interface TeacherRegisterFormProps {
  referenceData: PublicAuthReferenceData
  onBackToRoles: () => void
  onSuccess: (registeredEmail?: string) => void
}

export function TeacherRegisterForm({
  referenceData,
  onBackToRoles,
  onSuccess,
}: TeacherRegisterFormProps) {
  const [step, setStep] = React.useState<1 | 2 | 3>(1)
  const [profilePictureFile, setProfilePictureFile] = React.useState<File | null>(null)
  const [profilePreview, setProfilePreview] = React.useState<string | null>(null)
  const [degreeFile, setDegreeFile] = React.useState<File | null>(null)
  const [nationalIdFile, setNationalIdFile] = React.useState<File | null>(null)
  const [availabilityMode, setAvailabilityMode] = React.useState<"Yes" | "Skip">("Skip")

  const photoRef = React.useRef<HTMLInputElement>(null)
  const degreeRef = React.useRef<HTMLInputElement>(null)
  const nationalIdRef = React.useRef<HTMLInputElement>(null)

  const form = useForm<CreateTeacherFormData>({
    resolver: zodResolver(createTeacherSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      phoneNumber: "",
      nationalId: "",
      dateOfBirth: "",
      genderId: "",
      qualifications: "",
      yearsOfExperience: 0,
      CostPerHour: 0,
      bio: "",
      history: "",
      isActive: true,
      isAvailable: true,
      subjectIds: [],
      teachingLevelIds: [],
      educationStageIds: [],
      availability: WEEK_DAYS.map((d) => ({
        dayName: d.name,
        dayOfWeek: d.dayOfWeek,
        slots: [],
      })),
    },
  })

  const {
    control,
    handleSubmit,
    trigger,
    setValue,
    getValues,
    formState: { isSubmitting, errors },
  } = form

  const selectedSubjectIds = useWatch({ control, name: "subjectIds" }) ?? []
  const selectedStageIds = useWatch({ control, name: "educationStageIds" }) ?? []
  const availability = useWatch({ control, name: "availability" }) ?? []

  const genderOptions = React.useMemo(
    () => referenceData.genders.map((g) => ({ label: g.name, value: g.id })),
    [referenceData.genders]
  )

  const toggleMulti = (field: "subjectIds" | "educationStageIds", id: string) => {
    const current = getValues(field) ?? []
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id]
    setValue(field, next, { shouldValidate: true, shouldDirty: true })
  }

  const handlePhotoSelect = (file: File | null) => {
    setProfilePictureFile(file)
    if (!file) {
      setProfilePreview(null)
      return
    }
    const reader = new FileReader()
    reader.onloadend = () => setProfilePreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  const addSlot = (dayOfWeek: number) => {
    const current = getValues("availability") ?? []
    setValue(
      "availability",
      current.map((d) =>
        d.dayOfWeek === dayOfWeek
          ? {
              ...d,
              slots: [
                ...d.slots,
                { id: crypto.randomUUID(), start: "09:00", end: "12:00" } as SlotItem,
              ],
            }
          : d
      )
    )
  }

  const removeSlot = (dayOfWeek: number, slotId: string) => {
    const current = getValues("availability") ?? []
    setValue(
      "availability",
      current.map((d) =>
        d.dayOfWeek === dayOfWeek
          ? { ...d, slots: d.slots.filter((s) => s.id !== slotId) }
          : d
      )
    )
  }

  const updateSlot = (
    dayOfWeek: number,
    slotId: string,
    field: "start" | "end",
    val: string
  ) => {
    const current = getValues("availability") ?? []
    setValue(
      "availability",
      current.map((d) =>
        d.dayOfWeek === dayOfWeek
          ? {
              ...d,
              slots: d.slots.map((s) => (s.id === slotId ? { ...s, [field]: val } : s)),
            }
          : d
      )
    )
  }

  const handleStepNext = async () => {
    if (step === 1) {
      const ok = await trigger([
        "fullName",
        "email",
        "phoneNumber",
        "nationalId",
        "dateOfBirth",
        "genderId",
        "password",
        "confirmPassword",
      ])
      if (ok) setStep(2)
      return
    }
    if (step === 2) {
      const ok = await trigger(["subjectIds", "educationStageIds"])
      if (ok) setStep(3)
    }
  }

  const onSubmit = async (data: CreateTeacherFormData) => {
    let slotsPayload: TimeSlotPayload[] = []
    if (availabilityMode === "Yes") {
      const validated = validateAndBuildAvailability(availability)
      if (validated === null) return
      slotsPayload = validated
    }

    const formData = buildCreateTeacherFormData(data, {
      profilePictureFile,
      degreeFile,
      nationalIdFile,
      availabilitySlotsJson: JSON.stringify(slotsPayload),
    })

    const res = await registerTeacherAction(formData)
    if (res.success) {
      toast.success(res.message || "Teacher account created! Please sign in.")
      onSuccess(data.email.trim())
    } else {
      toast.error(res.error || "Failed to register teacher account.")
    }
  }

  const inputCls =
    "h-9.5 text-xs rounded-xl border-zinc-200/90 bg-white focus-visible:border-[#F59E0B] focus-visible:ring-[#FFB543]/25"
  const labelCls = "text-xs font-semibold text-[#243B53]"

  return (
    <div className="flex flex-col gap-3.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={
            step === 1
              ? onBackToRoles
              : () => setStep((prev) => (prev - 1) as 1 | 2 | 3)
          }
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#243B53]/75 hover:text-[#243B53] transition-colors cursor-pointer"
        >
          <ArrowLeft className="size-3.5" />
          <span>{step === 1 ? "Change Role" : "Previous Step"}</span>
        </button>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#243B53]/10 border border-[#243B53]/15 text-[11px] font-bold text-[#243B53]">
          <UserCheck className="size-3.5 text-[#F59E0B]" />
          Teacher • Step {step}/3
        </span>
      </div>

      {/* 3-Step Compact Bar */}
      <div className="grid grid-cols-3 gap-1.5">
        {[
          { num: 1, label: "Account" },
          { num: 2, label: "Teaching" },
          { num: 3, label: "Docs & Slots" },
        ].map((item) => {
          const active = step === item.num
          const done = step > item.num
          return (
            <div
              key={item.num}
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold transition-all",
                active
                  ? "bg-[#243B53] text-white border-[#243B53]"
                  : done
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-zinc-50 text-zinc-400 border-zinc-200/70"
              )}
            >
              <span
                className={cn(
                  "size-4.5 rounded-full text-[10px] font-extrabold flex items-center justify-center shrink-0",
                  active
                    ? "bg-[#FFB543] text-[#1E3348]"
                    : done
                      ? "bg-emerald-500 text-white"
                      : "bg-zinc-200 text-zinc-500"
                )}
              >
                {done ? <Check className="size-2.5 stroke-[3]" /> : item.num}
              </span>
              <span className="truncate">{item.label}</span>
            </div>
          )
        })}
      </div>

      <Form {...form}>
        <form
          onSubmit={(e) => {
            if (step !== 3) {
              e.preventDefault()
              return
            }
            handleSubmit(onSubmit)(e)
          }}
          className="flex flex-col gap-3"
        >
          {/* STEP 1: Basic & Account */}
          {step === 1 && (
            <>
              {/* Compact Profile Picture Picker */}
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-zinc-50/80 border border-zinc-200/70">
                <div
                  onClick={() => photoRef.current?.click()}
                  className="relative size-12 rounded-xl overflow-hidden bg-white border border-dashed border-zinc-300 hover:border-[#F59E0B] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  {profilePreview ? (
                    <Image
                      src={profilePreview}
                      alt="Profile preview"
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  ) : (
                    <Camera className="size-4 text-zinc-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-bold text-[#243B53] block">
                    Profile Photo{" "}
                    <span className="font-normal text-zinc-400">(Optional)</span>
                  </span>
                  <span className="text-[11px] text-zinc-400 block truncate">
                    {profilePictureFile ? profilePictureFile.name : "JPG, PNG or WebP"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => photoRef.current?.click()}
                  className="px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-amber-50 text-[11px] font-semibold text-[#243B53] cursor-pointer"
                >
                  {profilePictureFile ? "Change" : "Upload"}
                </button>
                <input
                  ref={photoRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handlePhotoSelect(e.target.files?.[0] || null)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <UniInput
                  control={control}
                  name="fullName"
                  label="Full Name"
                  placeholder="Dr. Tarek El-Sayed"
                  required
                  inputClassName={inputCls}
                  labelClassName={labelCls}
                />
                <UniInput
                  control={control}
                  name="email"
                  label="Email Address"
                  type="email"
                  placeholder="teacher@example.com"
                  required
                  inputClassName={inputCls}
                  labelClassName={labelCls}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                  name="nationalId"
                  label="National ID"
                  placeholder="14-digit National ID"
                  required
                  inputClassName={inputCls}
                  labelClassName={labelCls}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <UniInput
                  control={control}
                  name="password"
                  label="Password"
                  type="password"
                  placeholder="Min 6 characters"
                  required
                  inputClassName={inputCls}
                  labelClassName={labelCls}
                />
                <UniInput
                  control={control}
                  name="confirmPassword"
                  label="Confirm Password"
                  type="password"
                  placeholder="Re-enter password"
                  required
                  inputClassName={inputCls}
                  labelClassName={labelCls}
                />
              </div>

              <Button
                type="button"
                onClick={handleStepNext}
                className="w-full h-10.5 mt-1 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-bold text-xs shadow-md shadow-[#F59E0B]/25 cursor-pointer"
              >
                <span>Continue to Teaching Setup</span>
                <ArrowRight className="size-4 ml-1.5" />
              </Button>
            </>
          )}

          {/* STEP 2: Teaching Setup & Professional Profile */}
          {step === 2 && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#243B53] mb-1.5">
                  Subjects <span className="text-rose-500">*</span>
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-2 rounded-xl border border-zinc-200/80 bg-zinc-50/50">
                  {referenceData.subjects.map((sub) => {
                    const selected = selectedSubjectIds.includes(sub.id)
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => toggleMulti("subjectIds", sub.id)}
                        className={cn(
                          "px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer",
                          selected
                            ? "bg-[#243B53] text-[#FFB543] border-[#243B53]"
                            : "bg-white text-zinc-600 border-zinc-200 hover:border-[#FFB543]"
                        )}
                      >
                        {sub.name}
                      </button>
                    )
                  })}
                </div>
                {errors.subjectIds?.message && (
                  <p className="text-[11px] text-rose-500 mt-1">
                    {errors.subjectIds.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#243B53] mb-1.5">
                  Academic Stages <span className="text-rose-500">*</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {referenceData.academicStages.map((stage) => {
                    const selected = selectedStageIds.includes(stage.id)
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => toggleMulti("educationStageIds", stage.id)}
                        className={cn(
                          "px-3 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer",
                          selected
                            ? "bg-amber-50 text-[#B45309] border-[#F59E0B]"
                            : "bg-white text-zinc-600 border-zinc-200 hover:border-[#FFB543]"
                        )}
                      >
                        {stage.name}
                      </button>
                    )
                  })}
                </div>
                {errors.educationStageIds?.message && (
                  <p className="text-[11px] text-rose-500 mt-1">
                    {errors.educationStageIds.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <UniInput
                  control={control}
                  name="yearsOfExperience"
                  label="Years of Experience"
                  type="number"
                  min={0}
                  placeholder="e.g. 5"
                  inputClassName={inputCls}
                  labelClassName={labelCls}
                />
                <UniInput
                  control={control}
                  name="CostPerHour"
                  label="Hourly Rate (EGP)"
                  type="number"
                  min={0}
                  placeholder="e.g. 250"
                  inputClassName={inputCls}
                  labelClassName={labelCls}
                />
              </div>

              <UniInput
                control={control}
                name="qualifications"
                label="Qualifications"
                placeholder="e.g. B.Sc. in Mathematics, Cairo University"
                inputClassName={inputCls}
                labelClassName={labelCls}
              />

              <UniInput
                control={control}
                name="bio"
                label="Short Bio"
                multiline
                rows={2}
                placeholder="Brief teaching philosophy and achievements..."
                labelClassName={labelCls}
              />

              <Button
                type="button"
                onClick={handleStepNext}
                className="w-full h-10.5 mt-1 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-bold text-xs shadow-md shadow-[#F59E0B]/25 cursor-pointer"
              >
                <span>Continue to Documents &amp; Availability</span>
                <ArrowRight className="size-4 ml-1.5" />
              </Button>
            </>
          )}

          {/* STEP 3: Documents & Availability Slots */}
          {step === 3 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Degree Certificate */}
                <div className="p-3 rounded-xl border border-zinc-200/80 bg-zinc-50/50 flex flex-col gap-2">
                  <span className="text-xs font-bold text-[#243B53]">
                    Degree Certificate
                  </span>
                  <input
                    ref={degreeRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    className="hidden"
                    onChange={(e) => setDegreeFile(e.target.files?.[0] || null)}
                  />
                  {degreeFile ? (
                    <div className="flex items-center justify-between gap-2 text-[11px] bg-white p-2 rounded-lg border border-zinc-200">
                      <span className="flex items-center gap-1.5 truncate font-medium text-[#243B53]">
                        <FileText className="size-3.5 text-[#F59E0B] shrink-0" />
                        <span className="truncate">{degreeFile.name}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setDegreeFile(null)}
                        className="text-rose-500 hover:text-rose-700 cursor-pointer shrink-0"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => degreeRef.current?.click()}
                      className="h-16 rounded-lg border border-dashed border-zinc-300 hover:border-[#F59E0B] bg-white flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-zinc-500 cursor-pointer"
                    >
                      <UploadCloud className="size-4 text-[#F59E0B]" />
                      <span>Upload Degree</span>
                    </button>
                  )}
                </div>

                {/* National ID Document */}
                <div className="p-3 rounded-xl border border-zinc-200/80 bg-zinc-50/50 flex flex-col gap-2">
                  <span className="text-xs font-bold text-[#243B53]">
                    National ID Document
                  </span>
                  <input
                    ref={nationalIdRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    className="hidden"
                    onChange={(e) => setNationalIdFile(e.target.files?.[0] || null)}
                  />
                  {nationalIdFile ? (
                    <div className="flex items-center justify-between gap-2 text-[11px] bg-white p-2 rounded-lg border border-zinc-200">
                      <span className="flex items-center gap-1.5 truncate font-medium text-[#243B53]">
                        <FileText className="size-3.5 text-[#243B53] shrink-0" />
                        <span className="truncate">{nationalIdFile.name}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setNationalIdFile(null)}
                        className="text-rose-500 hover:text-rose-700 cursor-pointer shrink-0"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => nationalIdRef.current?.click()}
                      className="h-16 rounded-lg border border-dashed border-zinc-300 hover:border-[#F59E0B] bg-white flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-zinc-500 cursor-pointer"
                    >
                      <UploadCloud className="size-4 text-[#243B53]" />
                      <span>Upload National ID</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Weekly Availability Option */}
              <div className="p-3 rounded-xl border border-zinc-200/80 bg-zinc-50/50 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#243B53]">
                    Weekly Availability Slots
                  </span>
                  <div className="inline-flex p-0.5 rounded-lg bg-zinc-200/70">
                    {(["Skip", "Yes"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setAvailabilityMode(m)}
                        className={cn(
                          "px-2.5 py-1 rounded-md text-[10px] font-bold cursor-pointer transition-all",
                          availabilityMode === m
                            ? "bg-[#243B53] text-white"
                            : "text-zinc-600"
                        )}
                      >
                        {m === "Yes" ? "Set Now" : "Set Later"}
                      </button>
                    ))}
                  </div>
                </div>

                {availabilityMode === "Yes" && (
                  <div className="max-h-40 overflow-y-auto flex flex-col gap-2 pr-1">
                    {availability.map((day) => (
                      <div
                        key={day.dayOfWeek}
                        className="p-2 rounded-lg bg-white border border-zinc-200/70 flex flex-col gap-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-[#243B53]">
                            {day.dayName}
                          </span>
                          <button
                            type="button"
                            onClick={() => addSlot(day.dayOfWeek)}
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-[#D97706] hover:underline cursor-pointer"
                          >
                            <Plus className="size-3" /> Add Slot
                          </button>
                        </div>
                        {day.slots.map((slot) => (
                          <div
                            key={slot.id}
                            className="flex items-center gap-1.5 text-xs"
                          >
                            <input
                              type="time"
                              value={slot.start}
                              onChange={(e) =>
                                updateSlot(day.dayOfWeek, slot.id, "start", e.target.value)
                              }
                              className="h-7 px-2 rounded-md border border-zinc-200 text-[11px] flex-1"
                            />
                            <span className="text-zinc-400 text-[10px]">to</span>
                            <input
                              type="time"
                              value={slot.end}
                              onChange={(e) =>
                                updateSlot(day.dayOfWeek, slot.id, "end", e.target.value)
                              }
                              className="h-7 px-2 rounded-md border border-zinc-200 text-[11px] flex-1"
                            />
                            <button
                              type="button"
                              onClick={() => removeSlot(day.dayOfWeek, slot.id)}
                              className="size-7 rounded-md hover:bg-rose-50 text-rose-500 flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 mt-1 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-bold text-xs shadow-md shadow-[#F59E0B]/25 cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 mr-2 animate-spin" />
                    Creating Teacher Account...
                  </>
                ) : (
                  "Create Teacher Account"
                )}
              </Button>
            </>
          )}
        </form>
      </Form>
    </div>
  )
}
