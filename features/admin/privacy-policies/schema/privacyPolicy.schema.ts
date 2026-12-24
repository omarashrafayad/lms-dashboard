import { z } from "zod"

export const privacyPolicyFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Policy title must be at least 3 characters")
    .max(200, "Policy title must not exceed 200 characters"),
  version: z
    .string()
    .trim()
    .max(50, "Version must not exceed 50 characters")
    .optional()
    .or(z.literal("")),
  order: z.coerce
    .number()
    .int("Display order must be a whole number")
    .min(0, "Display order must be 0 or greater"),
  effectiveDate: z.string().optional().or(z.literal("")),
  summary: z
    .string()
    .trim()
    .max(500, "Summary must not exceed 500 characters")
    .optional()
    .or(z.literal("")),
  content: z
    .string()
    .trim()
    .min(10, "Policy content must be at least 10 characters"),
  isPublished: z.boolean().default(true),
})

export type PrivacyPolicyFormData = z.infer<typeof privacyPolicyFormSchema>
