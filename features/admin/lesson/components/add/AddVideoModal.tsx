"use client"

import * as React from "react"
import { UploadCloud, Film, Video } from "lucide-react"
import { VideoContentItem } from "../../types/lesson.types"
import { UniInput } from "@/components/shared/UniInput"
import { Switch } from "@/components/ui/switch"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"

export interface AddVideoModalProps {
  isOpen: boolean
  onClose: () => void
  onAddVideo: (video: VideoContentItem) => void
  existingVideosCount: number
}

export function AddVideoModal({
  isOpen,
  onClose,
  onAddVideo,
  existingVideosCount,
}: AddVideoModalProps) {
  const nextNumber = existingVideosCount + 1
  const [title, setTitle] = React.useState(`Video ${nextNumber}`)
  const [duration, setDuration] = React.useState("00:00")
  const [offlineDownload, setOfflineDownload] = React.useState(false)
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (isOpen) {
      setTitle(`Video ${nextNumber}`)
      setDuration("00:00")
      setOfflineDownload(false)
      setSelectedFile(null)
    }
  }, [isOpen, nextNumber])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setSelectedFile(file)
      if (!title || title === `Video ${nextNumber}`) {
        setTitle(file.name.replace(/\.[^/.]+$/, ""))
      }
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const videoTitle = title.trim() || `Video ${nextNumber}`
    const access: "Free" | "Premium" =
      existingVideosCount === 0 ? "Free" : "Premium"

    const newVideo: VideoContentItem = {
      id: `vid-${Date.now()}`,
      order: nextNumber,
      title: videoTitle,
      duration: duration.trim() || "05:00",
      access,
      offlineAvailable: offlineDownload,
      file: selectedFile,
      fileName: selectedFile?.name,
    }

    onAddVideo(newVideo)
    onClose()
  }

  return (
    <AdminModal
      open={isOpen}
      onClose={onClose}
      maxWidth="max-w-md"
      icon={<Video className="size-5" />}
      title="Add Video"
      subtitle="Provide video details. Upload happens when the lesson is saved."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4.5">
        <UniInput
          label="Video Title"
          value={title}
          onValueChange={setTitle}
          placeholder="e.g. Video 2"
          required
          autoFocus
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-[#243B53]">
            Video File
          </label>
          <input
            type="file"
            ref={fileInputRef}
            accept="video/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            className="w-full h-28 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50/40 hover:border-[#F59E0B]/70 hover:bg-amber-50/20 p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors group"
          >
            {selectedFile ? (
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200/70">
                <Film className="size-4" />
                <span className="truncate max-w-[260px]">
                  {selectedFile.name}
                </span>
              </div>
            ) : (
              <>
                <UploadCloud className="size-5 text-zinc-400 group-hover:text-[#F59E0B] transition-colors" />
                <span className="text-xs text-zinc-500 font-medium group-hover:text-[#243B53] transition-colors">
                  Click to upload video file
                </span>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <UniInput
            label="Duration"
            value={duration}
            onValueChange={setDuration}
            placeholder="00:00"
          />

          <div className="rounded-xl border border-zinc-200/80 px-3.5 h-10 flex items-center justify-between bg-zinc-50/40">
            <span className="text-xs font-semibold text-[#243B53]">
              Offline Download
            </span>
            <Switch
              checked={offlineDownload}
              onCheckedChange={setOfflineDownload}
            />
          </div>
        </div>

        <p className="text-[11px] text-zinc-400 leading-relaxed -mt-1">
          Access type is set automatically: first video Free, all others Premium.
        </p>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100 mt-1">
          <button
            type="button"
            onClick={onClose}
            className={ADMIN_MODAL_CANCEL_BTN}
          >
            Cancel
          </button>

          <button type="submit" className={ADMIN_MODAL_PRIMARY_BTN}>
            Add Video
          </button>
        </div>
      </form>
    </AdminModal>
  )
}
