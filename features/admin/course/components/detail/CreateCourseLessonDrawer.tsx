"use client"

import * as React from "react"
import { UploadCloud, FileVideo, BookOpen } from "lucide-react"
import { toast } from "sonner"
import { CourseLessonItem } from "../../types/course.types"
import { UniInput } from "@/components/shared/UniInput"
import { Switch } from "@/components/ui/switch"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"

export interface CreateCourseLessonDrawerProps {
  isOpen: boolean
  onClose: () => void
  onAddLesson: (lesson: CourseLessonItem) => void
  totalExistingLessons: number
}

export function CreateCourseLessonDrawer({
  isOpen,
  onClose,
  onAddLesson,
  totalExistingLessons,
}: CreateCourseLessonDrawerProps) {
  const [title, setTitle] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [offlineAvailable, setOfflineAvailable] = React.useState(false)
  const [videoFile, setVideoFile] = React.useState<File | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setVideoFile(e.target.files[0])
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      toast.error("Please enter a lesson title")
      return
    }

    const newLesson: CourseLessonItem = {
      id: `lesson-custom-${Date.now()}`,
      order: totalExistingLessons + 1,
      title: title.trim(),
      type: "Video",
      duration: "25 min",
      offlineAvailable,
      description: description.trim(),
    }

    onAddLesson(newLesson)
    toast.success("Course lesson created successfully")
    setTitle("")
    setDescription("")
    setOfflineAvailable(false)
    setVideoFile(null)
    onClose()
  }

  return (
    <AdminModal
      open={isOpen}
      onClose={onClose}
      maxWidth="max-w-xl"
      icon={<BookOpen className="size-5" />}
      title="Create Course Lesson"
      subtitle="Create a dedicated lesson available specifically inside this course."
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className={ADMIN_MODAL_CANCEL_BTN}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="create-course-lesson-form"
            className={ADMIN_MODAL_PRIMARY_BTN}
          >
            Create Lesson
          </button>
        </>
      }
    >
      <form
        id="create-course-lesson-form"
        onSubmit={handleSubmit}
        className="flex flex-col gap-4.5"
      >
        <UniInput
          label="Lesson Title"
          value={title}
          onValueChange={setTitle}
          placeholder="e.g. Introduction to Fractions"
          required
          autoFocus
        />

        <UniInput
          label="Short Description (Optional)"
          multiline
          rows={3}
          value={description}
          onValueChange={setDescription}
          placeholder="Briefly describe what this lesson covers..."
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-[#243B53]">
            Video Upload
          </label>
          <input
            type="file"
            ref={fileInputRef}
            accept="video/mp4,video/quicktime"
            onChange={handleFileChange}
            className="hidden"
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            className="w-full rounded-2xl border border-dashed border-zinc-300 bg-zinc-50/40 hover:border-[#F59E0B]/70 hover:bg-amber-50/20 p-6 flex flex-col items-center justify-center gap-2.5 cursor-pointer transition-colors text-center"
          >
            {videoFile ? (
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                <FileVideo className="size-4" />
                <span>{videoFile.name}</span>
              </div>
            ) : (
              <>
                <div className="size-11 rounded-full bg-amber-50 text-[#F59E0B] flex items-center justify-center shrink-0">
                  <UploadCloud className="size-5 stroke-[2]" />
                </div>
                <span className="text-xs font-semibold text-[#243B53]">
                  Drag & drop a video here
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    fileInputRef.current?.click()
                  }}
                  className="h-8 px-4 rounded-xl border border-zinc-200 bg-white text-xs font-semibold text-[#243B53] hover:bg-zinc-50 transition-colors shadow-2xs cursor-pointer"
                >
                  Browse Files
                </button>
                <span className="text-[11px] text-zinc-400">
                  Supported formats: MP4 / MOV · Maximum size: 2GB
                </span>
              </>
            )}
          </div>
        </div>

        <div className="p-3.5 px-4 rounded-xl border border-zinc-200/80 bg-zinc-50/40 flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-[#243B53]">
              Offline Available
            </span>
            <span className="text-[11px] text-zinc-400 mt-0.5">
              Allow enrolled students to download this lesson for offline viewing.
            </span>
          </div>
          <Switch
            checked={offlineAvailable}
            onCheckedChange={setOfflineAvailable}
          />
        </div>
      </form>
    </AdminModal>
  )
}
