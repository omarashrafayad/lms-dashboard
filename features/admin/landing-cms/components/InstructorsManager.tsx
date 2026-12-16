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
  User,
} from "lucide-react"
import { toast } from "sonner"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import {
  useCreateLandingInstructor,
  useDeleteLandingInstructor,
  useLandingInstructors,
  useUpdateLandingInstructor,
  useUploadLandingInstructorImage,
} from "../hooks/useLandingCms"
import { getLandingMediaUrl } from "../api/landingCmsApi"
import {
  InstructorAvailabilitySlotDto,
  LandingInstructorDto,
} from "../types/landingCms.types"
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

export function InstructorsManager() {
  const [search, setSearch] = React.useState("")
  const {
    data: items = [],
    isLoading,
    isError,
    refetch,
  } = useLandingInstructors({ includeInactive: true, search: search || undefined })

  const createMut = useCreateLandingInstructor()
  const updateMut = useUpdateLandingInstructor()
  const deleteMut = useDeleteLandingInstructor()
  const uploadImgMut = useUploadLandingInstructorImage()

  const [modalOpen, setModalOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<LandingInstructorDto | null>(null)
  const [deleting, setDeleting] = React.useState<LandingInstructorDto | null>(
    null
  )

  const [form, setForm] = React.useState({
    name: "",
    title: "",
    subject: "",
    bio: "",
    imageUrl: "",
    rating: 4.9,
    reviewsCount: 100,
    experienceLabel: "10+ yrs exp",
    studentsCountLabel: "1,500+",
    liveSessionsCountLabel: "300+ classes",
    pricePerSession: 300,
    currency: "EGP",
    stages: [] as string[],
    systems: [] as string[],
    credentials: [] as string[],
    availability: [] as InstructorAvailabilitySlotDto[],
    isFeatured: true,
    order: 1,
    isActive: true,
  })

  const openCreate = () => {
    setEditing(null)
    setForm({
      name: "",
      title: "",
      subject: "",
      bio: "",
      imageUrl: "",
      rating: 4.9,
      reviewsCount: 0,
      experienceLabel: "",
      studentsCountLabel: "",
      liveSessionsCountLabel: "",
      pricePerSession: 300,
      currency: "EGP",
      stages: [],
      systems: [],
      credentials: [],
      availability: [],
      isFeatured: true,
      order: items.length + 1,
      isActive: true,
    })
    setModalOpen(true)
  }

  const openEdit = (item: LandingInstructorDto) => {
    setEditing(item)
    setForm({
      name: item.name || "",
      title: item.title || "",
      subject: item.subject || "",
      bio: item.bio || "",
      imageUrl: item.imageUrl || "",
      rating: item.rating,
      reviewsCount: item.reviewsCount,
      experienceLabel: item.experienceLabel || "",
      studentsCountLabel: item.studentsCountLabel || "",
      liveSessionsCountLabel: item.liveSessionsCountLabel || "",
      pricePerSession: item.pricePerSession,
      currency: item.currency || "EGP",
      stages: item.stages ?? [],
      systems: item.systems ?? [],
      credentials: item.credentials ?? [],
      availability: item.availability ?? [],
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
        reviewsCount: Number(form.reviewsCount),
        pricePerSession: Number(form.pricePerSession),
        order: Number(form.order),
      }
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, payload })
        toast.success("Instructor updated")
      } else {
        await createMut.mutateAsync(payload)
        toast.success("Instructor created")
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
      toast.success("Instructor image uploaded!")
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  if (isLoading) return <CmsLoadingState label="Loading landing instructors..." />
  if (isError) return <CmsErrorState onRetry={refetch} />

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-zinc-900">
            Landing Instructors ({items.length})
          </h2>
          <p className="text-xs text-zinc-500">
            Featured instructors slider &amp; full instructors directory
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-56">
            <Search className="size-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search instructors..."
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-white border border-zinc-200 text-xs"
            />
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-orange text-white text-xs font-bold shadow-sm cursor-pointer shrink-0"
          >
            <Plus className="size-4" />
            <span>Add Instructor</span>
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
                      alt={item.name || "Instructor"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="size-10 text-zinc-300" />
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
                    <span>Photo</span>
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
                      {item.rating} ({item.reviewsCount})
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-zinc-900">
                    {item.name}
                  </h3>
                  <p className="text-xs text-zinc-500 truncate">{item.title}</p>
                  <p className="text-xs text-zinc-500 line-clamp-2 mt-1">
                    {item.bio}
                  </p>
                </div>
              </div>

              <div className="px-5 py-3.5 bg-zinc-50/70 border-t border-zinc-100 flex items-center justify-between">
                <span className="text-xs font-extrabold text-zinc-900">
                  {item.pricePerSession} {item.currency || "EGP"}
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
        title={editing ? "Edit Instructor" : "Create Instructor"}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldInput
              label="Full Name"
              value={form.name}
              onChange={(v) => setForm({ ...form, name: v })}
              required
            />
            <FieldInput
              label="Title / Role"
              value={form.title}
              onChange={(v) => setForm({ ...form, title: v })}
            />
            <FieldInput
              label="Subject"
              value={form.subject}
              onChange={(v) => setForm({ ...form, subject: v })}
              required
            />
            <FieldInput
              label="Image URL (or upload after create)"
              value={form.imageUrl}
              onChange={(v) => setForm({ ...form, imageUrl: v })}
            />
            <FieldInput
              label="Rating (0-5)"
              type="number"
              value={form.rating}
              onChange={(v) => setForm({ ...form, rating: Number(v) })}
            />
            <FieldInput
              label="Reviews Count"
              type="number"
              value={form.reviewsCount}
              onChange={(v) => setForm({ ...form, reviewsCount: Number(v) })}
            />
            <FieldInput
              label="Price Per Session"
              type="number"
              value={form.pricePerSession}
              onChange={(v) => setForm({ ...form, pricePerSession: Number(v) })}
            />
            <FieldInput
              label="Currency"
              value={form.currency}
              onChange={(v) => setForm({ ...form, currency: v })}
            />
            <FieldInput
              label="Experience Label"
              value={form.experienceLabel}
              onChange={(v) => setForm({ ...form, experienceLabel: v })}
              placeholder="14+ yrs exp"
            />
            <FieldInput
              label="Students Count Label"
              value={form.studentsCountLabel}
              onChange={(v) => setForm({ ...form, studentsCountLabel: v })}
              placeholder="2,840+"
            />
            <FieldInput
              label="Live Sessions Label"
              value={form.liveSessionsCountLabel}
              onChange={(v) => setForm({ ...form, liveSessionsCountLabel: v })}
              placeholder="640 classes"
            />
            <FieldInput
              label="Order"
              type="number"
              value={form.order}
              onChange={(v) => setForm({ ...form, order: Number(v) })}
            />
          </div>

          <FieldTextarea
            label="Biography"
            value={form.bio}
            onChange={(v) => setForm({ ...form, bio: v })}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <StringListEditor
              label="Academic Stages"
              items={form.stages}
              onChange={(next) => setForm({ ...form, stages: next })}
              placeholder="Secondary Stage"
            />
            <StringListEditor
              label="Education Systems"
              items={form.systems}
              onChange={(next) => setForm({ ...form, systems: next })}
              placeholder="IGCSE Track"
            />
          </div>

          <StringListEditor
            label="Credentials & Qualifications"
            items={form.credentials}
            onChange={(next) => setForm({ ...form, credentials: next })}
            placeholder="PhD in Applied Mathematics..."
          />

          {/* Weekly Availability Slots */}
          <div className="flex flex-col gap-2 pt-2 border-t border-zinc-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-700">
                Weekly Availability Slots
              </span>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    availability: [
                      ...form.availability,
                      { day: "Sunday", slots: ["04:00 PM", "06:00 PM"] },
                    ],
                  })
                }
                className="px-3 py-1 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-bold text-zinc-700 cursor-pointer"
              >
                + Add Day
              </button>
            </div>
            {form.availability.map((av, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2">
                <input
                  value={av.day || ""}
                  onChange={(e) => {
                    const next = [...form.availability]
                    next[idx] = { ...next[idx], day: e.target.value }
                    setForm({ ...form, availability: next })
                  }}
                  placeholder="Day (e.g. Sunday)"
                  className="col-span-4 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />
                <input
                  value={(av.slots ?? []).join(", ")}
                  onChange={(e) => {
                    const next = [...form.availability]
                    next[idx] = {
                      ...next[idx],
                      slots: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    }
                    setForm({ ...form, availability: next })
                  }}
                  placeholder="Comma-separated slots: 04:00 PM, 06:30 PM"
                  className="col-span-7 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      availability: form.availability.filter(
                        (_, i) => i !== idx
                      ),
                    })
                  }
                  className="col-span-1 text-rose-500 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
            <FieldToggle
              label="Featured on Landing Slider"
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
              <span>{editing ? "Update Instructor" : "Create Instructor"}</span>
            </button>
          </div>
        </form>
      </CmsModal>

      <CmsDeleteConfirm
        open={!!deleting}
        label={deleting?.name || "this instructor"}
        isPending={deleteMut.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return
          try {
            await deleteMut.mutateAsync(deleting.id)
            toast.success("Instructor deleted")
            setDeleting(null)
          } catch (err) {
            toast.error(getErrorMessage(err))
          }
        }}
      />
    </div>
  )
}
