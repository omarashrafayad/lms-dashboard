import { z } from "zod"

export const newsFormSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters"),
  summary: z.string().optional(),
  content: z.string().trim().min(5, "Content must be at least 5 characters"),
  imageUrl: z.string().optional(),
  isPublished: z.boolean().default(true),
})

export type NewsFormData = z.infer<typeof newsFormSchema>
