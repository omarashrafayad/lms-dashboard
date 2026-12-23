"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Plus, Trash2, Layers, Loader2 } from "lucide-react"
import { SubscriptionPlan, CreatePlanPayload } from "../../types/subscriptions.types"
import { createPlanSchema, CreatePlanFormData } from "../../schema/subscription.schema"
import { Button } from "@/components/ui/button"
import { UniInput } from "@/components/shared/UniInput"
import { UniSelect } from "@/components/shared/UniSelect"
import { Form } from "@/components/ui/form"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import { toast } from "sonner"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"

interface CreatePlanModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (planData: CreatePlanPayload) => Promise<void> | void
  initialPlan?: SubscriptionPlan | null
}

const TIER_OPTIONS = [
  { label: "Starter", value: "Starter" },
  { label: "Standard", value: "Standard" },
  { label: "Premium", value: "Premium" },
  { label: "VIP", value: "VIP" },
]

export function CreatePlanModal({
  isOpen,
  onClose,
  onSave,
  initialPlan,
}: CreatePlanModalProps) {
  const [featuresList, setFeaturesList] = React.useState<string[]>([])
  const [newFeatureText, setNewFeatureText] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const form = useForm({
    resolver: zodResolver(createPlanSchema),
    defaultValues: {
      name: "",
      tier: "Standard",
      tagline: "",
      targetGradeLevel: "All Grades",
      gradeScope: "All Stages",
      monthlyPrice: 750,
      annualPrice: 7200,
      badgeLabel: "",
      liveSessionsPerMonth: 8,
      examAccess: "Unlimited",
      supportLevel: "Priority",
      features: [] as string[],
    },
  })

  React.useEffect(() => {
    if (initialPlan) {
      form.reset({
        name: initialPlan.name || "",
        tier: initialPlan.tier || "Standard",
        tagline: initialPlan.tagline || "",
        targetGradeLevel:
          initialPlan.targetGradeLevel || initialPlan.targetGrade || "All Grades",
        gradeScope: initialPlan.gradeScope || "All Stages",
        monthlyPrice: initialPlan.monthlyPrice ?? initialPlan.priceMonthly ?? 750,
        annualPrice: initialPlan.annualPrice ?? initialPlan.priceAnnually ?? 7200,
        badgeLabel: initialPlan.badgeLabel || initialPlan.badge || "",
        liveSessionsPerMonth:
          initialPlan.liveSessionsPerMonth ??
          initialPlan.limits?.liveSessionsPerMonth ??
          8,
        examAccess: initialPlan.examAccess || "Unlimited",
        supportLevel: initialPlan.supportLevel || "Priority",
        features: initialPlan.features?.map((f) => f.label || f.text || "") || [],
      })
      const feats = initialPlan.features
        ?.map((f) => f.label || f.text || "")
        .filter(Boolean) as string[]
      setFeaturesList(
        feats && feats.length > 0
          ? feats
          : [
              "All Enrolled Term Subjects Included",
              "8 Group Live Sessions / mo",
              "Unlimited Recorded Video Library & Notes",
            ]
      )
    } else {
      form.reset({
        name: "",
        tier: "Standard",
        tagline: "",
        targetGradeLevel: "All Grades",
        gradeScope: "All Stages",
        monthlyPrice: 750,
        annualPrice: 7200,
        badgeLabel: "",
        liveSessionsPerMonth: 8,
        examAccess: "Unlimited",
        supportLevel: "Priority",
        features: [],
      })
      setFeaturesList([
        "All Enrolled Term Subjects Included",
        "8 Group Live Sessions / mo",
        "Unlimited Recorded Video Library & Notes",
      ])
    }
  }, [initialPlan, isOpen, form])

  const handleAddFeature = () => {
    if (!newFeatureText.trim()) return
    setFeaturesList((prev) => [...prev, newFeatureText.trim()])
    setNewFeatureText("")
  }

  const handleRemoveFeature = (index: number) => {
    setFeaturesList((prev) => prev.filter((_, i) => i !== index))
  }

  const onSubmit = async (data: CreatePlanFormData) => {
    try {
      setIsSubmitting(true)
      await onSave({
        ...data,
        features: featuresList,
      })
      onClose()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AdminModal
      open={isOpen}
      onClose={onClose}
      disableClose={isSubmitting}
      maxWidth="max-w-2xl"
      icon={<Layers className="size-5" />}
      title={
        initialPlan
          ? "Edit Subscription Plan"
          : "Create New Subscription Plan"
      }
      subtitle="Set pricing, target grades, limits, and learning perks for students."
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit as any)}
          className="flex flex-col gap-4.5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UniInput
              control={form.control as any}
              name="name"
              label="Plan Name"
              placeholder="e.g. Standard Scholar Plan"
              required
            />

            <UniSelect
              control={form.control as any}
              name="tier"
              label="Tier"
              options={TIER_OPTIONS}
              placeholder="Select tier"
              required
            />
          </div>

          <UniInput
            control={form.control as any}
            name="tagline"
            label="Tagline / Short Pitch"
            placeholder="e.g. All-around academic package for term mastery"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <UniInput
              control={form.control as any}
              name="monthlyPrice"
              label="Monthly Price (EGP)"
              type="number"
              placeholder="750"
              required
            />

            <UniInput
              control={form.control as any}
              name="annualPrice"
              label="Annual Price (EGP)"
              type="number"
              placeholder="7200"
              required
            />

            <UniInput
              control={form.control as any}
              name="badgeLabel"
              label="Badge Label (Optional)"
              placeholder="e.g. Most Popular"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UniInput
              control={form.control as any}
              name="targetGradeLevel"
              label="Target Grade Level"
              placeholder="e.g. Secondary 1 - 3"
            />

            <UniInput
              control={form.control as any}
              name="liveSessionsPerMonth"
              label="Live Sessions / Month"
              type="number"
              placeholder="8"
            />
          </div>

          {!initialPlan && (
            <div className="flex flex-col gap-2 pt-2 border-t border-zinc-100">
              <label className="text-xs font-semibold text-[#243B53]">
                Plan Perks & Included Features
              </label>

              <div className="flex items-center gap-2">
                <UniInput
                  placeholder="e.g. Direct Teacher Chat Access"
                  value={newFeatureText}
                  onValueChange={setNewFeatureText}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      handleAddFeature()
                    }
                  }}
                  className="flex-1"
                />
                <Button
                  type="button"
                  onClick={handleAddFeature}
                  variant="outline"
                  className="h-10 px-3.5 rounded-xl text-xs gap-1 cursor-pointer shrink-0 border-zinc-200 text-[#243B53]"
                >
                  <Plus className="size-3.5" />
                  <span>Add</span>
                </Button>
              </div>

              <div className="flex flex-col gap-1.5 mt-1 max-h-44 overflow-y-auto">
                {featuresList.map((f, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 px-3 rounded-xl bg-zinc-50 border border-zinc-200/80 text-xs text-[#243B53] font-medium"
                  >
                    <span>{f}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFeature(idx)}
                      className="size-6 text-zinc-400 hover:text-rose-600 flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100 mt-1">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={onClose}
              className={ADMIN_MODAL_CANCEL_BTN}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className={ADMIN_MODAL_PRIMARY_BTN}
            >
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              <span>{initialPlan ? "Save Changes" : "Create Plan"}</span>
            </Button>
          </div>
        </form>
      </Form>
    </AdminModal>
  )
}
