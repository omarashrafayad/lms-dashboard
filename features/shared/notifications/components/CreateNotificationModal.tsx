"use client"

import * as React from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { UniInput } from "@/components/shared/UniInput"
import { UniSelect } from "@/components/shared/UniSelect"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import {
  Bell,
  Users,
  GraduationCap,
  Loader2,
  Smartphone,
  Mail,
  MessageSquare,
} from "lucide-react"
import {
  ApiNotification,
  CreateNotificationPayload,
} from "../types/notifications.types"
import {
  useAcademicStages,
  useGrades,
  useEducationSystems,
} from "@/features/admin/reference-data/hooks/useReferenceData"
import { useCourses } from "@/features/admin/course/hooks/useCourses"
import { useSubscriptionPlans } from "@/features/admin/subscriptions/hooks/useSubscriptions"

const notificationSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  summary: z.string().min(2, "Summary must be at least 2 characters"),
  content: z.string().min(5, "Content must be at least 5 characters"),
  targetRole: z.string().min(1, "Please select an audience"),
  targetStage: z.string().optional(),
  targetGrade: z.string().optional(),
  targetSystem: z.string().optional(),
  targetCourseId: z.string().optional(),
  targetPlanId: z.string().optional(),
  category: z.string().default("general"),
  priority: z.string().default("normal"),
  imageUrl: z.string().optional(),
  actionUrl: z.string().optional(),
  status: z.enum(["published", "draft"]),
})

export interface CreateNotificationModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmitNotification: (payload: CreateNotificationPayload) => Promise<void>
  initialNotification?: ApiNotification | null
  isSubmitting?: boolean
}

export function CreateNotificationModal({
  open,
  onOpenChange,
  onSubmitNotification,
  initialNotification,
  isSubmitting = false,
}: CreateNotificationModalProps) {
  const isEditing = Boolean(initialNotification)

  // Reference data hooks for targeted recipients
  const { data: stages = [] } = useAcademicStages()
  const { data: grades = [] } = useGrades()
  const { data: systems = [] } = useEducationSystems()
  const { data: coursesData } = useCourses({ pageSize: 100 })
  const courses = Array.isArray(coursesData) ? coursesData : coursesData?.items || []
  const { data: plans = [] } = useSubscriptionPlans()

  // Selected delivery channels
  const [channels, setChannels] = React.useState<string[]>([
    "InApp",
    "Push",
  ])

  const form = useForm({
    resolver: zodResolver(notificationSchema),
    defaultValues: {
      title: "",
      summary: "",
      content: "",
      targetRole: "all",
      targetStage: "all",
      targetGrade: "all",
      targetSystem: "all",
      targetCourseId: "",
      targetPlanId: "",
      category: "general",
      priority: "normal",
      imageUrl: "",
      actionUrl: "",
      status: "published" as "published" | "draft",
    },
  })

  const targetRole = useWatch({
    control: form.control,
    name: "targetRole",
  })

  React.useEffect(() => {
    if (open) {
      if (initialNotification) {
        form.reset({
          title: initialNotification.title || "",
          summary: initialNotification.summary || "",
          content: initialNotification.content || "",
          targetRole: initialNotification.audience || initialNotification.targetRole || "all",
          targetStage: initialNotification.academicStageId || "all",
          targetGrade: initialNotification.gradeId || "all",
          targetSystem: initialNotification.educationSystemId || "all",
          targetCourseId: initialNotification.courseId || "",
          targetPlanId: initialNotification.planId || "",
          category: initialNotification.category || "general",
          priority: initialNotification.priority || "normal",
          imageUrl: initialNotification.imageUrl || "",
          actionUrl: initialNotification.actionUrl || "",
          status:
            initialNotification.isPublished ||
            initialNotification.status === "Published"
              ? "published"
              : "draft",
        })
        setChannels(
          Array.isArray(initialNotification.channels) && initialNotification.channels.length > 0
            ? initialNotification.channels
            : ["InApp", "Push"]
        )
      } else {
        form.reset({
          title: "",
          summary: "",
          content: "",
          targetRole: "all",
          targetStage: "all",
          targetGrade: "all",
          targetSystem: "all",
          targetCourseId: "",
          targetPlanId: "",
          category: "general",
          priority: "normal",
          imageUrl: "",
          actionUrl: "",
          status: "published",
        })
        setChannels(["InApp", "Push"])
      }
    }
  }, [open, initialNotification, form])

  const toggleChannel = (channelKey: string) => {
    setChannels((prev) =>
      prev.includes(channelKey)
        ? prev.filter((k) => k !== channelKey)
        : [...prev, channelKey]
    )
  }

  const onSubmit = async (values: any) => {
    await onSubmitNotification({
      title: values.title.trim(),
      summary: values.summary.trim(),
      content: values.content.trim(),
      imageUrl: values.imageUrl?.trim() || null,
      publish: values.status === "published",
      audience: values.targetRole,
      academicStageId: values.targetStage && values.targetStage !== "all" ? values.targetStage : null,
      gradeId: values.targetGrade && values.targetGrade !== "all" ? values.targetGrade : null,
      educationSystemId: values.targetSystem && values.targetSystem !== "all" ? values.targetSystem : null,
      courseId: values.targetCourseId || null,
      planId: values.targetPlanId || null,
      category: values.category,
      priority: values.priority,
      actionUrl: values.actionUrl?.trim() || null,
      channels: channels.length > 0 ? channels : ["InApp"],
    })
    onOpenChange(false)
  }

  // Options lists
  const targetRoleOptions = [
    { label: "🌐 All Users (Students, Teachers, Parents)", value: "all" },
    { label: "🎓 Students Only", value: "students" },
    { label: "👨‍🏫 Teachers & Instructors Only", value: "teachers" },
    { label: "👨‍👩‍👧 Parents & Guardians Only", value: "parents" },
    { label: "📚 Specific Course Enrollees", value: "course" },
    { label: "💳 Specific Subscription Plan Members", value: "plan" },
  ]

  const stageOptions = [
    { label: "All Academic Stages", value: "all" },
    ...stages.map((s) => ({ label: s.name, value: s.id })),
  ]

  const gradeOptions = [
    { label: "All Grades / Years", value: "all" },
    ...grades.map((g) => ({ label: g.name, value: g.id })),
  ]

  const systemOptions = [
    { label: "All Education Systems", value: "all" },
    ...systems.map((sys) => ({ label: sys.name, value: sys.id })),
  ]

  const courseOptions = [
    { label: "Select a Course...", value: "" },
    ...courses.map((c: any) => ({ label: c.name || c.title || "Untitled Course", value: c.id })),
  ]

  const planOptions = [
    { label: "Select a Subscription Plan...", value: "" },
    ...plans.map((p) => ({ label: `${p.name} (${p.monthlyPrice ?? p.priceMonthly ?? 0} EGP)`, value: p.id })),
  ]

  const categoryOptions = [
    { label: "📢 General Announcement", value: "general" },
    { label: "📝 Exams & Quizzes Alert", value: "academic_exam" },
    { label: "🗓️ Live Sessions & Timetable", value: "schedule_session" },
    { label: "💳 Subscriptions & Billing", value: "billing_subscription" },
    { label: "📚 New Lessons & Courses", value: "course_update" },
    { label: "🚨 Urgent Alert / Maintenance", value: "urgent" },
  ]

  const priorityOptions = [
    { label: "🟢 Normal Priority", value: "normal" },
    { label: "🟡 Important Priority", value: "important" },
    { label: "🔴 Urgent Priority", value: "urgent" },
  ]

  const statusOptions = [
    { label: "🚀 Broadcast Immediately", value: "published" },
    { label: "💾 Save as Draft", value: "draft" },
  ]

  return (
    <AdminModal
      open={open}
      onClose={() => onOpenChange(false)}
      disableClose={isSubmitting}
      maxWidth="max-w-2xl"
      icon={<Bell className="size-5" />}
      title={
        isEditing
          ? "Edit Notification & Announcement"
          : "New Targeted Notification & Announcement"
      }
      subtitle="Configure recipients, classification, and message content for broadcast."
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit as any)}
          className="flex flex-col gap-5"
        >
            {/* SECTION 1: RECIPIENTS / TARGET AUDIENCE */}
            <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/60 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                  <Users className="size-4 text-amber-700" />
                  <span>1. Target Audience & Recipients</span>
                </div>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-amber-200/60 text-amber-900">
                  Essential
                </span>
              </div>

              {/* Main Role / Recipient Select */}
              <UniSelect
                control={form.control as any}
                name="targetRole"
                label="Target User Group"
                options={targetRoleOptions}
                required
              />

              {/* Conditional Filters: Students */}
              {targetRole === "students" && (
                <div className="pt-2 border-t border-amber-200/50 flex flex-col gap-3 animate-in fade-in duration-150">
                  <span className="text-[11px] font-bold text-amber-950 flex items-center gap-1.5">
                    <GraduationCap className="size-3.5 text-amber-700" />
                    <span>Academic Audience Criteria</span>
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <UniSelect
                      control={form.control as any}
                      name="targetStage"
                      label="Stage"
                      options={stageOptions}
                    />

                    <UniSelect
                      control={form.control as any}
                      name="targetGrade"
                      label="Grade"
                      options={gradeOptions}
                    />

                    <UniSelect
                      control={form.control as any}
                      name="targetSystem"
                      label="System"
                      options={systemOptions}
                    />
                  </div>
                </div>
              )}

              {/* Conditional Filter: Specific Course */}
              {targetRole === "course" && (
                <div className="pt-2 border-t border-amber-200/50 animate-in fade-in duration-150">
                  <UniSelect
                    control={form.control as any}
                    name="targetCourseId"
                    label="Choose Course"
                    options={courseOptions}
                    required
                  />
                </div>
              )}

              {/* Conditional Filter: Specific Plan */}
              {targetRole === "plan" && (
                <div className="pt-2 border-t border-amber-200/50 animate-in fade-in duration-150">
                  <UniSelect
                    control={form.control as any}
                    name="targetPlanId"
                    label="Choose Subscription Plan"
                    options={planOptions}
                    required
                  />
                </div>
              )}
            </div>

            {/* SECTION 2: CLASSIFICATION & PRIORITY */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <UniSelect
                control={form.control as any}
                name="category"
                label="Category / Topic"
                options={categoryOptions}
                required
              />

              <UniSelect
                control={form.control as any}
                name="priority"
                label="Priority Level"
                options={priorityOptions}
                required
              />
            </div>

            {/* SECTION 3: CONTENT & DETAILS */}
            <div className="flex flex-col gap-3.5">
              <UniInput
                control={form.control as any}
                name="title"
                label="Notification Title"
                placeholder="e.g. موعد المراجعة النهائية لمادة الفيزياء"
                required
              />

              <UniInput
                control={form.control as any}
                name="summary"
                label="Short Summary"
                placeholder="Brief summary for notification popups and preview cards..."
                required
              />

              <UniInput
                control={form.control as any}
                name="content"
                label="Full Message Content"
                multiline
                rows={4}
                placeholder="Detailed announcement text, instructions, and guidance for recipients..."
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <UniInput
                  control={form.control as any}
                  name="actionUrl"
                  label="Target Action URL / Route (Optional)"
                  placeholder="e.g. /academic/exams or /courses/..."
                />

                <UniInput
                  control={form.control as any}
                  name="imageUrl"
                  label="Banner Image URL (Optional)"
                  placeholder="https://example.com/banner.png"
                />
              </div>
            </div>

            {/* SECTION 4: DELIVERY CHANNELS */}
            <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80">
              <span className="text-xs font-bold text-zinc-700">
                Delivery Channels
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: "InApp", label: "In-App Notification", icon: Bell },
                  { id: "Push", label: "Mobile Push", icon: Smartphone },
                  { id: "sms", label: "SMS Text", icon: MessageSquare },
                  { id: "email", label: "Email Broadcast", icon: Mail },
                ].map((item) => {
                  const Icon = item.icon
                  const active = channels.includes(item.id)
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleChannel(item.id)}
                      className={`h-8 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs ${
                        active
                          ? "bg-brand-orange text-white"
                          : "bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-100"
                      }`}
                    >
                      <Icon className="size-3.5" />
                      <span>{item.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* SECTION 5: PUBLISH STATUS */}
            <UniSelect
              control={form.control as any}
              name="status"
              label="Publication State"
              options={statusOptions}
              required
            />

            <div className="mt-2 pt-4 border-t border-zinc-100 flex items-center justify-end gap-2.5">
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
                {isSubmitting && <Loader2 className="size-3.5 animate-spin" />}
                <span>
                  {isSubmitting
                    ? isEditing
                      ? "Saving Changes..."
                      : "Broadcasting..."
                    : isEditing
                    ? "Save Changes"
                    : "Broadcast Notification"}
                </span>
              </Button>
            </div>
          </form>
        </Form>
      </AdminModal>
  )
}
