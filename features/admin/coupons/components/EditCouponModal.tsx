"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Form } from "@/components/ui/form"
import { UniInput } from "@/components/shared/UniInput"
import { UniSelect } from "@/components/shared/UniSelect"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import { Ticket, Loader2 } from "lucide-react"
import { Coupon, UpdateCouponPayload } from "../types/coupons.types"

const couponSchema = z.object({
  code: z
    .string()
    .min(2, "Code must be at least 2 characters")
    .max(30, "Code cannot exceed 30 characters")
    .regex(
      /^[A-Za-z0-9_-]+$/,
      "Code must contain only letters, numbers, hyphens or underscores"
    ),
  discountType: z.string().min(1, "Please select discount type"),
  discountValue: z.coerce
    .number()
    .positive("Discount value must be greater than 0"),
  applicableScope: z.string().min(1, "Please select applicable scope"),
  usageLimit: z.string().optional(),
  minOrderAmount: z.string().optional(),
  expiresAt: z.string().optional(),
  isActive: z.boolean().default(true),
})

type CouponFormData = z.infer<typeof couponSchema>

export interface EditCouponModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  coupon: Coupon | null
  onSubmitCoupon: (id: string, payload: UpdateCouponPayload) => Promise<void>
  isSubmitting?: boolean
}

const DISCOUNT_TYPE_OPTIONS = [
  { label: "Percentage (%)", value: "Percentage" },
  { label: "Fixed Amount (EGP)", value: "Fixed" },
]

const SCOPE_OPTIONS = [
  { label: "All Items / Plans", value: "All" },
  { label: "Courses", value: "Courses" },
  { label: "Subscriptions", value: "Subscriptions" },
  { label: "Bundles", value: "Bundles" },
]

export function EditCouponModal({
  open,
  onOpenChange,
  coupon,
  onSubmitCoupon,
  isSubmitting = false,
}: EditCouponModalProps) {
  const form = useForm<CouponFormData>({
    resolver: zodResolver(couponSchema) as any,
    defaultValues: {
      code: "",
      discountType: "Percentage",
      discountValue: 10,
      applicableScope: "All",
      usageLimit: "",
      minOrderAmount: "",
      expiresAt: "",
      isActive: true,
    },
  })

  React.useEffect(() => {
    if (open && coupon) {
      let formattedDate = ""
      if (coupon.expiresAt) {
        try {
          const d = new Date(coupon.expiresAt)
          if (!isNaN(d.getTime())) {
            formattedDate = d.toISOString().split("T")[0]
          }
        } catch {
          // ignore
        }
      }

      form.reset({
        code: coupon.code,
        discountType: coupon.discountType || "Percentage",
        discountValue: coupon.discountValue,
        applicableScope: coupon.applicableScope || "All",
        usageLimit: coupon.usageLimit ? String(coupon.usageLimit) : "",
        minOrderAmount: coupon.minOrderAmount
          ? String(coupon.minOrderAmount)
          : "",
        expiresAt: formattedDate,
        isActive: coupon.isActive ?? true,
      })
    }
  }, [open, coupon, form])

  const onSubmit = async (values: CouponFormData) => {
    if (!coupon) return
    await onSubmitCoupon(coupon.id, {
      code: values.code.trim().toUpperCase(),
      discountType: values.discountType,
      discountValue: Number(values.discountValue),
      applicableScope: values.applicableScope,
      usageLimit:
        values.usageLimit && values.usageLimit.trim()
          ? Number(values.usageLimit)
          : null,
      minOrderAmount:
        values.minOrderAmount && values.minOrderAmount.trim()
          ? Number(values.minOrderAmount)
          : null,
      expiresAt:
        values.expiresAt && values.expiresAt.trim()
          ? new Date(values.expiresAt).toISOString()
          : null,
      isActive: Boolean(values.isActive),
    })
  }

  return (
    <AdminModal
      open={open}
      onClose={() => onOpenChange(false)}
      disableClose={isSubmitting}
      maxWidth="max-w-xl"
      icon={<Ticket className="size-5" />}
      title="Edit Coupon"
      subtitle={`Update details for coupon: ${coupon?.code ?? ""}`}
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-4.5"
        >
          <UniInput
            control={form.control}
            name="code"
            label="Coupon Code"
            required
            placeholder="e.g. SUMMER25, PROMO2026"
            inputClassName="font-mono uppercase tracking-wider"
            helperText="Uppercase alphanumeric characters, numbers and dashes"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UniSelect
              control={form.control}
              name="discountType"
              label="Discount Type"
              required
              placeholder="Select Type"
              options={DISCOUNT_TYPE_OPTIONS}
            />

            <UniInput
              control={form.control}
              name="discountValue"
              label="Discount Value"
              required
              type="number"
              placeholder="e.g. 20"
              min={1}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UniSelect
              control={form.control}
              name="applicableScope"
              label="Applicable Scope"
              required
              placeholder="Select Scope"
              options={SCOPE_OPTIONS}
            />

            <UniInput
              control={form.control}
              name="expiresAt"
              label="Expiration Date (Optional)"
              type="date"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UniInput
              control={form.control}
              name="usageLimit"
              label="Max Usage Limit (Optional)"
              type="number"
              placeholder="e.g. 100 (empty for unlimited)"
              min={1}
            />

            <UniInput
              control={form.control}
              name="minOrderAmount"
              label="Min Order Amount (Optional)"
              type="number"
              placeholder="e.g. 50"
              min={0}
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50/70 border border-zinc-200/80">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-[#243B53]">
                Coupon Status
              </span>
              <span className="text-[11px] text-zinc-500">
                Enable or disable coupon redemption
              </span>
            </div>
            <Switch
              checked={Boolean(form.watch("isActive"))}
              onCheckedChange={(checked) => form.setValue("isActive", checked)}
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
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </form>
      </Form>
    </AdminModal>
  )
}
