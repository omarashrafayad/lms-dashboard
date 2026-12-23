"use client"

import * as React from "react"
import {
  X,
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from "lucide-react"
import { AdminModal } from "@/components/shared/AdminModal"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { UniInput } from "@/components/shared/UniInput"
import { Switch } from "@/components/ui/switch"

export function CmsModal({
  open,
  title,
  subtitle,
  icon,
  onClose,
  children,
  maxWidth = "max-w-2xl",
}: {
  open: boolean
  title: string
  subtitle?: string
  icon?: React.ReactNode
  onClose: () => void
  children: React.ReactNode
  maxWidth?: string
}) {
  return (
    <AdminModal
      open={open}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      icon={icon ?? <Sparkles className="size-5" />}
      maxWidth={maxWidth}
    >
      {children}
    </AdminModal>
  )
}

export function CmsDeleteConfirm({
  open,
  label,
  isPending,
  onCancel,
  onConfirm,
}: {
  open: boolean
  label: string
  isPending: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <ConfirmDialog
      open={open}
      title="Confirm Delete"
      subtitle="Permanent removal cannot be undone."
      message={
        <>
          Are you sure you want to permanently delete{" "}
          <strong className="text-[#243B53]">{label}</strong>? This action
          cannot be undone.
        </>
      }
      confirmText="Delete"
      variant="danger"
      isPending={isPending}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  )
}

export function CmsStatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
        active
          ? "bg-emerald-50 text-emerald-700 border-emerald-200/70"
          : "bg-zinc-100 text-zinc-500 border-zinc-200"
      }`}
    >
      <CheckCircle2 className="size-3" />
      {active ? "Active" : "Inactive"}
    </span>
  )
}

export function CmsLoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="p-14 rounded-3xl bg-white border border-zinc-200/80 flex items-center justify-center gap-2.5 text-xs font-semibold text-zinc-500">
      <Loader2 className="size-5 animate-spin text-[#F59E0B]" />
      <span>{label}</span>
    </div>
  )
}

export function CmsErrorState({
  message = "Failed to load data",
  onRetry,
}: {
  message?: string
  onRetry: () => void
}) {
  return (
    <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3">
      <AlertCircle className="size-9 text-rose-500" />
      <p className="text-sm font-bold text-[#243B53]">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] text-white text-xs font-bold cursor-pointer"
      >
        Retry
      </button>
    </div>
  )
}

export function FieldInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
}: {
  label: string
  value: string | number
  onChange: (val: string) => void
  placeholder?: string
  type?: string
  required?: boolean
}) {
  return (
    <UniInput
      label={label}
      type={type}
      value={value}
      onValueChange={onChange}
      placeholder={placeholder}
      required={required}
    />
  )
}

export function FieldTextarea({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  label: string
  value: string
  onChange: (val: string) => void
  placeholder?: string
  rows?: number
}) {
  return (
    <UniInput
      label={label}
      multiline
      rows={rows}
      value={value}
      onValueChange={onChange}
      placeholder={placeholder}
    />
  )
}

export function FieldToggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (val: boolean) => void
}) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <Switch checked={checked} onCheckedChange={onChange} />
      <span className="text-xs font-semibold text-[#243B53]">{label}</span>
    </div>
  )
}

export function StringListEditor({
  label,
  items,
  onChange,
  placeholder = "Add item...",
}: {
  label: string
  items: string[]
  onChange: (next: string[]) => void
  placeholder?: string
}) {
  const [draft, setDraft] = React.useState("")

  const handleAdd = () => {
    const trimmed = draft.trim()
    if (!trimmed) return
    onChange([...items, trimmed])
    setDraft("")
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-semibold text-[#243B53]">{label}</label>
      <div className="flex gap-2">
        <UniInput
          value={draft}
          onValueChange={setDraft}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              handleAdd()
            }
          }}
          placeholder={placeholder}
          className="flex-1"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 h-10 px-3.5 rounded-xl bg-[#243B53] hover:bg-[#F59E0B] text-white text-xs font-bold cursor-pointer transition-colors shrink-0"
        >
          <Plus className="size-3.5" />
          <span>Add</span>
        </button>
      </div>
      {items.length > 0 && (
        <div className="flex flex-col gap-1.5 mt-1">
          {items.map((item, idx) => (
            <div
              key={`${item}-${idx}`}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200/80 text-xs text-[#243B53]"
            >
              <span className="truncate">{item}</span>
              <button
                type="button"
                onClick={() => onChange(items.filter((_, i) => i !== idx))}
                className="text-zinc-400 hover:text-rose-600 cursor-pointer shrink-0"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
