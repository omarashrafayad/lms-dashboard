"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Scale, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Form } from "@/components/ui/form"
import { UniInput } from "@/components/shared/UniInput"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import {
  PrivacyPolicyItem,
  SavePrivacyPolicyPayload,
} from "../types/privacyPolicy.types"
import {
  privacyPolicyFormSchema,
  PrivacyPolicyFormData,
} from "../schema/privacyPolicy.schema"

export interface PrivacyPolicyFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  policy?: PrivacyPolicyItem | null
  onSubmit: (payload: SavePrivacyPolicyPayload) => Promise<void>
  isSubmitting?: boolean
}

function toDateInputValue(iso?: string | null): string {
  if (!iso) return ""
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  return d.toISOString().slice(0, 10)
}

export function PrivacyPolicyFormModal({
  open,
  onOpenChange,
  policy,
  onSubmit,
  isSubmitting = false,
}: PrivacyPolicyFormModalProps) {
  const isEditing = Boolean(policy)

  const form = useForm<PrivacyPolicyFormData>({
    resolver: zodResolver(privacyPolicyFormSchema) as any,
    defaultValues: {
      title: "",
      version: "1.0",
      order: 1,
      effectiveDate: "",
      summary: "",
      content: "",
      isPublished: true,
    },
  })

  React.useEffect(() => {
    if (!open) return

    if (policy) {
      form.reset({
        title: policy.title || "",
        version: policy.version || "",
        order: policy.order ?? 0,
        effectiveDate: toDateInputValue(policy.effectiveDate),
        summary: policy.summary || "",
        content: policy.content || "",
        isPublished: policy.isPublished ?? true,
      })
    } else {
      form.reset({
        title: "",
        version: "1.0",
        order: 1,
        effectiveDate: new Date().toISOString().slice(0, 10),
        summary: "",
        content: "",
        isPublished: true,
      })
    }
  }, [open, policy, form])

  const handleFormSubmit = async (values: PrivacyPolicyFormData) => {
    await onSubmit({
      title: values.title.trim(),
      version: values.version?.trim() || null,
      order: Number(values.order) || 0,
      effectiveDate: values.effectiveDate?.trim() || null,
      summary: values.summary?.trim() || null,
      content: values.content.trim(),
      isPublished: Boolean(values.isPublished),
    })
  }

  return (
    <AdminModal
      open={open}
      onClose={() => onOpenChange(false)}
      disableClose={isSubmitting}
      maxWidth="max-w-2xl"
      icon={<Scale className="size-5" />}
      title={isEditing ? "Edit Privacy Policy" : "Create Privacy Policy"}
      subtitle={
        isEditing
          ? "Update policy title, version, effective date, summary, legal content, or publish state."
          : "Draft and publish a new privacy policy document for your LMS platform."
      }
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleFormSubmit)}
          className="flex flex-col gap-4"
        >
          <UniInput
            control={form.control}
            name="title"
            label="Policy Title"
            required
            placeholder="e.g. Innovation LMS Privacy Policy"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <UniInput
              control={form.control}
              name="version"
              label="Version"
              placeholder="e.g. v1.0 or 2026.1"
            />

            <UniInput
              control={form.control}
              name="order"
              label="Display Order"
              type="number"
              min={0}
              placeholder="1"
            />

            <UniInput
              control={form.control}
              name="effectiveDate"
              label="Effective Date"
              type="date"
            />
          </div>

          <UniInput
            control={form.control}
            name="summary"
            label="Short Summary"
            placeholder="Brief overview of what this policy version covers..."
          />

          <UniInput
            control={form.control}
            name="content"
            label="Full Policy Content"
            required
            multiline
            rows={7}
            placeholder="Write the full privacy policy clauses, data protection terms, and user rights..."
          />

          <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-zinc-50/70 border border-zinc-200/80">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-[#243B53]">
                Publish Policy Immediately
              </span>
              <span className="text-[11px] text-zinc-500">
                Published policies are served via the latest active policy feed.
              </span>
            </div>
            <Switch
              checked={Boolean(form.watch("isPublished"))}
              onCheckedChange={(checked) =>
                form.setValue("isPublished", checked)
              }
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100 mt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className={ADMIN_MODAL_CANCEL_BTN}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className={ADMIN_MODAL_PRIMARY_BTN}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : isEditing ? (
                "Save Changes"
              ) : (
                "Create Policy"
              )}
            </Button>
          </div>
        </form>
      </Form>
    </AdminModal>
  )
}
