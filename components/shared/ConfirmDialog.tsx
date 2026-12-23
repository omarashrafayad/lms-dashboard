"use client"

import * as React from "react"
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  PencilLine,
  Trash2,
} from "lucide-react"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_DANGER_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import { UniInput } from "@/components/shared/UniInput"
import { cn } from "@/lib/utils"

export type ConfirmDialogVariant = "danger" | "warning" | "info" | "success"

export interface ConfirmDialogProps {
  open: boolean
  title: React.ReactNode
  subtitle?: React.ReactNode
  message?: React.ReactNode
  confirmText?: string
  cancelText?: string
  variant?: ConfirmDialogVariant
  hideCancel?: boolean
  isPending?: boolean
  onConfirm: () => void
  onCancel: () => void
  children?: React.ReactNode
}

const VARIANT_META: Record<
  ConfirmDialogVariant,
  {
    icon: React.ReactNode
    defaultSubtitle: string
    calloutClass: string
    calloutIconClass: string
    confirmBtnClass: string
  }
> = {
  danger: {
    icon: <Trash2 className="size-5" />,
    defaultSubtitle: "Please confirm before proceeding with this action.",
    calloutClass: "bg-rose-50/70 border-rose-200/70 text-[#243B53]",
    calloutIconClass: "text-rose-600",
    confirmBtnClass: ADMIN_MODAL_DANGER_BTN,
  },
  warning: {
    icon: <AlertTriangle className="size-5" />,
    defaultSubtitle: "Please review this notice before continuing.",
    calloutClass: "bg-amber-50/75 border-amber-200/70 text-[#243B53]",
    calloutIconClass: "text-[#D97706]",
    confirmBtnClass: ADMIN_MODAL_PRIMARY_BTN,
  },
  success: {
    icon: <CheckCircle2 className="size-5" />,
    defaultSubtitle: "Action status confirmation.",
    calloutClass: "bg-emerald-50/75 border-emerald-200/70 text-[#243B53]",
    calloutIconClass: "text-emerald-600",
    confirmBtnClass: ADMIN_MODAL_PRIMARY_BTN,
  },
  info: {
    icon: <Info className="size-5" />,
    defaultSubtitle: "System notification.",
    calloutClass: "bg-[#243B53]/[0.04] border-[#243B53]/15 text-[#243B53]",
    calloutIconClass: "text-[#243B53]",
    confirmBtnClass: ADMIN_MODAL_PRIMARY_BTN,
  },
}

export function ConfirmDialog({
  open,
  title,
  subtitle,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  hideCancel = false,
  isPending = false,
  onConfirm,
  onCancel,
  children,
}: ConfirmDialogProps) {
  const meta = VARIANT_META[variant]

  return (
    <AdminModal
      open={open}
      onClose={onCancel}
      disableClose={isPending}
      maxWidth="max-w-md"
      icon={meta.icon}
      title={title}
      subtitle={subtitle ?? meta.defaultSubtitle}
    >
      <div className="flex flex-col gap-5">
        {message && (
          <div
            className={cn(
              "p-4 rounded-2xl border flex items-start gap-3 text-xs leading-relaxed",
              meta.calloutClass
            )}
          >
            <span className={cn("shrink-0 mt-0.5", meta.calloutIconClass)}>
              {meta.icon}
            </span>
            <div className="font-medium text-[#243B53] break-words">
              {message}
            </div>
          </div>
        )}

        {children}

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100">
          {!hideCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={isPending}
              className={ADMIN_MODAL_CANCEL_BTN}
            >
              {cancelText}
            </button>
          )}
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className={meta.confirmBtnClass}
          >
            {isPending && <Loader2 className="size-3.5 animate-spin" />}
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </AdminModal>
  )
}

export interface ConfirmOptions {
  title?: string
  subtitle?: string
  message: React.ReactNode
  confirmText?: string
  cancelText?: string
  variant?: ConfirmDialogVariant
  hideCancel?: boolean
}

export interface PromptOptions {
  title?: string
  subtitle?: string
  message?: React.ReactNode
  label?: string
  placeholder?: string
  defaultValue?: string
  confirmText?: string
  cancelText?: string
}

type ActiveRequest =
  | {
      kind: "confirm"
      options: ConfirmOptions
      resolve: (confirmed: boolean) => void
    }
  | {
      kind: "prompt"
      options: PromptOptions
      resolve: (value: string | null) => void
    }

interface ConfirmContextValue {
  confirm: (options: ConfirmOptions) => Promise<boolean>
  alert: (options: Omit<ConfirmOptions, "hideCancel">) => Promise<void>
  prompt: (options: PromptOptions) => Promise<string | null>
}

const ConfirmContext = React.createContext<ConfirmContextValue | null>(null)

type ImperativeDispatcher = ConfirmContextValue
let globalDispatcher: ImperativeDispatcher | null = null

export function confirmDialog(options: ConfirmOptions): Promise<boolean> {
  if (globalDispatcher) {
    return globalDispatcher.confirm(options)
  }
  return Promise.resolve(false)
}

export function alertDialog(
  options: Omit<ConfirmOptions, "hideCancel">
): Promise<void> {
  if (globalDispatcher) {
    return globalDispatcher.alert(options)
  }
  return Promise.resolve()
}

export function promptDialog(options: PromptOptions): Promise<string | null> {
  if (globalDispatcher) {
    return globalDispatcher.prompt(options)
  }
  return Promise.resolve(null)
}

export function useConfirm(): ConfirmContextValue {
  const ctx = React.useContext(ConfirmContext)
  if (ctx) return ctx
  return {
    confirm: confirmDialog,
    alert: alertDialog,
    prompt: promptDialog,
  }
}

export function ConfirmDialogProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [queue, setQueue] = React.useState<ActiveRequest[]>([])
  const [promptValue, setPromptValue] = React.useState("")
  const active = queue[0] ?? null

  React.useEffect(() => {
    if (active?.kind === "prompt") {
      setPromptValue(active.options.defaultValue ?? "")
    }
  }, [active])

  const enqueue = React.useCallback((req: ActiveRequest) => {
    setQueue((prev) => [...prev, req])
  }, [])

  const confirm = React.useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        enqueue({ kind: "confirm", options, resolve })
      }),
    [enqueue]
  )

  const alert = React.useCallback(
    (options: Omit<ConfirmOptions, "hideCancel">) =>
      new Promise<void>((resolve) => {
        enqueue({
          kind: "confirm",
          options: {
            variant: "info",
            confirmText: "OK",
            ...options,
            hideCancel: true,
          },
          resolve: () => resolve(),
        })
      }),
    [enqueue]
  )

  const prompt = React.useCallback(
    (options: PromptOptions) =>
      new Promise<string | null>((resolve) => {
        enqueue({ kind: "prompt", options, resolve })
      }),
    [enqueue]
  )

  const api = React.useMemo(
    () => ({ confirm, alert, prompt }),
    [confirm, alert, prompt]
  )

  React.useEffect(() => {
    globalDispatcher = api
    return () => {
      if (globalDispatcher === api) {
        globalDispatcher = null
      }
    }
  }, [api])

  const handleClose = () => {
    if (!active) return
    if (active.kind === "confirm") {
      active.resolve(false)
    } else {
      active.resolve(null)
    }
    setQueue((prev) => prev.slice(1))
  }

  const handleConfirm = () => {
    if (!active) return
    if (active.kind === "confirm") {
      active.resolve(true)
    } else {
      active.resolve(promptValue.trim() ? promptValue.trim() : null)
    }
    setQueue((prev) => prev.slice(1))
  }

  return (
    <ConfirmContext.Provider value={api}>
      {children}

      {active?.kind === "confirm" && (
        <ConfirmDialog
          open={true}
          title={
            active.options.title ??
            (active.options.hideCancel ? "Notice" : "Confirm Action")
          }
          subtitle={active.options.subtitle}
          message={active.options.message}
          confirmText={
            active.options.confirmText ??
            (active.options.hideCancel
              ? "OK"
              : active.options.variant === "danger" || !active.options.variant
              ? "Delete"
              : "Confirm")
          }
          cancelText={active.options.cancelText ?? "Cancel"}
          variant={active.options.variant ?? "danger"}
          hideCancel={Boolean(active.options.hideCancel)}
          onConfirm={handleConfirm}
          onCancel={handleClose}
        />
      )}

      {active?.kind === "prompt" && (
        <AdminModal
          open={true}
          onClose={handleClose}
          maxWidth="max-w-md"
          icon={<PencilLine className="size-5" />}
          title={active.options.title ?? "Enter Details"}
          subtitle={
            active.options.subtitle ?? "Fill in the field below and confirm."
          }
        >
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleConfirm()
            }}
            className="flex flex-col gap-4.5"
          >
            {active.options.message && (
              <p className="text-xs text-zinc-600 leading-relaxed">
                {active.options.message}
              </p>
            )}

            <UniInput
              label={active.options.label ?? "Title"}
              placeholder={active.options.placeholder ?? "Type here..."}
              value={promptValue}
              onValueChange={setPromptValue}
              autoFocus
              required
            />

            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100">
              <button
                type="button"
                onClick={handleClose}
                className={ADMIN_MODAL_CANCEL_BTN}
              >
                {active.options.cancelText ?? "Cancel"}
              </button>
              <button
                type="submit"
                disabled={!promptValue.trim()}
                className={ADMIN_MODAL_PRIMARY_BTN}
              >
                {active.options.confirmText ?? "Save"}
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </ConfirmContext.Provider>
  )
}
