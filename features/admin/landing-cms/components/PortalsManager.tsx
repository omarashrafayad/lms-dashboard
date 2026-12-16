"use client"

import * as React from "react"
import { Plus, Edit3, Trash2, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import {
  useCreateLandingPortal,
  useDeleteLandingPortal,
  useLandingPortals,
  useUpdateLandingPortal,
} from "../hooks/useLandingCms"
import {
  LandingPortalDto,
  PortalPreviewItemDto,
  PortalPreviewMetricDto,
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

export function PortalsManager() {
  const { data: items = [], isLoading, isError, refetch } = useLandingPortals()
  const createMut = useCreateLandingPortal()
  const updateMut = useUpdateLandingPortal()
  const deleteMut = useDeleteLandingPortal()

  const [modalOpen, setModalOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<LandingPortalDto | null>(null)
  const [deleting, setDeleting] = React.useState<LandingPortalDto | null>(null)

  const [form, setForm] = React.useState({
    key: "",
    tabTitle: "",
    tabSubtitle: "",
    icon: "",
    badgeText: "",
    headline: "",
    description: "",
    bullets: [] as string[],
    ctaText: "",
    ctaUrl: "/login",
    previewTitle: "",
    previewSubtitle: "",
    previewBadge: "Live Preview",
    previewMetrics: [] as PortalPreviewMetricDto[],
    previewItems: [] as PortalPreviewItemDto[],
    order: 1,
    isActive: true,
  })

  const openCreate = () => {
    setEditing(null)
    setForm({
      key: "",
      tabTitle: "",
      tabSubtitle: "",
      icon: "graduation-cap",
      badgeText: "",
      headline: "",
      description: "",
      bullets: [],
      ctaText: "Sign In",
      ctaUrl: "/login",
      previewTitle: "",
      previewSubtitle: "",
      previewBadge: "Live Preview",
      previewMetrics: [],
      previewItems: [],
      order: items.length + 1,
      isActive: true,
    })
    setModalOpen(true)
  }

  const openEdit = (item: LandingPortalDto) => {
    setEditing(item)
    setForm({
      key: item.key || "",
      tabTitle: item.tabTitle || "",
      tabSubtitle: item.tabSubtitle || "",
      icon: item.icon || "",
      badgeText: item.badgeText || "",
      headline: item.headline || "",
      description: item.description || "",
      bullets: item.bullets ?? [],
      ctaText: item.ctaText || "",
      ctaUrl: item.ctaUrl || "",
      previewTitle: item.previewTitle || "",
      previewSubtitle: item.previewSubtitle || "",
      previewBadge: item.previewBadge || "",
      previewMetrics: item.previewMetrics ?? [],
      previewItems: item.previewItems ?? [],
      order: item.order,
      isActive: item.isActive,
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = { ...form, order: Number(form.order) }
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, payload })
        toast.success("Portal updated")
      } else {
        await createMut.mutateAsync(payload)
        toast.success("Portal created")
      }
      setModalOpen(false)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  if (isLoading) return <CmsLoadingState label="Loading landing portals..." />
  if (isError) return <CmsErrorState onRetry={refetch} />

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold text-zinc-900">
            Role Portals Showcase ({items.length})
          </h2>
          <p className="text-xs text-zinc-500">
            Manage Student, Instructor, Parent, and Admin showcase tabs
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-orange text-white text-xs font-bold shadow-sm cursor-pointer"
        >
          <Plus className="size-4" />
          <span>Add Portal</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {items.map((item) => (
          <div
            key={item.id}
            className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-4"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold">
                  #{item.order} • {item.key || "portal"}
                </span>
                <CmsStatusBadge active={item.isActive} />
              </div>
              <h3 className="text-base font-extrabold text-zinc-900">
                {item.tabTitle || item.headline}
              </h3>
              <p className="text-xs font-semibold text-zinc-500">
                {item.tabSubtitle}
              </p>
              <p className="text-xs text-zinc-500 line-clamp-2">
                {item.description}
              </p>
              <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-zinc-400 pt-1">
                <span>{(item.bullets ?? []).length} bullets</span>
                <span>•</span>
                <span>{(item.previewMetrics ?? []).length} metrics</span>
                <span>•</span>
                <span>{(item.previewItems ?? []).length} preview items</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-zinc-100">
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="p-2 rounded-xl bg-zinc-50 hover:bg-amber-50 text-zinc-600 hover:text-brand-orange cursor-pointer"
              >
                <Edit3 className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleting(item)}
                className="p-2 rounded-xl bg-zinc-50 hover:bg-rose-50 text-zinc-600 hover:text-rose-600 cursor-pointer"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <CmsModal
        open={modalOpen}
        title={editing ? "Edit Portal Showcase" : "Create Portal Showcase"}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldInput
              label="Key"
              value={form.key}
              onChange={(v) => setForm({ ...form, key: v })}
              placeholder="student | teacher | parent | admin"
              required
            />
            <FieldInput
              label="Icon Key"
              value={form.icon}
              onChange={(v) => setForm({ ...form, icon: v })}
            />
            <FieldInput
              label="Tab Title"
              value={form.tabTitle}
              onChange={(v) => setForm({ ...form, tabTitle: v })}
              required
            />
            <FieldInput
              label="Tab Subtitle"
              value={form.tabSubtitle}
              onChange={(v) => setForm({ ...form, tabSubtitle: v })}
            />
            <FieldInput
              label="Badge Text"
              value={form.badgeText}
              onChange={(v) => setForm({ ...form, badgeText: v })}
            />
            <FieldInput
              label="Order"
              type="number"
              value={form.order}
              onChange={(v) => setForm({ ...form, order: Number(v) })}
            />
            <div className="sm:col-span-2">
              <FieldInput
                label="Headline"
                value={form.headline}
                onChange={(v) => setForm({ ...form, headline: v })}
              />
            </div>
            <div className="sm:col-span-2">
              <FieldTextarea
                label="Description"
                value={form.description}
                onChange={(v) => setForm({ ...form, description: v })}
              />
            </div>
            <FieldInput
              label="CTA Text"
              value={form.ctaText}
              onChange={(v) => setForm({ ...form, ctaText: v })}
            />
            <FieldInput
              label="CTA URL"
              value={form.ctaUrl}
              onChange={(v) => setForm({ ...form, ctaUrl: v })}
            />
            <FieldInput
              label="Preview Card Title"
              value={form.previewTitle}
              onChange={(v) => setForm({ ...form, previewTitle: v })}
            />
            <FieldInput
              label="Preview Card Subtitle"
              value={form.previewSubtitle}
              onChange={(v) => setForm({ ...form, previewSubtitle: v })}
            />
            <FieldInput
              label="Preview Badge"
              value={form.previewBadge}
              onChange={(v) => setForm({ ...form, previewBadge: v })}
            />
          </div>

          <StringListEditor
            label="Feature Highlights (Bullets)"
            items={form.bullets}
            onChange={(next) => setForm({ ...form, bullets: next })}
            placeholder="Add bullet highlight..."
          />

          {/* Preview Metrics Editor */}
          <div className="flex flex-col gap-2.5 pt-3 border-t border-zinc-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-700">
                Preview Metrics
              </span>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    previewMetrics: [
                      ...form.previewMetrics,
                      { value: "", label: "", color: "amber" },
                    ],
                  })
                }
                className="px-3 py-1 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-bold text-zinc-700 cursor-pointer"
              >
                + Metric
              </button>
            </div>
            {form.previewMetrics.map((m, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2">
                <input
                  value={m.value || ""}
                  onChange={(e) => {
                    const next = [...form.previewMetrics]
                    next[idx] = { ...next[idx], value: e.target.value }
                    setForm({ ...form, previewMetrics: next })
                  }}
                  placeholder="Value (91.5%)"
                  className="col-span-4 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />
                <input
                  value={m.label || ""}
                  onChange={(e) => {
                    const next = [...form.previewMetrics]
                    next[idx] = { ...next[idx], label: e.target.value }
                    setForm({ ...form, previewMetrics: next })
                  }}
                  placeholder="Label (Avg. Score)"
                  className="col-span-4 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />
                <input
                  value={m.color || ""}
                  onChange={(e) => {
                    const next = [...form.previewMetrics]
                    next[idx] = { ...next[idx], color: e.target.value }
                    setForm({ ...form, previewMetrics: next })
                  }}
                  placeholder="Color"
                  className="col-span-3 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      previewMetrics: form.previewMetrics.filter(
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

          {/* Preview Items Editor */}
          <div className="flex flex-col gap-2.5 pt-3 border-t border-zinc-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-700">
                Preview List Items
              </span>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    previewItems: [
                      ...form.previewItems,
                      {
                        title: "",
                        subtitle: "",
                        statusText: "",
                        statusTone: "amber",
                      },
                    ],
                  })
                }
                className="px-3 py-1 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-bold text-zinc-700 cursor-pointer"
              >
                + Item
              </button>
            </div>
            {form.previewItems.map((it, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2">
                <input
                  value={it.title || ""}
                  onChange={(e) => {
                    const next = [...form.previewItems]
                    next[idx] = { ...next[idx], title: e.target.value }
                    setForm({ ...form, previewItems: next })
                  }}
                  placeholder="Title"
                  className="col-span-4 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />
                <input
                  value={it.subtitle || ""}
                  onChange={(e) => {
                    const next = [...form.previewItems]
                    next[idx] = { ...next[idx], subtitle: e.target.value }
                    setForm({ ...form, previewItems: next })
                  }}
                  placeholder="Subtitle"
                  className="col-span-4 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />
                <input
                  value={it.statusText || ""}
                  onChange={(e) => {
                    const next = [...form.previewItems]
                    next[idx] = { ...next[idx], statusText: e.target.value }
                    setForm({ ...form, previewItems: next })
                  }}
                  placeholder="Status"
                  className="col-span-3 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      previewItems: form.previewItems.filter(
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

          <FieldToggle
            label="Active"
            checked={form.isActive}
            onChange={(v) => setForm({ ...form, isActive: v })}
          />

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
              <span>{editing ? "Update Portal" : "Create Portal"}</span>
            </button>
          </div>
        </form>
      </CmsModal>

      <CmsDeleteConfirm
        open={!!deleting}
        label={deleting?.tabTitle || "this portal"}
        isPending={deleteMut.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return
          try {
            await deleteMut.mutateAsync(deleting.id)
            toast.success("Portal deleted")
            setDeleting(null)
          } catch (err) {
            toast.error(getErrorMessage(err))
          }
        }}
      />
    </div>
  )
}
