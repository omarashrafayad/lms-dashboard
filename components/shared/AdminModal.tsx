"use client"

import * as React from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

const AdminModalContext = React.createContext(false)

export function useIsInsideAdminModal(): boolean {
  return React.useContext(AdminModalContext)
}

export const ADMIN_MODAL_PRIMARY_BTN =
  "h-10 px-5 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-bold text-xs shadow-sm cursor-pointer active:scale-[0.98] disabled:opacity-60 inline-flex items-center justify-center gap-2 transition-all"

export const ADMIN_MODAL_DANGER_BTN =
  "h-10 px-5 rounded-xl bg-gradient-to-r from-rose-500 to-rose-600 hover:brightness-105 text-white font-bold text-xs shadow-sm cursor-pointer active:scale-[0.98] disabled:opacity-60 inline-flex items-center justify-center gap-2 transition-all"

export const ADMIN_MODAL_CANCEL_BTN =
  "h-10 px-4 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-600 cursor-pointer transition-colors disabled:opacity-50"

export interface AdminModalProps {
  open: boolean
  onClose: () => void
  title: React.ReactNode
  subtitle?: React.ReactNode
  icon?: React.ReactNode
  headerExtra?: React.ReactNode
  maxWidth?: string
  closeOnBackdropClick?: boolean
  disableClose?: boolean
  bodyClassName?: string
  cardClassName?: string
  footer?: React.ReactNode
  children: React.ReactNode
}

export function AdminModal({
  open,
  onClose,
  title,
  subtitle,
  icon,
  headerExtra,
  maxWidth = "max-w-xl",
  closeOnBackdropClick = true,
  disableClose = false,
  bodyClassName,
  cardClassName,
  footer,
  children,
}: AdminModalProps) {
  React.useEffect(() => {
    if (!open) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !disableClose) {
        onClose()
      }
    }

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", handleKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [open, onClose, disableClose])

  if (!open) return null

  return (
    <AdminModalContext.Provider value={true}>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#1E3A54]/60 backdrop-blur-xs animate-in fade-in duration-150"
        onClick={(e) => {
          if (
            closeOnBackdropClick &&
            !disableClose &&
            e.target === e.currentTarget
          ) {
            onClose()
          }
        }}
      >
        <div
          className={cn(
            "bg-white w-full rounded-2xl sm:rounded-3xl border border-zinc-200/90 shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[90vh] animate-in zoom-in-95 duration-150",
            maxWidth,
            cardClassName
          )}
        >
          {/* Navy + Orange Header */}
          <div className="flex items-center justify-between gap-2.5 sm:gap-3 px-4 py-4 sm:px-6 sm:py-5 bg-gradient-to-r from-[#243B53] to-[#2B4662] text-white shrink-0">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              {icon && (
                <div className="size-9 sm:size-10 rounded-xl bg-[#F59E0B]/20 border border-[#FFB543]/40 text-[#FFB543] flex items-center justify-center shrink-0">
                  {icon}
                </div>
              )}
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-bold text-white leading-tight truncate">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-[11px] sm:text-xs text-slate-200/80 mt-0.5 line-clamp-2">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {headerExtra}
              <button
                type="button"
                disabled={disableClose}
                onClick={onClose}
                aria-label="Close modal"
                className="size-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Body */}
          <div className={cn("flex-1 overflow-y-auto", bodyClassName ?? "p-4 sm:p-6")}>
            {children}
          </div>

          {/* Optional Sticky Footer */}
          {footer && (
            <div className="px-4 py-3.5 sm:px-6 sm:py-4 bg-white border-t border-zinc-100 flex flex-wrap items-center justify-end gap-2 sm:gap-2.5 shrink-0">
              {footer}
            </div>
          )}
        </div>
      </div>
    </AdminModalContext.Provider>
  )
}
