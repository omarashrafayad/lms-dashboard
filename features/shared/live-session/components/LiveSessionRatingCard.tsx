"use client"

import * as React from "react"
import { AxiosError } from "axios"
import {
  CheckCircle2,
  Loader2,
  MessageSquare,
  RefreshCw,
  Send,
  Star,
  User,
} from "lucide-react"
import { toast } from "sonner"
import {
  getLiveSessionDetail,
  getLiveSessionRatings,
  submitLiveSessionRating,
} from "../api/liveSessionRatingsApi"
import type {
  RateableParticipant,
  SessionRatingResponse,
  SessionRatingsSummaryResponse,
} from "../types/liveSession.types"

const SCORE_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
}

interface LiveSessionRatingCardProps {
  sessionId: string
  isTeacher: boolean
  instructorNameHint?: string
  sessionEnded?: boolean
}

export function LiveSessionRatingCard({
  sessionId,
  isTeacher,
  instructorNameHint,
  sessionEnded = true,
}: LiveSessionRatingCardProps) {
  const [summary, setSummary] =
    React.useState<SessionRatingsSummaryResponse | null>(null)
  const [fallbackTeacherId, setFallbackTeacherId] = React.useState<
    string | null
  >(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)

  const [selectedTargetId, setSelectedTargetId] = React.useState<string>("")
  const [score, setScore] = React.useState<number>(0)
  const [hoverScore, setHoverScore] = React.useState<number>(0)
  const [comment, setComment] = React.useState<string>("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [justSubmitted, setJustSubmitted] = React.useState<
    SessionRatingResponse[]
  >([])

  const retriedRef = React.useRef(false)

  const loadRatings = React.useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const data = await getLiveSessionRatings(sessionId)
      setSummary(data)

      // If student sees no pendingTargets yet, fetch session detail to know teacherId as fallback
      if (
        !isTeacher &&
        (!data.pendingTargets || data.pendingTargets.length === 0)
      ) {
        try {
          const detail = await getLiveSessionDetail(sessionId)
          if (detail?.teacherId) {
            setFallbackTeacherId(detail.teacherId)
          }
        } catch {
          // Ignore optional fallback error
        }
      }

      // If session just ended on teacher side, give backend a moment to settle once
      if (sessionEnded && !data.canRate && !retriedRef.current) {
        retriedRef.current = true
        window.setTimeout(() => {
          void loadRatings()
        }, 1200)
      }
    } catch (err) {
      const msg =
        err instanceof AxiosError
          ? (err.response?.data as { message?: string; title?: string })
              ?.message ||
            (err.response?.data as { title?: string })?.title ||
            "Could not load rating options."
          : "Could not load rating options."
      setLoadError(msg)
    } finally {
      setIsLoading(false)
    }
  }, [sessionId, isTeacher, sessionEnded])

  React.useEffect(() => {
    void loadRatings()
  }, [loadRatings])

  const pendingTargets = React.useMemo<RateableParticipant[]>(() => {
    const serverTargets = summary?.pendingTargets ?? []
    if (serverTargets.length > 0) return serverTargets

    // Fallback for student if server allows rating without listing targets
    if (
      !isTeacher &&
      summary?.canRate &&
      fallbackTeacherId &&
      justSubmitted.length === 0
    ) {
      return [
        {
          userId: fallbackTeacherId,
          name: instructorNameHint || "Instructor",
          role: "Teacher",
        },
      ]
    }
    return []
  }, [
    summary?.pendingTargets,
    summary?.canRate,
    isTeacher,
    fallbackTeacherId,
    instructorNameHint,
    justSubmitted.length,
  ])

  // Auto-select first pending target when targets list updates
  React.useEffect(() => {
    if (pendingTargets.length === 0) {
      setSelectedTargetId("")
      return
    }
    if (!pendingTargets.some((t) => t.userId === selectedTargetId)) {
      setSelectedTargetId(pendingTargets[0].userId)
    }
  }, [pendingTargets, selectedTargetId])

  const activeTarget = pendingTargets.find(
    (t) => t.userId === selectedTargetId
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (score < 1 || score > 5) {
      toast.error("Please select a star rating between 1 and 5.")
      return
    }

    setIsSubmitting(true)
    try {
      const targetUserId = selectedTargetId || fallbackTeacherId || null
      const res = await submitLiveSessionRating(sessionId, {
        score,
        comment: comment.trim() || null,
        targetUserId,
      })
      toast.success("Thank you! Your rating has been submitted.")
      setJustSubmitted((prev) => [...prev, res])
      setScore(0)
      setHoverScore(0)
      setComment("")
      await loadRatings()
    } catch (err) {
      const msg =
        err instanceof AxiosError
          ? (err.response?.data as { message?: string; detail?: string; title?: string })
              ?.message ||
            (err.response?.data as { detail?: string })?.detail ||
            (err.response?.data as { title?: string })?.title ||
            "Failed to submit rating."
          : "Failed to submit rating."
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  const displayScore = hoverScore || score

  if (isLoading && !summary) {
    return (
      <div className="w-full rounded-2xl bg-zinc-950/60 border border-zinc-800 p-5 flex items-center justify-center gap-2 text-xs text-zinc-400">
        <Loader2 className="size-4 animate-spin text-brand-orange" />
        <span>Loading session feedback...</span>
      </div>
    )
  }

  if (loadError && !summary) {
    return (
      <div className="w-full rounded-2xl bg-zinc-950/60 border border-zinc-800 p-4 flex items-center justify-between gap-3 text-xs text-zinc-400">
        <span>{loadError}</span>
        <button
          type="button"
          onClick={() => void loadRatings()}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-bold cursor-pointer shrink-0"
        >
          <RefreshCw className="size-3.5" />
          <span>Retry</span>
        </button>
      </div>
    )
  }

  const allRated =
    (justSubmitted.length > 0 && pendingTargets.length === 0) ||
    (!summary?.canRate &&
      (summary?.ratings?.length ?? 0) > 0 &&
      pendingTargets.length === 0)

  if (allRated) {
    const displayedRatings =
      justSubmitted.length > 0 ? justSubmitted : summary?.ratings ?? []
    return (
      <div className="w-full rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-5 text-left flex flex-col gap-3">
        <div className="flex items-center gap-2.5">
          <div className="size-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="size-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white">
              Feedback Submitted!
            </h3>
            <p className="text-[11px] text-emerald-200/80">
              Thank you for rating this live session.
            </p>
          </div>
        </div>
        {displayedRatings.length > 0 && (
          <div className="flex flex-col gap-2 pt-1 border-t border-emerald-500/20">
            {displayedRatings.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-2 text-xs text-zinc-200"
              >
                <span className="font-semibold truncate">
                  {r.rateeName || (isTeacher ? "Student" : "Instructor")}
                </span>
                <span className="inline-flex items-center gap-0.5 text-brand-orange shrink-0">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`size-3.5 ${
                        i < r.score
                          ? "fill-brand-orange text-brand-orange"
                          : "text-zinc-600"
                      }`}
                    />
                  ))}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  if (!summary?.canRate && pendingTargets.length === 0) {
    if (!sessionEnded) {
      return (
        <div className="w-full rounded-2xl bg-zinc-950/60 border border-zinc-800 p-4 flex items-center justify-between gap-3 text-left">
          <p className="text-[11px] text-zinc-400 leading-relaxed">
            Session rating will be available once the instructor ends the live
            session.
          </p>
          <button
            type="button"
            onClick={() => void loadRatings()}
            className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 cursor-pointer shrink-0"
            title="Check rating availability"
          >
            <RefreshCw className="size-3.5" />
          </button>
        </div>
      )
    }
    return null
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full rounded-2xl bg-zinc-950/75 border border-zinc-800 p-5 text-left flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-white">
            {isTeacher ? "Rate Your Student" : "Rate Your Instructor"}
          </h3>
          <p className="text-[11px] text-zinc-400">
            {isTeacher
              ? "Share quick feedback on student participation and focus."
              : "How was your live classroom experience today?"}
          </p>
        </div>
        {pendingTargets.length > 1 && (
          <span className="px-2 py-0.5 rounded-full bg-brand-orange/20 text-brand-orange text-[10px] font-bold shrink-0">
            {pendingTargets.length} left
          </span>
        )}
      </div>

      {/* Participant Selector (when multiple targets or to confirm ratee) */}
      {pendingTargets.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Rating
          </span>
          <div className="flex flex-wrap gap-2">
            {pendingTargets.map((target) => {
              const isSelected = target.userId === selectedTargetId
              return (
                <button
                  key={target.userId}
                  type="button"
                  onClick={() => setSelectedTargetId(target.userId)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-brand-orange/20 border-brand-orange text-amber-200"
                      : "bg-zinc-900 border-zinc-700 text-zinc-300 hover:border-zinc-500"
                  }`}
                >
                  <User className="size-3.5" />
                  <span>{target.name || target.role || "Participant"}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Interactive 5-Star Picker */}
      <div className="flex flex-col items-center gap-2 py-2 rounded-xl bg-zinc-900/90 border border-zinc-800/90">
        <div
          className="flex items-center gap-2"
          onMouseLeave={() => setHoverScore(0)}
        >
          {[1, 2, 3, 4, 5].map((starVal) => {
            const active = starVal <= displayScore
            return (
              <button
                key={starVal}
                type="button"
                onMouseEnter={() => setHoverScore(starVal)}
                onClick={() => setScore(starVal)}
                aria-label={`Rate ${starVal} out of 5 stars`}
                className="p-1 transition-transform hover:scale-115 active:scale-95 cursor-pointer"
              >
                <Star
                  className={`size-7 transition-colors ${
                    active
                      ? "fill-brand-orange text-brand-orange drop-shadow-[0_0_8px_rgba(255,181,67,0.45)]"
                      : "text-zinc-600 hover:text-zinc-400"
                  }`}
                />
              </button>
            )
          })}
        </div>
        <span className="text-[11px] font-bold text-amber-300 min-h-[1rem]">
          {displayScore > 0
            ? `${displayScore} / 5 — ${SCORE_LABELS[displayScore]}`
            : `Select stars${activeTarget?.name ? ` for ${activeTarget.name}` : ""}`}
        </span>
      </div>

      {/* Optional Comment */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-bold text-zinc-400 flex items-center gap-1.5">
          <MessageSquare className="size-3.5 text-brand-orange" />
          <span>Comment (optional)</span>
        </label>
        <textarea
          rows={2}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={
            isTeacher
              ? "Add notes on engagement, preparation, or next steps..."
              : "Share what you liked or what could be improved..."
          }
          className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-brand-orange resize-none"
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isSubmitting || score < 1}
        className="w-full py-2.5 px-4 rounded-xl bg-brand-orange hover:brightness-105 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            <span>Submitting Rating...</span>
          </>
        ) : (
          <>
            <Send className="size-3.5" />
            <span>Submit Rating</span>
          </>
        )}
      </button>
    </form>
  )
}
