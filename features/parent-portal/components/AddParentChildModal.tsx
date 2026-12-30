"use client"

import * as React from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { toast } from "sonner"
import {
  Link2,
  UserPlus,
  Loader2,
  CheckCircle2,
  SearchCheck,
  GraduationCap,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { UniInput } from "@/components/shared/UniInput"
import { UniSelect } from "@/components/shared/UniSelect"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import {
  useAcademicStages,
  useEducationSystems,
  useGenders,
  useGrades,
} from "@/features/admin/reference-data/hooks/useReferenceData"
import {
  useCreateParentChild,
  useLinkParentChild,
  useVerifyParentChild,
} from "../hooks/useParentChildMutations"
import {
  ParentApiChildDto,
  ParentVerifiedChildResponse,
} from "../types/parentApi.types"

export type AddParentChildMode = "link" | "create"

export interface AddParentChildModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialMode?: AddParentChildMode
  onChildAdded?: (updatedChildren: ParentApiChildDto[]) => void
}

const linkChildSchema = z.object({
  studentIdentifier: z
    .string()
    .trim()
    .min(2, "Please enter a student code, email, or username"),
})

const createChildSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters"),
  loginIdentifier: z
    .string()
    .trim()
    .min(3, "Enter student email or login username"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  genderId: z.string().min(1, "Please select gender"),
  academicStageId: z.string().min(1, "Please select academic stage"),
  gradeId: z.string().min(1, "Please select grade"),
  educationSystemId: z.string().min(1, "Please select education system"),
})

type LinkChildFormValues = z.infer<typeof linkChildSchema>
type CreateChildFormValues = z.infer<typeof createChildSchema>

export function AddParentChildModal({
  open,
  onOpenChange,
  initialMode = "link",
  onChildAdded,
}: AddParentChildModalProps) {
  const [mode, setMode] = React.useState<AddParentChildMode>(initialMode)
  const [verifiedChild, setVerifiedChild] =
    React.useState<ParentVerifiedChildResponse | null>(null)

  const linkMutation = useLinkParentChild()
  const createMutation = useCreateParentChild()
  const verifyMutation = useVerifyParentChild()

  const { data: stages = [] } = useAcademicStages()
  const { data: systems = [] } = useEducationSystems()
  const { data: genders = [] } = useGenders()

  const linkForm = useForm<LinkChildFormValues>({
    resolver: zodResolver(linkChildSchema),
    defaultValues: {
      studentIdentifier: "",
    },
  })

  const createForm = useForm<CreateChildFormValues>({
    resolver: zodResolver(createChildSchema),
    defaultValues: {
      fullName: "",
      loginIdentifier: "",
      password: "",
      dateOfBirth: "",
      genderId: "",
      academicStageId: "",
      gradeId: "",
      educationSystemId: "",
    },
  })

  const selectedStageId = useWatch({
    control: createForm.control,
    name: "academicStageId",
  })

  const watchedIdentifier = useWatch({
    control: linkForm.control,
    name: "studentIdentifier",
  })

  const { data: grades = [], isLoading: isLoadingGrades } = useGrades(
    selectedStageId || undefined
  )

  // Sync initialMode & reset forms cleanly when opening
  React.useEffect(() => {
    if (open) {
      setMode(initialMode)
      setVerifiedChild(null)
      linkForm.reset({ studentIdentifier: "" })
      createForm.reset({
        fullName: "",
        loginIdentifier: "",
        password: "",
        dateOfBirth: "",
        genderId: "",
        academicStageId: "",
        gradeId: "",
        educationSystemId: "",
      })
    }
  }, [open, initialMode, linkForm, createForm])

  // Clear verification preview if user edits the identifier
  React.useEffect(() => {
    setVerifiedChild(null)
  }, [watchedIdentifier])

  // Reset grade when academic stage changes
  const prevStageRef = React.useRef(selectedStageId)
  React.useEffect(() => {
    if (prevStageRef.current !== selectedStageId) {
      prevStageRef.current = selectedStageId
      createForm.setValue("gradeId", "")
    }
  }, [selectedStageId, createForm])

  const isSubmitting = linkMutation.isPending || createMutation.isPending

  const handleVerifyCode = async () => {
    const identifier = linkForm.getValues("studentIdentifier")?.trim()
    if (!identifier) {
      linkForm.setError("studentIdentifier", {
        type: "manual",
        message: "Enter a student code first to verify",
      })
      return
    }

    try {
      const result = await verifyMutation.mutateAsync({
        studentCode: identifier,
      })
      setVerifiedChild(result)
      toast.success(
        `Verified student: ${result.fullName || result.studentCode || identifier}`
      )
    } catch (err: unknown) {
      setVerifiedChild(null)
      toast.error(getErrorMessage(err))
    }
  }

  const handleLinkSubmit = async (values: LinkChildFormValues) => {
    try {
      const updatedChildren = await linkMutation.mutateAsync({
        studentIdentifier: values.studentIdentifier.trim(),
      })
      toast.success("Child linked to your family account successfully!")
      onChildAdded?.(updatedChildren)
      onOpenChange(false)
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleCreateSubmit = async (values: CreateChildFormValues) => {
    try {
      const dobIso = values.dateOfBirth.includes("T")
        ? values.dateOfBirth
        : new Date(`${values.dateOfBirth}T00:00:00.000Z`).toISOString()

      const updatedChildren = await createMutation.mutateAsync({
        fullName: values.fullName.trim(),
        loginIdentifier: values.loginIdentifier.trim(),
        password: values.password,
        dateOfBirth: dobIso,
        genderId: values.genderId || null,
        academicStageId: values.academicStageId,
        gradeId: values.gradeId,
        educationSystemId: values.educationSystemId,
      })

      toast.success(
        `Child account "${values.fullName.trim()}" created & linked successfully!`
      )
      onChildAdded?.(updatedChildren)
      onOpenChange(false)
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  const stageOptions = stages.map((s) => ({ label: s.name, value: s.id }))
  const gradeOptions = grades.map((g) => ({ label: g.name, value: g.id }))
  const systemOptions = systems.map((sys) => ({ label: sys.name, value: sys.id }))
  const genderOptions = genders.map((g) => ({ label: g.name, value: g.id }))

  return (
    <AdminModal
      open={open}
      onClose={() => onOpenChange(false)}
      disableClose={isSubmitting}
      maxWidth={mode === "create" ? "max-w-2xl" : "max-w-xl"}
      icon={
        mode === "link" ? (
          <Link2 className="size-5" />
        ) : (
          <UserPlus className="size-5" />
        )
      }
      title={
        mode === "link"
          ? "Link Existing Student Account"
          : "Create & Link New Child Account"
      }
      subtitle={
        mode === "link"
          ? "Connect an already enrolled student to your parent dashboard using their Student Code or email."
          : "Create a brand-new student account and automatically link it to your parent portal."
      }
    >
      <div className="flex flex-col gap-5">
        {/* Segmented Mode Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-zinc-100/90 border border-zinc-200/70">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => setMode("link")}
            className={cn(
              "h-10 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer",
              mode === "link"
                ? "bg-[#243B53] text-white shadow-xs"
                : "text-zinc-600 hover:text-[#243B53]"
            )}
          >
            <Link2 className="size-3.5 text-[#FFB543]" />
            <span>Link Existing Child</span>
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => setMode("create")}
            className={cn(
              "h-10 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer",
              mode === "create"
                ? "bg-[#243B53] text-white shadow-xs"
                : "text-zinc-600 hover:text-[#243B53]"
            )}
          >
            <UserPlus className="size-3.5 text-[#FFB543]" />
            <span>Create New Child</span>
          </button>
        </div>

        {/* MODE 1: LINK EXISTING CHILD */}
        {mode === "link" ? (
          <Form {...linkForm}>
            <form
              onSubmit={linkForm.handleSubmit(handleLinkSubmit)}
              className="flex flex-col gap-4"
            >
              <div className="p-4 rounded-2xl bg-[#FFF9EE]/70 border border-[#FFB543]/35 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#243B53] flex items-center gap-1.5">
                    <Sparkles className="size-3.5 text-[#F59E0B]" />
                    <span>Student Identifier</span>
                  </span>
                  <span className="text-[10px] font-semibold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-full">
                    Code · Email · Username
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-end gap-2.5">
                  <div className="flex-1">
                    <UniInput
                      control={linkForm.control}
                      name="studentIdentifier"
                      label="Student Code, Email, or Username"
                      placeholder="e.g. STU-2026-41A0B3 or student@email.com"
                      required
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleVerifyCode}
                    disabled={verifyMutation.isPending || isSubmitting}
                    className="h-11 px-4 rounded-xl border-[#243B53]/25 bg-white hover:bg-[#243B53] hover:text-white text-[#243B53] text-xs font-bold transition-all cursor-pointer shrink-0 inline-flex items-center gap-1.5"
                  >
                    {verifyMutation.isPending ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <SearchCheck className="size-4" />
                    )}
                    <span>Verify Code</span>
                  </Button>
                </div>

                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Tip: Use <strong>Verify Code</strong> to preview the student
                  profile when entering a Student Code, or click{" "}
                  <strong>Link Child</strong> directly with a code or email.
                </p>
              </div>

              {/* Verified Student Preview Card */}
              {verifiedChild && (
                <div className="p-4 rounded-2xl bg-emerald-50/75 border border-emerald-200 flex flex-col gap-2.5 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-800">
                      <CheckCircle2 className="size-4 text-emerald-600" />
                      <span>Student Found &amp; Verified</span>
                    </span>
                    {verifiedChild.studentCode && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white border border-emerald-200 text-emerald-700">
                        {verifiedChild.studentCode}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-extrabold text-[#243B53]">
                      {verifiedChild.fullName || "Student"}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-600">
                      {(verifiedChild.academicStage || verifiedChild.grade) && (
                        <span className="inline-flex items-center gap-1">
                          <GraduationCap className="size-3.5 text-[#F59E0B]" />
                          {[
                            verifiedChild.academicStage,
                            verifiedChild.grade,
                            verifiedChild.educationSystem,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      )}
                      {verifiedChild.email && (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="size-3.5 text-zinc-400" />
                          {verifiedChild.email}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-zinc-100 flex items-center justify-end gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={() => onOpenChange(false)}
                  className={ADMIN_MODAL_CANCEL_BTN}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className={ADMIN_MODAL_PRIMARY_BTN}
                >
                  {linkMutation.isPending ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Link2 className="size-3.5" />
                  )}
                  <span>
                    {linkMutation.isPending ? "Linking Child..." : "Link Child"}
                  </span>
                </Button>
              </div>
            </form>
          </Form>
        ) : (
          /* MODE 2: CREATE NEW CHILD */
          <Form {...createForm}>
            <form
              onSubmit={createForm.handleSubmit(handleCreateSubmit)}
              className="flex flex-col gap-4"
            >
              {/* Account Information */}
              <div className="p-4 rounded-2xl bg-zinc-50/80 border border-zinc-200/70 flex flex-col gap-3.5">
                <span className="text-xs font-bold text-[#243B53] flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-[#F59E0B]" />
                  <span>1. Student Account Credentials</span>
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <UniInput
                    control={createForm.control}
                    name="fullName"
                    label="Child Full Name"
                    placeholder="e.g. Omar Khaled"
                    required
                  />

                  <UniInput
                    control={createForm.control}
                    name="loginIdentifier"
                    label="Email or Login Username"
                    placeholder="e.g. omar.khaled@student.edu"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <UniInput
                    control={createForm.control}
                    name="password"
                    type="password"
                    label="Account Password"
                    placeholder="Minimum 6 characters"
                    required
                  />

                  <UniInput
                    control={createForm.control}
                    name="dateOfBirth"
                    type="date"
                    label="Date of Birth"
                    required
                  />

                  <UniSelect
                    control={createForm.control}
                    name="genderId"
                    label="Gender"
                    placeholder="Select gender"
                    options={genderOptions}
                    required
                  />
                </div>
              </div>

              {/* Academic Profile */}
              <div className="p-4 rounded-2xl bg-[#FFF9EE]/60 border border-[#FFB543]/35 flex flex-col gap-3.5">
                <span className="text-xs font-bold text-[#243B53] flex items-center gap-1.5">
                  <GraduationCap className="size-4 text-[#F59E0B]" />
                  <span>2. Academic Enrollment Details</span>
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <UniSelect
                    control={createForm.control}
                    name="academicStageId"
                    label="Academic Stage"
                    placeholder="Select stage"
                    options={stageOptions}
                    required
                  />

                  <UniSelect
                    control={createForm.control}
                    name="gradeId"
                    label="Grade"
                    placeholder={
                      !selectedStageId
                        ? "Choose stage first"
                        : isLoadingGrades
                          ? "Loading grades..."
                          : "Select grade"
                    }
                    options={gradeOptions}
                    disabled={!selectedStageId || isLoadingGrades}
                    required
                  />

                  <UniSelect
                    control={createForm.control}
                    name="educationSystemId"
                    label="Education System"
                    placeholder="Select system"
                    options={systemOptions}
                    required
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-100 flex items-center justify-end gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={() => onOpenChange(false)}
                  className={ADMIN_MODAL_CANCEL_BTN}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className={ADMIN_MODAL_PRIMARY_BTN}
                >
                  {createMutation.isPending ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <UserPlus className="size-3.5" />
                  )}
                  <span>
                    {createMutation.isPending
                      ? "Creating Account..."
                      : "Create & Link Child"}
                  </span>
                </Button>
              </div>
            </form>
          </Form>
        )}
      </div>
    </AdminModal>
  )
}
