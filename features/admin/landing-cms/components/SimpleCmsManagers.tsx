"use client"

import * as React from "react"
import { Plus, Edit3, Trash2, Loader2, Star } from "lucide-react"
import { toast } from "sonner"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import {
  useCreateLandingCapability,
  useCreateLandingFaq,
  useCreateLandingPlan,
  useCreateLandingStat,
  useCreateLandingTickerItem,
  useCreateLandingWorkflowStep,
  useDeleteLandingCapability,
  useDeleteLandingFaq,
  useDeleteLandingPlan,
  useDeleteLandingStat,
  useDeleteLandingTickerItem,
  useDeleteLandingWorkflowStep,
  useLandingCapabilities,
  useLandingFaqs,
  useLandingPlans,
  useLandingStats,
  useLandingTickerItems,
  useLandingWorkflowSteps,
  useUpdateLandingCapability,
  useUpdateLandingFaq,
  useUpdateLandingPlan,
  useUpdateLandingStat,
  useUpdateLandingTickerItem,
  useUpdateLandingWorkflowStep,
} from "../hooks/useLandingCms"
import {
  LandingCapabilityDto,
  LandingFaqDto,
  LandingPricingPlanDto,
  LandingStatDto,
  LandingTickerItemDto,
  LandingWorkflowStepDto,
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

// ==================== 1. STATS MANAGER ====================
export function StatsManager() {
  const { data: items = [], isLoading, isError, refetch } = useLandingStats()
  const createMut = useCreateLandingStat()
  const updateMut = useUpdateLandingStat()
  const deleteMut = useDeleteLandingStat()

  const [modalOpen, setModalOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<LandingStatDto | null>(null)
  const [deleting, setDeleting] = React.useState<LandingStatDto | null>(null)

  const [value, setValue] = React.useState("")
  const [label, setLabel] = React.useState("")
  const [order, setOrder] = React.useState(1)
  const [isActive, setIsActive] = React.useState(true)

  const openCreate = () => {
    setEditing(null)
    setValue("")
    setLabel("")
    setOrder(items.length + 1)
    setIsActive(true)
    setModalOpen(true)
  }

  const openEdit = (item: LandingStatDto) => {
    setEditing(item)
    setValue(item.value || "")
    setLabel(item.label || "")
    setOrder(item.order)
    setIsActive(item.isActive)
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = { value, label, order: Number(order), isActive }
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, payload })
        toast.success("Stat updated")
      } else {
        await createMut.mutateAsync(payload)
        toast.success("Stat created")
      }
      setModalOpen(false)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  if (isLoading) return <CmsLoadingState label="Loading landing stats..." />
  if (isError) return <CmsErrorState onRetry={refetch} />

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold text-zinc-900">
            Hero Statistics ({items.length})
          </h2>
          <p className="text-xs text-zinc-500">
            Manage key metrics displayed beneath the hero section
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-orange text-white text-xs font-bold shadow-sm cursor-pointer"
        >
          <Plus className="size-4" />
          <span>Add Stat</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-bold text-zinc-400">
                #{item.order}
              </span>
              <CmsStatusBadge active={item.isActive} />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-zinc-900">
                {item.value || "—"}
              </p>
              <p className="text-xs text-zinc-500 mt-0.5">
                {item.label || "—"}
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100">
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
        title={editing ? "Edit Stat" : "Create Stat"}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FieldInput
            label="Value"
            value={value}
            onChange={setValue}
            placeholder="e.g. 12,500+"
            required
          />
          <FieldInput
            label="Label"
            value={label}
            onChange={setLabel}
            placeholder="e.g. Active Students"
            required
          />
          <FieldInput
            label="Order"
            type="number"
            value={order}
            onChange={(v) => setOrder(Number(v))}
          />
          <FieldToggle
            label="Active on landing page"
            checked={isActive}
            onChange={setIsActive}
          />
          <div className="flex justify-end gap-2 pt-3">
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
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-orange text-white text-xs font-bold cursor-pointer"
            >
              {(createMut.isPending || updateMut.isPending) && (
                <Loader2 className="size-3.5 animate-spin" />
              )}
              <span>{editing ? "Update" : "Create"}</span>
            </button>
          </div>
        </form>
      </CmsModal>

      <CmsDeleteConfirm
        open={!!deleting}
        label={deleting?.label || deleting?.value || "this stat"}
        isPending={deleteMut.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return
          try {
            await deleteMut.mutateAsync(deleting.id)
            toast.success("Stat deleted")
            setDeleting(null)
          } catch (err) {
            toast.error(getErrorMessage(err))
          }
        }}
      />
    </div>
  )
}

// ==================== 2. TICKER ITEMS MANAGER ====================
export function TickerItemsManager() {
  const {
    data: items = [],
    isLoading,
    isError,
    refetch,
  } = useLandingTickerItems()
  const createMut = useCreateLandingTickerItem()
  const updateMut = useUpdateLandingTickerItem()
  const deleteMut = useDeleteLandingTickerItem()

  const [modalOpen, setModalOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<LandingTickerItemDto | null>(
    null
  )
  const [deleting, setDeleting] = React.useState<LandingTickerItemDto | null>(
    null
  )

  const [title, setTitle] = React.useState("")
  const [subtitle, setSubtitle] = React.useState("")
  const [icon, setIcon] = React.useState("")
  const [order, setOrder] = React.useState(1)
  const [isActive, setIsActive] = React.useState(true)

  const openCreate = () => {
    setEditing(null)
    setTitle("")
    setSubtitle("")
    setIcon("video")
    setOrder(items.length + 1)
    setIsActive(true)
    setModalOpen(true)
  }

  const openEdit = (item: LandingTickerItemDto) => {
    setEditing(item)
    setTitle(item.title || "")
    setSubtitle(item.subtitle || "")
    setIcon(item.icon || "")
    setOrder(item.order)
    setIsActive(item.isActive)
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = { title, subtitle, icon, order: Number(order), isActive }
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, payload })
        toast.success("Ticker item updated")
      } else {
        await createMut.mutateAsync(payload)
        toast.success("Ticker item created")
      }
      setModalOpen(false)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  if (isLoading) return <CmsLoadingState label="Loading ticker items..." />
  if (isError) return <CmsErrorState onRetry={refetch} />

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold text-zinc-900">
            Marquee Ticker Items ({items.length})
          </h2>
          <p className="text-xs text-zinc-500">
            Items scrolling across the ecosystem ticker bar
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-orange text-white text-xs font-bold shadow-sm cursor-pointer"
        >
          <Plus className="size-4" />
          <span>Add Ticker Item</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-lg bg-zinc-100 text-[10px] font-bold text-zinc-600">
                #{item.order} • {item.icon || "icon"}
              </span>
              <CmsStatusBadge active={item.isActive} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-zinc-900">
                {item.title}
              </h3>
              <p className="text-xs text-zinc-500">{item.subtitle || "—"}</p>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100">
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
        title={editing ? "Edit Ticker Item" : "Create Ticker Item"}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FieldInput
            label="Title"
            value={title}
            onChange={setTitle}
            placeholder="LiveKit HD Classrooms"
            required
          />
          <FieldInput
            label="Subtitle / Category"
            value={subtitle}
            onChange={setSubtitle}
            placeholder="Live Video"
          />
          <FieldInput
            label="Icon Key"
            value={icon}
            onChange={setIcon}
            placeholder="video, users, shield..."
          />
          <FieldInput
            label="Order"
            type="number"
            value={order}
            onChange={(v) => setOrder(Number(v))}
          />
          <FieldToggle label="Active" checked={isActive} onChange={setIsActive} />
          <div className="flex justify-end gap-2 pt-3">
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
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-orange text-white text-xs font-bold cursor-pointer"
            >
              {(createMut.isPending || updateMut.isPending) && (
                <Loader2 className="size-3.5 animate-spin" />
              )}
              <span>{editing ? "Update" : "Create"}</span>
            </button>
          </div>
        </form>
      </CmsModal>

      <CmsDeleteConfirm
        open={!!deleting}
        label={deleting?.title || "this ticker item"}
        isPending={deleteMut.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return
          try {
            await deleteMut.mutateAsync(deleting.id)
            toast.success("Ticker item deleted")
            setDeleting(null)
          } catch (err) {
            toast.error(getErrorMessage(err))
          }
        }}
      />
    </div>
  )
}

// ==================== 3. CAPABILITIES MANAGER ====================
export function CapabilitiesManager() {
  const {
    data: items = [],
    isLoading,
    isError,
    refetch,
  } = useLandingCapabilities()
  const createMut = useCreateLandingCapability()
  const updateMut = useUpdateLandingCapability()
  const deleteMut = useDeleteLandingCapability()

  const [modalOpen, setModalOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<LandingCapabilityDto | null>(
    null
  )
  const [deleting, setDeleting] = React.useState<LandingCapabilityDto | null>(
    null
  )

  const [form, setForm] = React.useState({
    numberLabel: "01",
    categoryBadge: "",
    icon: "",
    title: "",
    description: "",
    footerTag: "",
    linkUrl: "",
    order: 1,
    isActive: true,
  })

  const openCreate = () => {
    setEditing(null)
    setForm({
      numberLabel: `0${items.length + 1}`,
      categoryBadge: "",
      icon: "",
      title: "",
      description: "",
      footerTag: "",
      linkUrl: "",
      order: items.length + 1,
      isActive: true,
    })
    setModalOpen(true)
  }

  const openEdit = (item: LandingCapabilityDto) => {
    setEditing(item)
    setForm({
      numberLabel: item.numberLabel || "",
      categoryBadge: item.categoryBadge || "",
      icon: item.icon || "",
      title: item.title || "",
      description: item.description || "",
      footerTag: item.footerTag || "",
      linkUrl: item.linkUrl || "",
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
        toast.success("Capability updated")
      } else {
        await createMut.mutateAsync(payload)
        toast.success("Capability created")
      }
      setModalOpen(false)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  if (isLoading) return <CmsLoadingState label="Loading capabilities..." />
  if (isError) return <CmsErrorState onRetry={refetch} />

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold text-zinc-900">
            Platform Capabilities ({items.length})
          </h2>
          <p className="text-xs text-zinc-500">
            Horizontal feature cards showcasing core LMS engines
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-orange text-white text-xs font-bold shadow-sm cursor-pointer"
        >
          <Plus className="size-4" />
          <span>Add Capability</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold">
                {item.numberLabel || `#${item.order}`} •{" "}
                {item.categoryBadge || "Feature"}
              </span>
              <CmsStatusBadge active={item.isActive} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-zinc-900">
                {item.title}
              </h3>
              <p className="text-xs text-zinc-500 mt-1 line-clamp-3">
                {item.description}
              </p>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-zinc-100">
              <span className="text-[11px] font-bold text-emerald-700">
                {item.footerTag || "—"}
              </span>
              <div className="flex gap-2">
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
          </div>
        ))}
      </div>

      <CmsModal
        open={modalOpen}
        title={editing ? "Edit Capability" : "Create Capability"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldInput
              label="Number Label"
              value={form.numberLabel}
              onChange={(v) => setForm({ ...form, numberLabel: v })}
              placeholder="01"
            />
            <FieldInput
              label="Category Badge"
              value={form.categoryBadge}
              onChange={(v) => setForm({ ...form, categoryBadge: v })}
              placeholder="LiveKit WebRTC"
            />
            <FieldInput
              label="Title"
              value={form.title}
              onChange={(v) => setForm({ ...form, title: v })}
              required
            />
            <FieldInput
              label="Icon Key"
              value={form.icon}
              onChange={(v) => setForm({ ...form, icon: v })}
              placeholder="video"
            />
            <FieldInput
              label="Footer Tag"
              value={form.footerTag}
              onChange={(v) => setForm({ ...form, footerTag: v })}
              placeholder="Low-Latency HD"
            />
            <FieldInput
              label="Link URL"
              value={form.linkUrl}
              onChange={(v) => setForm({ ...form, linkUrl: v })}
            />
            <FieldInput
              label="Order"
              type="number"
              value={form.order}
              onChange={(v) => setForm({ ...form, order: Number(v) })}
            />
          </div>
          <FieldTextarea
            label="Description"
            value={form.description}
            onChange={(v) => setForm({ ...form, description: v })}
          />
          <FieldToggle
            label="Active"
            checked={form.isActive}
            onChange={(v) => setForm({ ...form, isActive: v })}
          />
          <div className="flex justify-end gap-2 pt-3">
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
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-orange text-white text-xs font-bold cursor-pointer"
            >
              {(createMut.isPending || updateMut.isPending) && (
                <Loader2 className="size-3.5 animate-spin" />
              )}
              <span>{editing ? "Update" : "Create"}</span>
            </button>
          </div>
        </form>
      </CmsModal>

      <CmsDeleteConfirm
        open={!!deleting}
        label={deleting?.title || "this capability"}
        isPending={deleteMut.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return
          try {
            await deleteMut.mutateAsync(deleting.id)
            toast.success("Capability deleted")
            setDeleting(null)
          } catch (err) {
            toast.error(getErrorMessage(err))
          }
        }}
      />
    </div>
  )
}

// ==================== 4. WORKFLOW STEPS MANAGER ====================
export function WorkflowStepsManager() {
  const {
    data: items = [],
    isLoading,
    isError,
    refetch,
  } = useLandingWorkflowSteps()
  const createMut = useCreateLandingWorkflowStep()
  const updateMut = useUpdateLandingWorkflowStep()
  const deleteMut = useDeleteLandingWorkflowStep()

  const [modalOpen, setModalOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<LandingWorkflowStepDto | null>(
    null
  )
  const [deleting, setDeleting] = React.useState<LandingWorkflowStepDto | null>(
    null
  )

  const [form, setForm] = React.useState({
    stepNumber: "01",
    icon: "",
    title: "",
    description: "",
    order: 1,
    isActive: true,
  })

  const openCreate = () => {
    setEditing(null)
    setForm({
      stepNumber: `0${items.length + 1}`,
      icon: "",
      title: "",
      description: "",
      order: items.length + 1,
      isActive: true,
    })
    setModalOpen(true)
  }

  const openEdit = (item: LandingWorkflowStepDto) => {
    setEditing(item)
    setForm({
      stepNumber: item.stepNumber || "",
      icon: item.icon || "",
      title: item.title || "",
      description: item.description || "",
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
        toast.success("Workflow step updated")
      } else {
        await createMut.mutateAsync(payload)
        toast.success("Workflow step created")
      }
      setModalOpen(false)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  if (isLoading) return <CmsLoadingState label="Loading workflow steps..." />
  if (isError) return <CmsErrorState onRetry={refetch} />

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold text-zinc-900">
            Workflow Steps ({items.length})
          </h2>
          <p className="text-xs text-zinc-500">
            How It Works steps shown in the timeline section
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-orange text-white text-xs font-bold shadow-sm cursor-pointer"
        >
          <Plus className="size-4" />
          <span>Add Step</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xl font-black text-brand-orange">
                {item.stepNumber || `0${item.order}`}
              </span>
              <CmsStatusBadge active={item.isActive} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-zinc-900">
                {item.title}
              </h3>
              <p className="text-xs text-zinc-500 mt-1">{item.description}</p>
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
        title={editing ? "Edit Workflow Step" : "Create Workflow Step"}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <FieldInput
              label="Step Number"
              value={form.stepNumber}
              onChange={(v) => setForm({ ...form, stepNumber: v })}
              placeholder="01"
            />
            <FieldInput
              label="Icon Key"
              value={form.icon}
              onChange={(v) => setForm({ ...form, icon: v })}
              placeholder="user-check"
            />
          </div>
          <FieldInput
            label="Title"
            value={form.title}
            onChange={(v) => setForm({ ...form, title: v })}
            required
          />
          <FieldTextarea
            label="Description"
            value={form.description}
            onChange={(v) => setForm({ ...form, description: v })}
          />
          <FieldInput
            label="Order"
            type="number"
            value={form.order}
            onChange={(v) => setForm({ ...form, order: Number(v) })}
          />
          <FieldToggle
            label="Active"
            checked={form.isActive}
            onChange={(v) => setForm({ ...form, isActive: v })}
          />
          <div className="flex justify-end gap-2 pt-3">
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
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-orange text-white text-xs font-bold cursor-pointer"
            >
              {(createMut.isPending || updateMut.isPending) && (
                <Loader2 className="size-3.5 animate-spin" />
              )}
              <span>{editing ? "Update" : "Create"}</span>
            </button>
          </div>
        </form>
      </CmsModal>

      <CmsDeleteConfirm
        open={!!deleting}
        label={deleting?.title || "this step"}
        isPending={deleteMut.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return
          try {
            await deleteMut.mutateAsync(deleting.id)
            toast.success("Workflow step deleted")
            setDeleting(null)
          } catch (err) {
            toast.error(getErrorMessage(err))
          }
        }}
      />
    </div>
  )
}

// ==================== 5. PRICING PLANS MANAGER ====================
export function PlansManager() {
  const { data: items = [], isLoading, isError, refetch } = useLandingPlans()
  const createMut = useCreateLandingPlan()
  const updateMut = useUpdateLandingPlan()
  const deleteMut = useDeleteLandingPlan()

  const [modalOpen, setModalOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<LandingPricingPlanDto | null>(
    null
  )
  const [deleting, setDeleting] = React.useState<LandingPricingPlanDto | null>(
    null
  )

  const [form, setForm] = React.useState({
    name: "",
    description: "",
    monthlyPrice: 0,
    yearlyPrice: 0,
    currency: "EGP",
    periodLabel: "/ month",
    isPopular: false,
    popularBadgeText: "Most Popular",
    features: [] as string[],
    ctaText: "Get Started",
    ctaUrl: "/login",
    order: 1,
    isActive: true,
  })

  const openCreate = () => {
    setEditing(null)
    setForm({
      name: "",
      description: "",
      monthlyPrice: 450,
      yearlyPrice: 360,
      currency: "EGP",
      periodLabel: "/ month",
      isPopular: false,
      popularBadgeText: "Most Popular",
      features: [],
      ctaText: "Get Started",
      ctaUrl: "/login",
      order: items.length + 1,
      isActive: true,
    })
    setModalOpen(true)
  }

  const openEdit = (item: LandingPricingPlanDto) => {
    setEditing(item)
    setForm({
      name: item.name || "",
      description: item.description || "",
      monthlyPrice: item.monthlyPrice,
      yearlyPrice: item.yearlyPrice,
      currency: item.currency || "EGP",
      periodLabel: item.periodLabel || "/ month",
      isPopular: item.isPopular,
      popularBadgeText: item.popularBadgeText || "",
      features: item.features ?? [],
      ctaText: item.ctaText || "",
      ctaUrl: item.ctaUrl || "",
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
        monthlyPrice: Number(form.monthlyPrice),
        yearlyPrice: Number(form.yearlyPrice),
        order: Number(form.order),
      }
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, payload })
        toast.success("Plan updated")
      } else {
        await createMut.mutateAsync(payload)
        toast.success("Plan created")
      }
      setModalOpen(false)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  if (isLoading) return <CmsLoadingState label="Loading pricing plans..." />
  if (isError) return <CmsErrorState onRetry={refetch} />

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold text-zinc-900">
            Pricing Plans ({items.length})
          </h2>
          <p className="text-xs text-zinc-500">
            Subscription tiers displayed in the landing page pricing section
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-orange text-white text-xs font-bold shadow-sm cursor-pointer"
        >
          <Plus className="size-4" />
          <span>Add Plan</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {items.map((item) => (
          <div
            key={item.id}
            className={`p-6 rounded-3xl border shadow-2xs flex flex-col justify-between gap-4 ${
              item.isPopular
                ? "bg-[#FFF9EB] border-brand-orange"
                : "bg-white border-zinc-200/80"
            }`}
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-zinc-900 flex items-center gap-1.5">
                  {item.isPopular && (
                    <Star className="size-4 fill-brand-orange text-brand-orange" />
                  )}
                  {item.name}
                </span>
                <CmsStatusBadge active={item.isActive} />
              </div>
              <p className="text-xs text-zinc-500">{item.description}</p>
              <div className="flex items-baseline gap-3">
                <span className="text-xl font-extrabold text-zinc-900">
                  {item.monthlyPrice} {item.currency || "EGP"}{" "}
                  <span className="text-[11px] font-medium text-zinc-500">
                    mo
                  </span>
                </span>
                <span className="text-xs font-bold text-emerald-700">
                  {item.yearlyPrice} {item.currency || "EGP"} yr
                </span>
              </div>
              <p className="text-[11px] text-zinc-500">
                {(item.features ?? []).length} feature(s) included
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200/60">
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
        ))}
      </div>

      <CmsModal
        open={modalOpen}
        title={editing ? "Edit Pricing Plan" : "Create Pricing Plan"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldInput
              label="Plan Name"
              value={form.name}
              onChange={(v) => setForm({ ...form, name: v })}
              required
            />
            <FieldInput
              label="Currency"
              value={form.currency}
              onChange={(v) => setForm({ ...form, currency: v })}
            />
            <FieldInput
              label="Monthly Price"
              type="number"
              value={form.monthlyPrice}
              onChange={(v) => setForm({ ...form, monthlyPrice: Number(v) })}
            />
            <FieldInput
              label="Yearly Price"
              type="number"
              value={form.yearlyPrice}
              onChange={(v) => setForm({ ...form, yearlyPrice: Number(v) })}
            />
            <FieldInput
              label="Period Label"
              value={form.periodLabel}
              onChange={(v) => setForm({ ...form, periodLabel: v })}
            />
            <FieldInput
              label="Popular Badge Text"
              value={form.popularBadgeText}
              onChange={(v) => setForm({ ...form, popularBadgeText: v })}
            />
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
              label="Order"
              type="number"
              value={form.order}
              onChange={(v) => setForm({ ...form, order: Number(v) })}
            />
          </div>
          <FieldTextarea
            label="Description"
            value={form.description}
            onChange={(v) => setForm({ ...form, description: v })}
          />
          <StringListEditor
            label="Plan Features"
            items={form.features}
            onChange={(next) => setForm({ ...form, features: next })}
            placeholder="Add included feature..."
          />
          <div className="flex flex-wrap gap-6">
            <FieldToggle
              label="Highlight as Most Popular"
              checked={form.isPopular}
              onChange={(v) => setForm({ ...form, isPopular: v })}
            />
            <FieldToggle
              label="Active"
              checked={form.isActive}
              onChange={(v) => setForm({ ...form, isActive: v })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-3">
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
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-orange text-white text-xs font-bold cursor-pointer"
            >
              {(createMut.isPending || updateMut.isPending) && (
                <Loader2 className="size-3.5 animate-spin" />
              )}
              <span>{editing ? "Update" : "Create"}</span>
            </button>
          </div>
        </form>
      </CmsModal>

      <CmsDeleteConfirm
        open={!!deleting}
        label={deleting?.name || "this plan"}
        isPending={deleteMut.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return
          try {
            await deleteMut.mutateAsync(deleting.id)
            toast.success("Plan deleted")
            setDeleting(null)
          } catch (err) {
            toast.error(getErrorMessage(err))
          }
        }}
      />
    </div>
  )
}

// ==================== 6. FAQS MANAGER ====================
export function FaqsManager() {
  const { data: items = [], isLoading, isError, refetch } = useLandingFaqs()
  const createMut = useCreateLandingFaq()
  const updateMut = useUpdateLandingFaq()
  const deleteMut = useDeleteLandingFaq()

  const [modalOpen, setModalOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<LandingFaqDto | null>(null)
  const [deleting, setDeleting] = React.useState<LandingFaqDto | null>(null)

  const [question, setQuestion] = React.useState("")
  const [answer, setAnswer] = React.useState("")
  const [order, setOrder] = React.useState(1)
  const [isActive, setIsActive] = React.useState(true)

  const openCreate = () => {
    setEditing(null)
    setQuestion("")
    setAnswer("")
    setOrder(items.length + 1)
    setIsActive(true)
    setModalOpen(true)
  }

  const openEdit = (item: LandingFaqDto) => {
    setEditing(item)
    setQuestion(item.question || "")
    setAnswer(item.answer || "")
    setOrder(item.order)
    setIsActive(item.isActive)
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = { question, answer, order: Number(order), isActive }
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, payload })
        toast.success("FAQ updated")
      } else {
        await createMut.mutateAsync(payload)
        toast.success("FAQ created")
      }
      setModalOpen(false)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  if (isLoading) return <CmsLoadingState label="Loading FAQs..." />
  if (isError) return <CmsErrorState onRetry={refetch} />

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold text-zinc-900">
            Frequently Asked Questions ({items.length})
          </h2>
          <p className="text-xs text-zinc-500">
            Accordion Q&amp;As displayed near the bottom of the landing page
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-orange text-white text-xs font-bold shadow-sm cursor-pointer"
        >
          <Plus className="size-4" />
          <span>Add FAQ</span>
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-start justify-between gap-4"
          >
            <div className="flex flex-col gap-1.5 flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-zinc-400">
                  #{item.order}
                </span>
                <CmsStatusBadge active={item.isActive} />
              </div>
              <h3 className="text-sm font-extrabold text-zinc-900">
                {item.question}
              </h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                {item.answer}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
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
        title={editing ? "Edit FAQ" : "Create FAQ"}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FieldInput
            label="Question"
            value={question}
            onChange={setQuestion}
            required
          />
          <FieldTextarea
            label="Answer"
            value={answer}
            onChange={setAnswer}
            rows={4}
          />
          <FieldInput
            label="Order"
            type="number"
            value={order}
            onChange={(v) => setOrder(Number(v))}
          />
          <FieldToggle label="Active" checked={isActive} onChange={setIsActive} />
          <div className="flex justify-end gap-2 pt-3">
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
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-orange text-white text-xs font-bold cursor-pointer"
            >
              {(createMut.isPending || updateMut.isPending) && (
                <Loader2 className="size-3.5 animate-spin" />
              )}
              <span>{editing ? "Update" : "Create"}</span>
            </button>
          </div>
        </form>
      </CmsModal>

      <CmsDeleteConfirm
        open={!!deleting}
        label={deleting?.question || "this FAQ"}
        isPending={deleteMut.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return
          try {
            await deleteMut.mutateAsync(deleting.id)
            toast.success("FAQ deleted")
            setDeleting(null)
          } catch (err) {
            toast.error(getErrorMessage(err))
          }
        }}
      />
    </div>
  )
}
