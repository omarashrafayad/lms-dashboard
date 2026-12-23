"use client"

import * as React from "react"
import { FileText, Loader2, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { UniInput } from "@/components/shared/UniInput"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import { useUploadPdf } from "../../hooks/useCurriculum"
import { toast } from "sonner"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"

export interface AddPdfModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  lessonId?: string
  onSavePdf?: (pdf: { title: string; size: string; offlineAvailable: boolean }) => void
}

export function AddPdfModal({
  open,
  onOpenChange,
  lessonId,
  onSavePdf,
}: AddPdfModalProps) {
  const [title, setTitle] = React.useState("")
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null)
  const [bookImage, setBookImage] = React.useState<File | null>(null)
  const [isOfflineAvailable, setIsOfflineAvailable] = React.useState(true)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const bookImageInputRef = React.useRef<HTMLInputElement>(null)
  const uploadPdfMutation = useUploadPdf()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setSelectedFile(file)
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ""))
      }
    }
  }

  const handleBookImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image")
      e.target.value = ""
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must not exceed 5 MB")
      e.target.value = ""
      return
    }

    setBookImage(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      toast.error("Please provide a title for the PDF")
      return
    }
    if (!selectedFile) {
      toast.error("Please select a PDF file")
      return
    }

    try {
      if (lessonId) {
        await uploadPdfMutation.mutateAsync({
          lessonId,
          title: title.trim(),
          fileSize: selectedFile.size,
          bookImage,
          isOfflineAvailable,
          file: selectedFile,
        })
        toast.success("PDF uploaded successfully!")
      }

      onSavePdf?.({
        title: title.trim(),
        size: `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB`,
        offlineAvailable: isOfflineAvailable,
      })

      setTitle("")
      setSelectedFile(null)
      setBookImage(null)
      onOpenChange(false)
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  return (
    <AdminModal
      open={open}
      onClose={() => onOpenChange(false)}
      disableClose={uploadPdfMutation.isPending}
      maxWidth="max-w-lg"
      icon={<FileText className="size-5" />}
      title="Add PDF Document"
      subtitle="Choose a PDF file and optional cover image to attach to this lesson."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <UniInput
          label="PDF Title"
          value={title}
          onValueChange={setTitle}
          placeholder="e.g. Introduction to Fractions"
          required
          autoFocus
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-[#243B53]">
            PDF File <span className="text-rose-500">*</span>
          </label>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="application/pdf"
            className="hidden"
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            className="rounded-2xl border border-dashed border-zinc-300 hover:border-[#F59E0B]/70 bg-zinc-50/30 hover:bg-amber-50/20 p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors text-center"
          >
            <div className="size-10 rounded-full bg-amber-50 text-[#F59E0B] flex items-center justify-center shadow-2xs">
              <FileText className="size-5" />
            </div>
            <div className="text-xs font-semibold text-[#243B53]">
              {selectedFile
                ? selectedFile.name
                : "Drag & drop a PDF here, or click to browse."}
            </div>
            <span className="text-[11px] text-zinc-400">
              {selectedFile
                ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`
                : "PDF up to 50MB"}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-[#243B53]">
            Book Image <span className="text-rose-500">*</span>
          </label>
          <input
            type="file"
            ref={bookImageInputRef}
            onChange={handleBookImageChange}
            accept="image/*"
            className="hidden"
          />
          <div
            onClick={() => bookImageInputRef.current?.click()}
            className="rounded-2xl border border-dashed border-zinc-300 hover:border-[#F59E0B]/70 bg-zinc-50/30 hover:bg-amber-50/20 p-5 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors text-center"
          >
            <div className="size-10 rounded-full bg-amber-50 text-[#F59E0B] flex items-center justify-center">
              <Upload className="size-5" />
            </div>
            <div className="text-xs font-semibold text-[#243B53]">
              {bookImage ? bookImage.name : "Click to upload book image"}
            </div>
            <span className="text-[11px] text-zinc-400">
              {bookImage
                ? `${(bookImage.size / (1024 * 1024)).toFixed(2)} MB`
                : "PNG, JPG, WEBP (up to 5MB)"}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between p-3.5 px-4 rounded-xl border border-zinc-200/80 bg-zinc-50/40">
          <div className="flex flex-col pr-4">
            <span className="text-xs font-semibold text-[#243B53]">
              Offline Available
            </span>
            <span className="text-[11px] text-zinc-400">
              Allow students to view and download this PDF offline
            </span>
          </div>
          <Switch
            checked={isOfflineAvailable}
            onCheckedChange={setIsOfflineAvailable}
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100 mt-1">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className={ADMIN_MODAL_CANCEL_BTN}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={uploadPdfMutation.isPending}
            className={ADMIN_MODAL_PRIMARY_BTN}
          >
            {uploadPdfMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <Upload className="size-4" />
                <span>Add PDF</span>
              </>
            )}
          </Button>
        </div>
      </form>
    </AdminModal>
  )
}
