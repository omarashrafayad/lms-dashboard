"use client"

import * as React from "react"
import {
  Plus,
  Edit3,
  Trash2,
  Loader2,
  Star,
  Upload,
  Search,
  BookOpen,
} from "lucide-react"
import { toast } from "sonner"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import {
  useCreateLandingCourse,
  useDeleteLandingCourse,
  useLandingCourses,
  useLandingInstructors,
  useUpdateLandingCourse,
  useUploadLandingCourseImage,
} from "../hooks/useLandingCms"
import { getLandingMediaUrl } from "../api/landingCmsApi"
import { CourseUnitDto, LandingCourseDto } from "../types/landingCms.types"
import {
  CmsDeleteConfirm,
  CmsErrorState,
  CmsLoadingState,
  CmsModal,
  CmsStatusBadge,
  FieldInput,
  FieldTextarea,
  FieldToggle,
  StringListEditor,
} from "./CmsSharedUi"

export function CoursesManager() {
  const [search, setSearch] = React.useState("")
  const {
    data: items = [],
    isLoading,
    isError,
    refetch,
  } = useLandingCourses({ includeInactive: true, search: search || undefined })
  const { data: instructors = [] } = useLandingInstructors({
    includeInactive: true,
  })

  const createMut = useCreateLandingCourse()
  const updateMut = useUpdateLandingCourse()
  const deleteMut = useDeleteLandingCourse()
  const uploadImgMut = useUploadLandingCourseImage()

  const [modalOpen, setModalOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<LandingCourseDto | null>(null)
  const [deleting, setDeleting] = React.useState<LandingCourseDto | null>(null)

  const [form, setForm] = React.useState({
    title: "",
    subject: "",
    trackBadge: "Core Track",
    gradeLabel: "",
    stageLabel: "",
    systemLabel: "",
    shortDescription: "",
    fullDescription: "",
    imageUrl: "",
    rating: 4.9,
    studentsCount: 0,
    lessonsCount: 12,
    totalHoursLabel: "20h Total",
    price: 1000,
    originalPrice: "" as string | number,
    currency: "EGP",
    instructorId: "",
    instructorName: "",
    outcomes: [] as string[],
    curriculum: [] as CourseUnitDto[],
    isFeatured: true,
    order: 1,
    isActive: true,
  })

  const openCreate = () => {
    setEditing(null)
    setForm({
      title: "",
      subject: "",
      trackBadge: "Core Track",
      gradeLabel: "",
      stageLabel: "",
      systemLabel: "",
      shortDescription: "",
      fullDescription: "",
      imageUrl: "",
      rating: 4.9,
      studentsCount: 0,
      lessonsCount: 24,
      totalHoursLabel: "20h Total",
      price: 1000,
      originalPrice: "",
      currency: "EGP",
      instructorId: "",
      instructorName: "",
      outcomes: [],
      curriculum: [],
      isFeatured: true,
      order: items.length + 1,
      isActive: true,
    })
    setModalOpen(true)
  }

  const openEdit = (item: LandingCourseDto) => {
    setEditing(item)
    setForm({
      title: item.title || "",
      subject: item.subject || "",
      trackBadge: item.trackBadge || "",
      gradeLabel: item.gradeLabel || "",
      stageLabel: item.stageLabel || "",
      systemLabel: item.systemLabel || "",
      shortDescription: item.shortDescription || "",
      fullDescription: item.fullDescription || "",
      imageUrl: item.imageUrl || "",
      rating: item.rating,
      studentsCount: item.studentsCount,
      lessonsCount: item.lessonsCount,
      totalHoursLabel: item.totalHoursLabel || "",
      price: item.price,
      originalPrice: item.originalPrice ?? "",
      currency: item.currency || "EGP",
      instructorId: item.instructorId || "",
      instructorName: item.instructorName || "",
      outcomes: item.outcomes ?? [],
      curriculum: item.curriculum ?? [],
      isFeatured: item.isFeatured,
      order: item.order,
      isActive: item.isActive,
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        ...form,
        rating: Number(form.rating),
        studentsCount: Number(form.studentsCount),
        lessonsCount: Number(form.lessonsCount),
        price: Number(form.price),
        originalPrice:
          form.originalPrice === "" ? null : Number(form.originalPrice),
        instructorId: form.instructorId || null,
        order: Number(form.order),
      }
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, payload })
        toast.success("Course updated")
      } else {
        await createMut.mutateAsync(payload)
        toast.success("Course created")
      }
      setModalOpen(false)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleUploadImage = async (id: string, file?: File) => {
    if (!file) return
    try {
      await uploadImgMut.mutateAsync({ id, file })
      toast.success("Course cover image uploaded!")
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  if (isLoading) return <CmsLoadingState label="Loading landing courses..." />
  if (isError) return <CmsErrorState onRetry={refetch} />

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-zinc-900">
            Landing Courses ({items.length})
          </h2>
          <p className="text-xs text-zinc-500">
            Manage featured courses, pricing, outcomes, and curriculum units
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-56">
            <Search className="size-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses..."
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-white border border-zinc-200 text-xs"
            />
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-orange text-white text-xs font-bold shadow-sm cursor-pointer shrink-0"
          >
            <Plus className="size-4" />
            <span>Add Course</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => {
          const imgSrc = getLandingMediaUrl(item.imageUrl)
          return (
            <div
              key={item.id}
              className="rounded-3xl bg-white border border-zinc-200/80 shadow-2xs overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative h-40 bg-zinc-100 flex items-center justify-center overflow-hidden">
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={item.title || "Course"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <BookOpen className="size-10 text-zinc-300" />
                  )}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    {item.isFeatured && (
                      <span className="px-2 py-0.5 rounded-full bg-brand-orange text-white text-[10px] font-bold">
                        Featured
                      </span>
                    )}
                    <CmsStatusBadge active={item.isActive} />
                  </div>
                  <label className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/95 hover:bg-brand-orange hover:text-white text-zinc-800 text-[10px] font-bold shadow-sm cursor-pointer transition-colors">
                    <Upload className="size-3" />
                    <span>Cover</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleUploadImage(item.id, e.target.files?.[0])
                      }
                    />
                  </label>
                </div>

                <div className="p-5 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-brand-orange">{item.subject}</span>
                    <span className="inline-flex items-center gap-1 text-zinc-700">
                      <Star className="size-3 fill-brand-orange text-brand-orange" />
                      {item.rating}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-zinc-900">
                    {item.title}
                  </h3>
                  <p className="text-xs text-zinc-500 truncate">
                    {item.gradeLabel} • {item.instructorName || "Instructor"}
                  </p>
                  <p className="text-xs text-zinc-500 line-clamp-2 mt-1">
                    {item.shortDescription}
                  </p>
                </div>
              </div>

              <div className="px-5 py-3.5 bg-zinc-50/70 border-t border-zinc-100 flex items-center justify-between">
                <span className="text-xs font-extrabold text-zinc-900">
                  {item.price} {item.currency || "EGP"}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="p-2 rounded-xl bg-white border border-zinc-200 hover:border-brand-orange text-zinc-600 hover:text-brand-orange cursor-pointer"
                  >
                    <Edit3 className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(item)}
                    className="p-2 rounded-xl bg-white border border-zinc-200 hover:border-rose-300 text-zinc-600 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <CmsModal
        open={modalOpen}
        title={editing ? "Edit Landing Course" : "Create Landing Course"}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <FieldInput
                label="Course Title"
                value={form.title}
                onChange={(v) => setForm({ ...form, title: v })}
                required
              />
            </div>
            <FieldInput
              label="Subject"
              value={form.subject}
              onChange={(v) => setForm({ ...form, subject: v })}
              required
            />
            <FieldInput
              label="Track Badge"
              value={form.trackBadge}
              onChange={(v) => setForm({ ...form, trackBadge: v })}
              placeholder="Core Track / Exam Prep"
            />
            <FieldInput
              label="Grade Label"
              value={form.gradeLabel}
              onChange={(v) => setForm({ ...form, gradeLabel: v })}
              placeholder="Grade 11 (2nd Secondary)"
            />
            <FieldInput
              label="Stage Label"
              value={form.stageLabel}
              onChange={(v) => setForm({ ...form, stageLabel: v })}
              placeholder="Secondary Stage"
            />
            <FieldInput
              label="System Label"
              value={form.systemLabel}
              onChange={(v) => setForm({ ...form, systemLabel: v })}
              placeholder="National — Scientific Track"
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-700">
                Link Landing Instructor
              </label>
              <select
                value={form.instructorId}
                onChange={(e) => {
                  const chosen = instructors.find((i) => i.id === e.target.value)
                  setForm({
                    ...form,
                    instructorId: e.target.value,
                    instructorName: chosen?.name || form.instructorName,
                  })
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-medium text-zinc-900"
              >
                <option value="">— Select Instructor —</option>
                {instructors.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name} ({i.subject})
                  </option>
                ))}
              </select>
            </div>
            <FieldInput
              label="Instructor Display Name"
              value={form.instructorName}
              onChange={(v) => setForm({ ...form, instructorName: v })}
            />
            <FieldInput
              label="Image URL"
              value={form.imageUrl}
              onChange={(v) => setForm({ ...form, imageUrl: v })}
            />
            <FieldInput
              label="Price"
              type="number"
              value={form.price}
              onChange={(v) => setForm({ ...form, price: Number(v) })}
            />
            <FieldInput
              label="Original Price (optional)"
              type="number"
              value={form.originalPrice}
              onChange={(v) => setForm({ ...form, originalPrice: v })}
            />
            <FieldInput
              label="Currency"
              value={form.currency}
              onChange={(v) => setForm({ ...form, currency: v })}
            />
            <FieldInput
              label="Lessons Count"
              type="number"
              value={form.lessonsCount}
              onChange={(v) => setForm({ ...form, lessonsCount: Number(v) })}
            />
            <FieldInput
              label="Total Hours Label"
              value={form.totalHoursLabel}
              onChange={(v) => setForm({ ...form, totalHoursLabel: v })}
              placeholder="28h Total"
            />
            <FieldInput
              label="Students Count"
              type="number"
              value={form.studentsCount}
              onChange={(v) => setForm({ ...form, studentsCount: Number(v) })}
            />
            <FieldInput
              label="Rating"
              type="number"
              value={form.rating}
              onChange={(v) => setForm({ ...form, rating: Number(v) })}
            />
            <FieldInput
              label="Order"
              type="number"
              value={form.order}
              onChange={(v) => setForm({ ...form, order: Number(v) })}
            />
          </div>

          <FieldTextarea
            label="Short Description"
            value={form.shortDescription}
            onChange={(v) => setForm({ ...form, shortDescription: v })}
            rows={2}
          />
          <FieldTextarea
            label="Full Description"
            value={form.fullDescription}
            onChange={(v) => setForm({ ...form, fullDescription: v })}
            rows={3}
          />

          <StringListEditor
            label="What Students Will Learn (Outcomes)"
            items={form.outcomes}
            onChange={(next) => setForm({ ...form, outcomes: next })}
            placeholder="Add learning outcome..."
          />

          {/* Curriculum Units Builder */}
          <div className="flex flex-col gap-3 pt-3 border-t border-zinc-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-700">
                Curriculum Units ({form.curriculum.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    curriculum: [
                      ...form.curriculum,
                      {
                        unitTitle: `Unit ${form.curriculum.length + 1}`,
                        lessons: [
                          { title: "", type: "video", durationLabel: "30 mins" },
                        ],
                      },
                    ],
                  })
                }
                className="px-3 py-1 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-bold text-zinc-700 cursor-pointer"
              >
                + Add Unit
              </button>
            </div>

            {form.curriculum.map((unit, uIdx) => (
              <div
                key={uIdx}
                className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex flex-col gap-3"
              >
                <div className="flex items-center gap-2">
                  <input
                    value={unit.unitTitle || ""}
                    onChange={(e) => {
                      const next = [...form.curriculum]
                      next[uIdx] = { ...next[uIdx], unitTitle: e.target.value }
                      setForm({ ...form, curriculum: next })
                    }}
                    placeholder="Unit Title"
                    className="flex-1 px-3 py-2 rounded-xl bg-white border border-zinc-200 text-xs font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = [...form.curriculum]
                      next[uIdx] = {
                        ...next[uIdx],
                        lessons: [
                          ...(next[uIdx].lessons ?? []),
                          { title: "", type: "video", durationLabel: "25 mins" },
                        ],
                      }
                      setForm({ ...form, curriculum: next })
                    }}
                    className="px-2.5 py-2 rounded-xl bg-[#243B53] text-white text-[11px] font-bold cursor-pointer"
                  >
                    + Lesson
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        curriculum: form.curriculum.filter((_, i) => i !== uIdx),
                      })
                    }
                    className="p-2 text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>

                {(unit.lessons ?? []).map((les, lIdx) => (
                  <div key={lIdx} className="grid grid-cols-12 gap-2">
                    <input
                      value={les.title || ""}
                      onChange={(e) => {
                        const next = [...form.curriculum]
                        const lessons = [...(next[uIdx].lessons ?? [])]
                        lessons[lIdx] = { ...lessons[lIdx], title: e.target.value }
                        next[uIdx] = { ...next[uIdx], lessons }
                        setForm({ ...form, curriculum: next })
                      }}
                      placeholder="Lesson title"
                      className="col-span-6 px-3 py-1.5 rounded-xl bg-white border border-zinc-200 text-xs"
                    />
                    <select
                      value={les.type || "video"}
                      onChange={(e) => {
                        const next = [...form.curriculum]
                        const lessons = [...(next[uIdx].lessons ?? [])]
                        lessons[lIdx] = { ...lessons[lIdx], type: e.target.value }
                        next[uIdx] = { ...next[uIdx], lessons }
                        setForm({ ...form, curriculum: next })
                      }}
                      className="col-span-2 px-2 py-1.5 rounded-xl bg-white border border-zinc-200 text-xs"
                    >
                      <option value="video">Video</option>
                      <option value="pdf">PDF</option>
                      <option value="quiz">Quiz</option>
                    </select>
                    <input
                      value={les.durationLabel || ""}
                      onChange={(e) => {
                        const next = [...form.curriculum]
                        const lessons = [...(next[uIdx].lessons ?? [])]
                        lessons[lIdx] = {
                          ...lessons[lIdx],
                          durationLabel: e.target.value,
                        }
                        next[uIdx] = { ...next[uIdx], lessons }
                        setForm({ ...form, curriculum: next })
                      }}
                      placeholder="30 mins"
                      className="col-span-3 px-3 py-1.5 rounded-xl bg-white border border-zinc-200 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...form.curriculum]
                        next[uIdx] = {
                          ...next[uIdx],
                          lessons: (next[uIdx].lessons ?? []).filter(
                            (_, i) => i !== lIdx
                          ),
                        }
                        setForm({ ...form, curriculum: next })
                      }}
                      className="col-span-1 text-rose-500 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
            <FieldToggle
              label="Featured on Landing Page"
              checked={form.isFeatured}
              onChange={(v) => setForm({ ...form, isFeatured: v })}
            />
            <FieldToggle
              label="Active"
              checked={form.isActive}
              onChange={(v) => setForm({ ...form, isActive: v })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-zinc-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMut.isPending || updateMut.isPending}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-brand-orange text-white text-xs font-bold cursor-pointer"
            >
              {(createMut.isPending || updateMut.isPending) && (
                <Loader2 className="size-3.5 animate-spin" />
              )}
              <span>{editing ? "Update Course" : "Create Course"}</span>
            </button>
          </div>
        </form>
      </CmsModal>

      <CmsDeleteConfirm
        open={!!deleting}
        label={deleting?.title || "this course"}
        isPending={deleteMut.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return
          try {
            await deleteMut.mutateAsync(deleting.id)
            toast.success("Course deleted")
            setDeleting(null)
          } catch (err) {
            toast.error(getErrorMessage(err))
          }
        }}
      />
    </div>
  )
}
