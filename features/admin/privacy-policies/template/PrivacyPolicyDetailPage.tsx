"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Calendar,
  Clock,
  Globe,
  EyeOff,
  Loader2,
  FileText,
  Tag,
  Hash,
  Scale,
} from "lucide-react"
import { toast } from "sonner"
import { useConfirm } from "@/components/shared/ConfirmDialog"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import GlobalError from "@/components/shared/globalerror"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import {
  usePrivacyPolicyDetail,
  useUpdatePrivacyPolicy,
  useDeletePrivacyPolicy,
} from "../hooks/usePrivacyPolicies"
import { SavePrivacyPolicyPayload } from "../types/privacyPolicy.types"
import { PrivacyPolicyFormModal } from "../components/PrivacyPolicyFormModal"
import { cn } from "@/lib/utils"

export interface PrivacyPolicyDetailPageProps {
  privacyPolicyId: string
}

function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return "—"
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return "—"
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function formatDateOnly(dateStr?: string | null): string {
  if (!dateStr) return "—"
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return "—"
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export default function PrivacyPolicyDetailPage({
  privacyPolicyId,
}: PrivacyPolicyDetailPageProps) {
  const router = useRouter()
  const { confirm } = useConfirm()
  const {
    data: policy,
    isLoading,
    isError,
  } = usePrivacyPolicyDetail(privacyPolicyId)
  const updateMutation = useUpdatePrivacyPolicy()
  const deleteMutation = useDeletePrivacyPolicy()

  const [isEditOpen, setIsEditOpen] = React.useState(false)

  const handleUpdate = async (payload: SavePrivacyPolicyPayload) => {
    try {
      await updateMutation.mutateAsync({ privacyPolicyId, data: payload })
      toast.success("Privacy policy updated successfully")
      setIsEditOpen(false)
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleTogglePublish = async () => {
    if (!policy) return
    try {
      await updateMutation.mutateAsync({
        privacyPolicyId: policy.id,
        data: {
          title: policy.title || "Untitled Privacy Policy",
          content: policy.content || "",
          summary: policy.summary || null,
          version: policy.version || null,
          order: policy.order ?? 0,
          effectiveDate: policy.effectiveDate || null,
          isPublished: !policy.isPublished,
        },
      })
      toast.success(
        !policy.isPublished
          ? "Privacy policy published successfully"
          : "Privacy policy moved to drafts"
      )
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleDelete = async () => {
    if (!policy) return
    const confirmed = await confirm({
      title: "Delete Privacy Policy",
      subtitle: "Confirm permanent removal of this policy document.",
      message: `Are you sure you want to permanently delete "${
        policy.title || "Untitled Privacy Policy"
      }"? This action cannot be undone.`,
      confirmText: "Delete Policy",
      variant: "danger",
    })

    if (!confirmed) return

    try {
      await deleteMutation.mutateAsync(privacyPolicyId)
      toast.success("Privacy policy deleted successfully")
      router.push("/privacy-policies")
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  if (isLoading) {
    return (
      <main className="flex-1 p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-[400px]">
        <LoadingSpinner title="Loading privacy policy..." />
      </main>
    )
  }

  if (isError || !policy) {
    return (
      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <GlobalError />
      </main>
    )
  }

  return (
    <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-[1200px] w-full mx-auto pb-16">
      {/* Back Link */}
      <div>
        <Link
          href="/privacy-policies"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#243B53]/75 hover:text-[#243B53] transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Privacy Policies</span>
        </Link>
      </div>

      {/* Navy + Orange Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] text-white p-5 sm:p-7 md:p-8 shadow-md border border-[#243B53]/20">
        <div className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-[#FFB543]/22 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 size-60 rounded-full bg-[#F59E0B]/14 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="flex flex-col gap-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border",
                  policy.isPublished
                    ? "bg-emerald-400/15 text-emerald-200 border-emerald-400/30"
                    : "bg-[#F59E0B]/20 text-[#FFD27D] border-[#FFB543]/35"
                )}
              >
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    policy.isPublished ? "bg-emerald-400" : "bg-[#FFB543]"
                  )}
                />
                {policy.isPublished ? "Published" : "Draft"}
              </span>

              {policy.version && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-white/12 text-white border border-white/20">
                  <Tag className="size-3 text-[#FFB543]" />
                  {policy.version}
                </span>
              )}

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono bg-white/10 text-slate-200 border border-white/15">
                <Hash className="size-3 text-[#FFB543]" />
                Order {policy.order ?? 0}
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
              {policy.title || "Untitled Privacy Policy"}
            </h1>

            {policy.summary && (
              <p className="text-sm text-slate-200/90 leading-relaxed">
                {policy.summary}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-200/80 pt-1">
              {policy.effectiveDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Scale className="size-3.5 text-[#FFB543]" />
                  Effective: {formatDateOnly(policy.effectiveDate)}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5 text-[#FFB543]" />
                Created: {formatDateTime(policy.createdAt)}
              </span>
              {policy.publishedAt && (
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="size-3.5 text-emerald-300" />
                  Published: {formatDateTime(policy.publishedAt)}
                </span>
              )}
              {policy.updatedAt && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-3.5 text-[#FFB543]" />
                  Updated: {formatDateTime(policy.updatedAt)}
                </span>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleTogglePublish}
              disabled={updateMutation.isPending}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition-all cursor-pointer disabled:opacity-60"
            >
              {updateMutation.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : policy.isPublished ? (
                <EyeOff className="size-3.5 text-[#FFB543]" />
              ) : (
                <Globe className="size-3.5 text-emerald-300" />
              )}
              <span>{policy.isPublished ? "Move to Draft" : "Publish"}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsEditOpen(true)}
              className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
            >
              <Pencil className="size-3.5" />
              <span>Edit</span>
            </button>

            <button
              type="button"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-white/10 hover:bg-rose-500/20 border border-white/20 hover:border-rose-300/40 text-rose-200 text-xs font-semibold transition-all cursor-pointer disabled:opacity-60"
            >
              {deleteMutation.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Trash2 className="size-3.5" />
              )}
              <span>Delete</span>
            </button>
          </div>
        </div>
      </section>

      {/* Policy Document Content */}
      <article className="bg-white rounded-3xl border border-zinc-200/80 shadow-2xs p-5 sm:p-7 md:p-8 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-zinc-100">
          <div className="flex items-center gap-2">
            <FileText className="size-4 text-[#F59E0B]" />
            <h2 className="text-sm font-bold text-[#243B53]">
              Full Privacy Policy Document
            </h2>
          </div>
          {policy.version && (
            <span className="text-[11px] font-bold text-[#243B53]/70">
              Version {policy.version}
            </span>
          )}
        </div>

        {policy.content && /<[a-z][\s\S]*>/i.test(policy.content) ? (
          <div
            className="rounded-2xl overflow-hidden border border-zinc-100"
            dangerouslySetInnerHTML={{ __html: policy.content }}
          />
        ) : (
          <div className="text-sm text-zinc-700 leading-relaxed whitespace-pre-line">
            {policy.content || "No content provided."}
          </div>
        )}
      </article>

      {/* Edit Modal */}
      <PrivacyPolicyFormModal
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        policy={policy}
        onSubmit={handleUpdate}
        isSubmitting={updateMutation.isPending}
      />
    </main>
  )
}
