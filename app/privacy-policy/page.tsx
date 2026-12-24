import * as React from "react"
import type { Metadata } from "next"
import type { PrivacyPolicyItem } from "@/features/admin/privacy-policies/types/privacyPolicy.types"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Privacy Policy | Innovation LMS",
  description: "Innovation LMS Privacy Policy for web and mobile platforms.",
}

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://lmssiteapi.runasp.net/api/v1"
).replace(/\/+$/, "")

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

async function getPublicPrivacyPolicy(): Promise<PrivacyPolicyItem | null> {
  // 1. Try dedicated /latest endpoint
  const latestRaw = await fetchJson<
    PrivacyPolicyItem | { data?: PrivacyPolicyItem }
  >("/content/privacy-policies/latest")

  if (latestRaw && typeof latestRaw === "object") {
    const latest =
      "data" in latestRaw && latestRaw.data
        ? latestRaw.data
        : (latestRaw as PrivacyPolicyItem)
    if (latest?.content && latest.content.trim()) {
      return latest
    }
  }

  // 2. Fallback to paginated GET /content/privacy-policies
  const listRaw = await fetchJson<
    | { items?: PrivacyPolicyItem[] }
    | { data?: { items?: PrivacyPolicyItem[] } | PrivacyPolicyItem[] }
    | PrivacyPolicyItem[]
  >("/content/privacy-policies?published=true&page=1&pageSize=20")

  let items: PrivacyPolicyItem[] = []
  if (Array.isArray(listRaw)) {
    items = listRaw
  } else if (listRaw && typeof listRaw === "object") {
    if ("items" in listRaw && Array.isArray(listRaw.items)) {
      items = listRaw.items
    } else if ("data" in listRaw && listRaw.data) {
      if (Array.isArray(listRaw.data)) {
        items = listRaw.data
      } else if (
        typeof listRaw.data === "object" &&
        "items" in listRaw.data &&
        Array.isArray(listRaw.data.items)
      ) {
        items = listRaw.data.items
      }
    }
  }

  const publishedWithContent = items.find(
    (item) => item.isPublished && item.content?.trim()
  )
  if (publishedWithContent) return publishedWithContent

  const firstWithContent = items.find((item) => item.content?.trim())
  return firstWithContent || null
}

function isHtmlContent(value: string): boolean {
  return /<[a-z][\s\S]*>/i.test(value)
}

export default async function PublicPrivacyPolicyPage() {
  const policy = await getPublicPrivacyPolicy()
  const content = policy?.content?.trim()

  if (!content) {
    return (
      <main className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-2xl bg-white border border-zinc-200 p-8 shadow-2xs">
          <h1 className="text-lg font-bold text-[#243B53]">Privacy Policy</h1>
          <p className="text-xs text-zinc-500 mt-2">
            No privacy policy content is currently published.
          </p>
        </div>
      </main>
    )
  }

  if (isHtmlContent(content)) {
    return (
      <main
        className="min-h-screen bg-[#f8fafc]"
        dangerouslySetInnerHTML={{ __html: content }}
      />
    )
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] p-6 sm:p-10">
      <article className="max-w-3xl mx-auto bg-white rounded-2xl border border-zinc-200 p-6 sm:p-8 text-sm text-[#334E68] leading-relaxed whitespace-pre-line">
        {content}
      </article>
    </main>
  )
}
