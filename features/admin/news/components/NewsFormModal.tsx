"use client"

import * as React from "react"
import Image from "next/image"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Form } from "@/components/ui/form"
import { UniInput } from "@/components/shared/UniInput"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import { NewsItem } from "../types/news.types"
import { newsFormSchema, NewsFormData } from "../schema/news.schema"
import { resolveNewsImageUrl } from "../api/newsApi"
import { Newspaper, UploadCloud, X, Loader2 } from "lucide-react"

export interface NewsFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  news?: NewsItem | null
  onSubmit: (formData: FormData) => Promise<void>
  isSubmitting?: boolean
}

export function NewsFormModal({
  open,
  onOpenChange,
  news,
  onSubmit,
  isSubmitting = false,
}: NewsFormModalProps) {
  const isEditing = Boolean(news)
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null)
  const [previewFailed, setPreviewFailed] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const form = useForm<NewsFormData>({
    resolver: zodResolver(newsFormSchema) as any,
    defaultValues: {
      title: "",
      summary: "",
      content: "",
      imageUrl: "",
      isPublished: true,
    },
  })

  React.useEffect(() => {
    if (!open) return

    if (news) {
      form.reset({
        title: news.title || "",
        summary: news.summary || "",
        content: news.content || "",
        imageUrl: news.imageUrl || "",
        isPublished: news.isPublished ?? true,
      })
      setPreviewUrl(resolveNewsImageUrl(news.id, news.imageUrl))
      setPreviewFailed(false)
    } else {
      form.reset({
        title: "",
        summary: "",
        content: "",
        imageUrl: "",
        isPublished: true,
      })
      setPreviewUrl(null)
      setPreviewFailed(false)
    }
    setSelectedFile(null)
  }, [open, news, form])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setSelectedFile(file)
    setPreviewFailed(false)
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveImage = () => {
    setSelectedFile(null)
    setPreviewUrl(null)
    setPreviewFailed(false)
    form.setValue("imageUrl", "")
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleFormSubmit = async (values: NewsFormData) => {
    const formData = new FormData()
    formData.append("Title", values.title.trim())
    formData.append("Summary", values.summary ? values.summary.trim() : "")
    formData.append("Content", values.content.trim())
    if (values.imageUrl && values.imageUrl.trim()) {
      formData.append("ImageUrl", values.imageUrl.trim())
    }
    formData.append("IsPublished", String(Boolean(values.isPublished)))
    if (selectedFile) {
      formData.append("image", selectedFile)
    }

    await onSubmit(formData)
  }

  return (
    <AdminModal
      open={open}
      onClose={() => onOpenChange(false)}
      disableClose={isSubmitting}
      maxWidth="max-w-2xl"
      icon={<Newspaper className="size-5" />}
      title={isEditing ? "Edit News Article" : "Create News Article"}
      subtitle={
        isEditing
          ? "Update the article headline, summary, body content, cover image, or publish status."
          : "Publish a new announcement or news update with an optional cover image."
      }
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleFormSubmit)}
          className="flex flex-col gap-4.5"
        >
          <UniInput
            control={form.control}
            name="title"
            label="Article Title"
            required
            placeholder="e.g. Term 2 Final Exam Schedule Announced"
          />

          <UniInput
            control={form.control}
            name="summary"
            label="Short Summary"
            placeholder="Brief 1-2 line overview shown on news cards..."
          />

          <UniInput
            control={form.control}
            name="content"
            label="Full Article Content"
            required
            multiline
            rows={5}
            placeholder="Write the full announcement details here..."
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#243B53]">
              Cover Image{" "}
              <span className="font-normal text-zinc-400">
                {isEditing
                  ? "(Optional — leave unchanged to keep current)"
                  : "(Optional)"}
              </span>
            </label>

            {previewUrl && !previewFailed ? (
              <div className="relative w-full h-44 rounded-2xl border border-zinc-200 overflow-hidden bg-[#243B53]/5 group">
                <Image
                  src={previewUrl}
                  alt="News cover preview"
                  fill
                  sizes="(max-width: 768px) 100vw, 640px"
                  onError={() => setPreviewFailed(true)}
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-[#1E3A54]/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-amber-50 text-xs font-semibold text-[#243B53] transition-colors cursor-pointer"
                  >
                    Change Image
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="p-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition-colors cursor-pointer"
                    title="Remove image"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-36 rounded-2xl border-2 border-dashed border-zinc-200 hover:border-[#F59E0B] bg-zinc-50/70 hover:bg-amber-50/25 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer p-4"
              >
                <div className="size-10 rounded-full bg-white shadow-2xs border border-zinc-200/80 flex items-center justify-center">
                  <UploadCloud className="size-5 text-[#F59E0B]" />
                </div>
                <div className="text-center">
                  <span className="text-xs font-semibold text-[#243B53] block">
                    Click to upload cover image
                  </span>
                  <span className="text-[11px] text-zinc-400">
                    JPG, PNG, or WebP (recommended 1200×630px)
                  </span>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          <UniInput
            control={form.control}
            name="imageUrl"
            label="Or External Image URL (Optional)"
            placeholder="https://example.com/news-cover.jpg"
          />

          <div className="flex items-center justify-between p-4 rounded-xl bg-zinc-50/70 border border-zinc-200/80">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-[#243B53]">
                Publish Article Immediately
              </span>
              <span className="text-[11px] text-zinc-500">
                Published articles appear immediately in the Student Portal &
                latest feed.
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
                "Create Article"
              )}
            </Button>
          </div>
        </form>
      </Form>
    </AdminModal>
  )
}
