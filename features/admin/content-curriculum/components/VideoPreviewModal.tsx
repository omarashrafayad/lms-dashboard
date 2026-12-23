"use client"

import * as React from "react"
import { ContentVideoItem } from "../types/contentCurriculum.types"
import { Video, ExternalLink } from "lucide-react"
import { AdminModal } from "@/components/shared/AdminModal"

export interface VideoPreviewModalProps {
  video: ContentVideoItem | null
  open: boolean
  onClose: () => void
}

export function VideoPreviewModal({
  video,
  open,
  onClose,
}: VideoPreviewModalProps) {
  if (!video) return null

  return (
    <AdminModal
      open={open}
      onClose={onClose}
      maxWidth="max-w-3xl"
      icon={<Video className="size-5" />}
      title={video.title || "Video Preview"}
      subtitle={`Lesson: ${video.lessonName || "Unassigned"} · Duration: ${video.duration} min`}
    >
      <div className="flex flex-col gap-4">
        <div className="w-full aspect-video rounded-2xl overflow-hidden bg-[#1E3A54] flex items-center justify-center border border-zinc-200">
          {video.fileUrl ? (
            <video
              src={video.fileUrl}
              controls
              autoPlay
              className="w-full h-full object-contain"
            >
              Your browser does not support the video tag.
            </video>
          ) : (
            <div className="text-slate-300 text-xs">
              No video stream URL available
            </div>
          )}
        </div>

        {video.fileUrl && (
          <div className="flex items-center justify-between text-xs text-zinc-500 pt-3 border-t border-zinc-100">
            <span>Video Source Available</span>
            <a
              href={video.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#F59E0B] font-semibold hover:underline flex items-center gap-1"
            >
              <span>Open Direct Link</span>
              <ExternalLink className="size-3.5" />
            </a>
          </div>
        )}
      </div>
    </AdminModal>
  )
}
