"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "light" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      position="bottom-right"
      closeButton
      gap={10}
      duration={4000}
      className="toaster group"
      icons={{
        success: (
          <span className="size-8 rounded-xl bg-emerald-100 text-emerald-600 border border-emerald-200/70 flex items-center justify-center shrink-0">
            <CircleCheckIcon className="size-4 stroke-[2.2]" />
          </span>
        ),
        info: (
          <span className="size-8 rounded-xl bg-sky-100 text-sky-600 border border-sky-200/70 flex items-center justify-center shrink-0">
            <InfoIcon className="size-4 stroke-[2.2]" />
          </span>
        ),
        warning: (
          <span className="size-8 rounded-xl bg-amber-100 text-amber-600 border border-amber-200/70 flex items-center justify-center shrink-0">
            <TriangleAlertIcon className="size-4 stroke-[2.2]" />
          </span>
        ),
        error: (
          <span className="size-8 rounded-xl bg-rose-100 text-rose-600 border border-rose-200/70 flex items-center justify-center shrink-0">
            <OctagonXIcon className="size-4 stroke-[2.2]" />
          </span>
        ),
        loading: (
          <span className="size-8 rounded-xl bg-amber-100 text-brand-orange border border-amber-200/70 flex items-center justify-center shrink-0">
            <Loader2Icon className="size-4 animate-spin stroke-[2.2]" />
          </span>
        ),
      }}
      toastOptions={{
        classNames: {
          toast:
            "cn-toast group relative !rounded-2xl !border !pl-4 !pr-10 !py-3.5 !pt-4 !shadow-lg !shadow-zinc-950/8 !backdrop-blur-md !gap-3.5 !items-center",
          title: "!text-[13px] !font-bold !tracking-tight !leading-snug",
          description: "!text-xs !font-medium !opacity-85 !leading-relaxed",
          icon: "!w-auto !h-auto !m-0",
          closeButton:
            "!bg-white/90 !border-zinc-200/80 !text-zinc-500 hover:!text-zinc-900 hover:!bg-white !shadow-xs !transition-colors",
          actionButton:
            "!rounded-xl !bg-zinc-900 !text-white !text-xs !font-bold !px-3 !py-1.5",
          cancelButton:
            "!rounded-xl !bg-white/80 !text-zinc-700 !text-xs !font-semibold !px-3 !py-1.5 !border !border-zinc-200",
          success: "!bg-emerald-50/95 !border-emerald-200/90 !text-emerald-950",
          error: "!bg-rose-50/95 !border-rose-200/90 !text-rose-950",
          warning: "!bg-amber-50/95 !border-amber-200/90 !text-amber-950",
          info: "!bg-sky-50/95 !border-sky-200/90 !text-sky-950",
          default: "!bg-white/95 !border-zinc-200/90 !text-zinc-900",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
