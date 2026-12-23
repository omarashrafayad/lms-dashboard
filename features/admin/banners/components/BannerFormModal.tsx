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
import { Banner } from "../types/banner.types"
import { bannerSchema, BannerFormData } from "../schema/banner.schema"
import { Image as ImageIcon, UploadCloud, X, Loader2 } from "lucide-react"

export interface BannerFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  banner?: Banner | null
  onSubmit: (data: FormData) => Promise<void>
  isSubmitting?: boolean
}

export function BannerFormModal({
  open,
  onOpenChange,
  banner,
  onSubmit,
  isSubmitting = false,
}: BannerFormModalProps) {
  const isEditing = Boolean(banner)
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const form = useForm<BannerFormData>({
    resolver: zodResolver(bannerSchema) as any,
    defaultValues: {
      title: "",
      linkUrl: "",
      order: 0,
      isActive: true,
    },
  })

  React.useEffect(() => {
    if (open) {
      if (banner) {
        form.reset({
          title: banner.title || "",
          linkUrl: banner.linkUrl || "",
          order: banner.order ?? 0,
          isActive: banner.isActive ?? true,
        })
        if (banner.imageUrl) {
          const url =
            banner.imageUrl.startsWith("http://") ||
            banner.imageUrl.startsWith("https://")
              ? banner.imageUrl
              : `https://lmssiteapi.runasp.net${banner.imageUrl.startsWith("/") ? "" : "/"}${banner.imageUrl}`
          setPreviewUrl(url)
        } else {
          setPreviewUrl(
            `https://lmssiteapi.runasp.net/api/v1/content/banners/${banner.id}/image`
          )
        }
      } else {
        form.reset({
          title: "",
          linkUrl: "",
          order: 0,
          isActive: true,
        })
        setPreviewUrl(null)
      }
      setSelectedFile(null)
    }
  }, [open, banner, form])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveImage = () => {
    setSelectedFile(null)
    setPreviewUrl(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleFormSubmit = async (values: BannerFormData) => {
    const formData = new FormData()
    formData.append("Title", values.title.trim())
    formData.append("LinkUrl", values.linkUrl ? values.linkUrl.trim() : "")
    formData.append("Order", String(values.order ?? 0))
    formData.append("IsActive", String(values.isActive ?? true))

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
      maxWidth="max-w-xl"
      icon={<ImageIcon className="size-5" />}
      title={isEditing ? "Edit Banner" : "Create New Banner"}
      subtitle={
        isEditing
          ? "Update banner details, ordering, or replace the graphic."
          : "Upload a new promotional banner with optional link and display order."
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
            label="Banner Title"
            required
            placeholder="e.g. Summer School Special Offer 50% Off"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <UniInput
              control={form.control}
              name="linkUrl"
              label="Destination Link (Optional)"
              placeholder="e.g. https://... or /academic/courses"
              helperText="URL where users will be redirected"
              className="sm:col-span-2"
            />

            <UniInput
              control={form.control}
              name="order"
              label="Display Order"
              type="number"
              placeholder="0"
              min={0}
              helperText="Lower appears first"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#243B53]">
              Banner Graphic{" "}
              {isEditing ? (
                <span className="font-normal text-zinc-400">
                  (Leave unchanged to keep current)
                </span>
              ) : (
                <span className="text-rose-500">*</span>
              )}
            </label>

            {previewUrl ? (
              <div className="relative w-full h-44 rounded-2xl border border-zinc-200 overflow-hidden bg-zinc-50 group">
                <Image
                  src={previewUrl}
                  alt="Preview"
                  fill
                  sizes="(max-width: 768px) 100vw, 576px"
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
                className="w-full h-36 rounded-2xl border-2 border-dashed border-zinc-200 hover:border-[#F59E0B] bg-zinc-50/60 hover:bg-amber-50/20 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer p-4"
              >
                <div className="size-10 rounded-full bg-white shadow-2xs border border-zinc-200/80 flex items-center justify-center">
                  <UploadCloud className="size-5 text-[#F59E0B]" />
                </div>
                <div className="text-center">
                  <span className="text-xs font-semibold text-[#243B53] block">
                    Click to upload banner image
                  </span>
                  <span className="text-[11px] text-zinc-400">
                    PNG, JPG, or WebP (recommended 1200x400px)
                  </span>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50/70 border border-zinc-200/80">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-[#243B53]">
                Visible to Students
              </span>
              <span className="text-[11px] text-zinc-500">
                Active banners will be rendered in the student portal homepage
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
              ) : isEditing ? (
                "Update Banner"
              ) : (
                "Create Banner"
              )}
            </Button>
          </div>
        </form>
      </Form>
    </AdminModal>
  )
}
