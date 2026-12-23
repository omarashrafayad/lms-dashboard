"use client"

import * as React from "react"
import Image from "next/image"
import { Upload, Copy, Check, Loader2, Image as ImageIcon } from "lucide-react"
import { toast } from "sonner"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import { useUploadLandingMedia } from "../hooks/useLandingCms"
import { getLandingMediaUrl } from "../api/landingCmsApi"

interface UploadedMediaItem {
  name: string
  path: string
  previewUrl: string
}

export function MediaManager() {
  const uploadMut = useUploadLandingMedia()
  const [uploads, setUploads] = React.useState<UploadedMediaItem[]>([])
  const [copiedPath, setCopiedPath] = React.useState<string | null>(null)

  const handleUpload = async (file?: File) => {
    if (!file) return
    try {
      const res = await uploadMut.mutateAsync(file)
      const path = res?.path || res?.url || res?.imageUrl || ""
      const previewUrl = getLandingMediaUrl(path)
      setUploads((prev) => [{ name: file.name, path, previewUrl }, ...prev])
      toast.success("Media uploaded successfully!")
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedPath(text)
      toast.success("Copied path to clipboard")
      setTimeout(() => setCopiedPath(null), 2000)
    } catch {
      toast.error("Failed to copy")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="p-8 rounded-3xl bg-white border-2 border-dashed border-zinc-200 hover:border-brand-orange transition-colors flex flex-col items-center justify-center text-center gap-3">
        <div className="size-14 rounded-2xl bg-amber-50 text-brand-orange border border-amber-200/70 flex items-center justify-center">
          {uploadMut.isPending ? (
            <Loader2 className="size-6 animate-spin" />
          ) : (
            <Upload className="size-6" />
          )}
        </div>
        <div>
          <h3 className="text-base font-extrabold text-zinc-900">
            Upload Landing Page Media
          </h3>
          <p className="text-xs text-zinc-500 mt-1">
            Upload logos, hero photography, or banners via{" "}
            <code className="text-[11px] bg-zinc-100 px-1.5 py-0.5 rounded">
              POST /api/v1/landing/media
            </code>
          </p>
        </div>
        <label className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white text-xs font-bold shadow-sm cursor-pointer">
          <ImageIcon className="size-4" />
          <span>{uploadMut.isPending ? "Uploading..." : "Choose File"}</span>
          <input
            type="file"
            accept="image/*"
            disabled={uploadMut.isPending}
            className="hidden"
            onChange={(e) => handleUpload(e.target.files?.[0])}
          />
        </label>
      </div>

      {uploads.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {uploads.map((item, idx) => (
            <div
              key={`${item.path}-${idx}`}
              className="rounded-3xl bg-white border border-zinc-200/80 overflow-hidden shadow-2xs flex flex-col"
            >
              <div className="relative h-40 bg-zinc-100 overflow-hidden">
                {item.previewUrl && (
                  <Image
                    src={item.previewUrl}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 400px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-zinc-900 truncate">
                    {item.name}
                  </p>
                  <p className="text-[10px] text-zinc-400 truncate">
                    {item.path}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(item.path)}
                  className="p-2 rounded-xl bg-zinc-100 hover:bg-amber-50 text-zinc-600 hover:text-brand-orange cursor-pointer shrink-0"
                  title="Copy path"
                >
                  {copiedPath === item.path ? (
                    <Check className="size-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
