"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { UniInput } from "@/components/shared/UniInput"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import { Loader2, Video } from "lucide-react"
import { LessonVideo } from "../../types/curriculum.types"
import { useUpdateVideo, useVideoById } from "../../hooks/useCurriculum"
import { toast } from "sonner"

export interface EditVideoModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  video?: (LessonVideo & { isOfflineAvailable?: boolean; isFree?: boolean; isPremium?: boolean }) | null
  videoId?: string
  onSave?: (videoId: string, newTitle: string) => void
  lessonId?: string
}

export function EditVideoModal({
  open,
  onOpenChange,
  video,
  videoId,
  onSave,
  lessonId,
}: EditVideoModalProps) {
  const activeVideoId = videoId || video?.id
  const { data: serverVideo, isLoading: isLoadingVideo } = useVideoById(
    open && activeVideoId ? activeVideoId : undefined
  )
  const updateVideoMutation = useUpdateVideo()

  const [title, setTitle] = React.useState("")
  const [order, setOrder] = React.useState<number>(1)
  const [isFree, setIsFree] = React.useState<boolean>(false)
  const [isOfflineAvailable, setIsOfflineAvailable] = React.useState<boolean>(true)

  React.useEffect(() => {
    const current: any = serverVideo || video
    if (current) {
      setTitle(current.title || "")
      setOrder(current.order ?? 1)
      setIsFree(current.access === "Free" || !!current.isFree)
      setIsOfflineAvailable(
        current.offlineAvailable ?? current.isOfflineAvailable ?? true
      )
    }
  }, [serverVideo, video, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !activeVideoId) return

    try {
      if (lessonId) {
        await updateVideoMutation.mutateAsync({
          videoId: activeVideoId,
          lessonId,
          data: {
            title: title.trim(),
            order: Number(order) || 1,
            isFree,
            isPremium: !isFree,
            isOfflineAvailable,
          },
        })
        toast.success("Video updated successfully!")
      }
      onSave?.(activeVideoId, title.trim())
      onOpenChange(false)
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to update video")
    }
  }

  return (
    <AdminModal
      open={open}
      onClose={() => onOpenChange(false)}
      disableClose={updateVideoMutation.isPending}
      maxWidth="max-w-md"
      icon={<Video className="size-5" />}
      title="Edit Video"
      subtitle="Update video details, order, and access properties."
    >
      {isLoadingVideo ? (
        <div className="py-10 flex flex-col items-center justify-center gap-2">
          <Loader2 className="size-6 text-[#F59E0B] animate-spin" />
          <span className="text-xs text-zinc-500">Loading video details...</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <UniInput
            label="Video Title"
            value={title}
            onValueChange={setTitle}
            placeholder="Enter video title"
            required
            autoFocus
          />

          <UniInput
            label="Sort Order"
            type="number"
            min={1}
            value={order}
            onValueChange={(v) => setOrder(Number(v) || 1)}
          />

          <div className="flex items-center justify-between p-3.5 rounded-xl border border-zinc-200/80 bg-zinc-50/40">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-[#243B53]">
                Free Access
              </span>
              <span className="text-[11px] text-zinc-400">
                If enabled, students on free plan can watch this video.
              </span>
            </div>
            <Switch checked={isFree} onCheckedChange={setIsFree} />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl border border-zinc-200/80 bg-zinc-50/40">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-[#243B53]">
                Offline Download
              </span>
              <span className="text-[11px] text-zinc-400">
                Allow students to download this video for offline viewing.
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
              disabled={updateVideoMutation.isPending}
              className={ADMIN_MODAL_PRIMARY_BTN}
            >
              {updateVideoMutation.isPending && (
                <Loader2 className="size-4 animate-spin" />
              )}
              <span>Save Changes</span>
            </Button>
          </div>
        </form>
      )}
    </AdminModal>
  )
}
