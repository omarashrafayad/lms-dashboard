"use client"

import * as React from "react"
import {
  X,
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react"

export function CmsModal({
  open,
  title,
  subtitle,
  onClose,
  children,
  maxWidth = "max-w-2xl",
}: {
  open: boolean
  title: string
  subtitle?: string
  onClose: () => void
  children: React.ReactNode
  maxWidth?: string
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
      <div
        className={`w-full ${maxWidth} max-h-[90vh] bg-white rounded-3xl border border-zinc-200/90 shadow-2xl flex flex-col overflow-hidden`}
      >
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h3 className="text-base font-extrabold text-zinc-900">{title}</h3>
            {subtitle && (
              <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="size-8 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-600 flex items-center justify-center cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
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
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white rounded-3xl border border-zinc-200 p-6 shadow-2xl flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <div className="size-10 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200/70 flex items-center justify-center shrink-0">
            <Trash2 className="size-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-zinc-900">
              Confirm Delete
            </h3>
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
              Are you sure you want to permanently delete{" "}
              <strong className="text-zinc-900">{label}</strong>? This action
              cannot be undone.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            {isPending && <Loader2 className="size-3.5 animate-spin" />}
            <span>Delete</span>
          </button>
        </div>
      </div>
    </div>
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
      <Loader2 className="size-5 animate-spin text-brand-orange" />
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
      <p className="text-sm font-bold text-zinc-900">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="px-4 py-2 rounded-xl bg-brand-orange text-white text-xs font-bold cursor-pointer"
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
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-bold text-zinc-700">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-medium text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
      />
    </div>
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
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-bold text-zinc-700">{label}</label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-medium text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
      />
    </div>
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
    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-4 rounded border-zinc-300 accent-amber-500 cursor-pointer"
      />
      <span className="text-xs font-bold text-zinc-700">{label}</span>
    </label>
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
      <label className="text-xs font-bold text-zinc-700">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              handleAdd()
            }
          }}
          placeholder={placeholder}
          className="flex-1 px-3.5 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-medium text-zinc-900 focus:bg-white focus:outline-none focus:border-brand-orange"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#243B53] hover:bg-brand-orange text-white text-xs font-bold cursor-pointer"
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
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200/80 text-xs text-zinc-800"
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
