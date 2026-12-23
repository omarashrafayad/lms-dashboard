"use client"

import * as React from "react"
import Link from "next/link"
import { Sparkles, Calendar, ArrowUpRight, Inbox } from "lucide-react"
import { NewsBriefItem } from "../types/news.types"
import { NewsCoverImage } from "./NewsCoverImage"

export interface NewsLatestStripProps {
  items: NewsBriefItem[]
  isLoading?: boolean
}

function formatShortDate(dateStr?: string | null): string {
  if (!dateStr) return "—"
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return "—"
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function NewsLatestStrip({
  items,
  isLoading = false,
}: NewsLatestStripProps) {
  if (isLoading) {
    return (
      <section className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-2xs">
        <div className="flex items-center gap-2 mb-4">
          <div className="h-4 w-40 rounded bg-zinc-100 animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-40 rounded-xl bg-zinc-100/80 animate-pulse"
            />
          ))}
        </div>
      </section>
    )
  }

  return (
    <section className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-2xs flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center">
            <Sparkles className="size-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#243B53]">
              Latest Published Feed
            </h2>
            <p className="text-[11px] text-zinc-400">
              Live preview from{" "}
              <code className="font-mono text-[#243B53]/75">/content/news/latest</code>
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#243B53]/8 text-[#243B53]">
          Top {items.length} Live
        </span>
      </div>

      {items.length === 0 ? (
        <div className="py-8 px-4 rounded-xl border border-dashed border-zinc-200 bg-zinc-50/60 flex flex-col items-center justify-center text-center gap-1.5">
          <Inbox className="size-5 text-zinc-400" />
          <p className="text-xs font-semibold text-[#243B53]">
            No published news articles yet
          </p>
          <p className="text-[11px] text-zinc-400">
            Publish an article to see it featured in the latest feed.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/news/${item.id}`}
              className="group rounded-2xl border border-zinc-200/80 overflow-hidden bg-zinc-50/40 hover:bg-white hover:border-[#F59E0B]/50 hover:shadow-sm transition-all flex flex-col"
            >
              <div className="relative h-28 w-full overflow-hidden bg-[#243B53]/10">
                <NewsCoverImage
                  newsId={item.id}
                  imageUrl={item.imageUrl}
                  alt={item.title}
                  className="size-full group-hover:scale-105 transition-transform duration-300"
                  iconClassName="size-7 text-[#243B53]/60"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1E3A54]/70 via-transparent to-transparent" />
                <span className="absolute bottom-2 left-2.5 inline-flex items-center gap-1 text-[10px] font-semibold text-white/95 bg-[#243B53]/70 backdrop-blur-xs px-2 py-0.5 rounded-full">
                  <Calendar className="size-2.5 text-[#FFB543]" />
                  {formatShortDate(item.publishedAt || item.createdAt)}
                </span>
              </div>

              <div className="p-3.5 flex flex-col justify-between gap-1.5 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-xs font-bold text-[#243B53] group-hover:text-[#D97706] line-clamp-2 transition-colors">
                    {item.title}
                  </h3>
                  <ArrowUpRight className="size-3.5 text-zinc-400 group-hover:text-[#F59E0B] shrink-0 mt-0.5" />
                </div>
                {item.summary && (
                  <p className="text-[11px] text-zinc-500 line-clamp-2">
                    {item.summary}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
