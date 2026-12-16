"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { AxiosError } from "axios"
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  PhoneOff,
  Radio,
  RefreshCw,
} from "lucide-react"
import { useAuthStore } from "@/stores/useAuthStore"
import { isInstructorRole } from "@/features/auth/types/auth.types"
import { joinLiveSession, startLiveSession } from "../api/liveSessionApi"
import {
  JoinLiveSessionResponse,
  LiveSessionConnectionPhase,
} from "../types/liveSession.types"
import { LiveSessionRoom } from "./LiveSessionRoom"
import { LiveSessionRatingCard } from "./LiveSessionRatingCard"

interface LiveSessionEntryProps {
  sessionId: string
}

interface ConnectResult {
  joinData: JoinLiveSessionResponse
  startedTitle?: string
}

// Deduplicates in-flight connect requests across React Strict Mode double-mounts
const inFlightConnects = new Map<string, Promise<ConnectResult>>()

function extractSafeErrorMessage(err: unknown): string {
  if (err instanceof AxiosError) {
    const status = err.response?.status
    const data = err.response?.data as
      | { message?: string; title?: string; error?: string; detail?: string }
      | undefined
    const backendMsg = data?.message || data?.detail || data?.error || data?.title
    if (backendMsg) return backendMsg
    if (status === 401) return "Your session has expired. Please sign in again to join."
    if (status === 403) return "You are not authorized to access this live session."
    if (status === 404) return "This live session could not be found."
    if (status === 400 || status === 409) {
      return "This live session is currently unavailable or has already ended."
    }
  }
  if (err instanceof Error && err.message) {
    return err.message
  }
  return "Unable to connect to the live session right now."
}

function formatDurationSeconds(totalSeconds?: number): string | null {
  if (totalSeconds === undefined || totalSeconds < 0) return null
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  if (mins === 0) return `${secs}s`
  return `${mins}m ${secs}s`
}

export function LiveSessionEntry({ sessionId }: LiveSessionEntryProps) {
  const searchParams = useSearchParams()
  const titleHint = searchParams.get("title") || undefined
  const subjectHint = searchParams.get("subject") || undefined
  const instructorHint = searchParams.get("instructor") || undefined

  const user = useAuthStore((s) => s.user)
  const role = useAuthStore((s) => s.role)
  const token = useAuthStore((s) => s.token)

  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => {
    setMounted(true)
  }, [])

  const isTeacher = React.useMemo(() => {
    if (isInstructorRole(role) || isInstructorRole(user?.role)) return true
    const allRoles = user?.roles || []
    return allRoles.some(isInstructorRole)
  }, [role, user?.role, user?.roles])

  const backHref = isTeacher ? "/teacher/sessions" : "/student/sessions"

  const [phase, setPhase] = React.useState<LiveSessionConnectionPhase>("requestingCredentials")
  const [credentials, setCredentials] = React.useState<JoinLiveSessionResponse | null>(null)
  const [startedTitle, setStartedTitle] = React.useState<string | undefined>(undefined)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const [isWaitingForInstructor, setIsWaitingForInstructor] = React.useState(false)
  const [exitSummary, setExitSummary] = React.useState<{
    outcome: "left" | "ended" | "disconnected"
    durationSeconds?: number
  } | null>(null)
  const [attemptNonce, setAttemptNonce] = React.useState(0)

  React.useEffect(() => {
    if (!mounted) return
    let ignore = false

    async function initiateConnection() {
      setPhase("requestingCredentials")
      setErrorMessage(null)
      setIsWaitingForInstructor(false)
      setExitSummary(null)
      setCredentials(null)

      const dedupeKey = `${sessionId}:${isTeacher ? "T" : "S"}:${attemptNonce}`
      let promise = inFlightConnects.get(dedupeKey)

      if (!promise) {
        promise = (async (): Promise<ConnectResult> => {
          let resolvedTitle: string | undefined

          if (isTeacher) {
            try {
              const startRes = await startLiveSession(sessionId)
              resolvedTitle = startRes?.title || undefined
            } catch (startErr) {
              // If session is already active/started, allow teacher to proceed cleanly to /join
              if (startErr instanceof AxiosError) {
                const status = startErr.response?.status
                const msg = JSON.stringify(startErr.response?.data || "").toLowerCase()
                const isAlreadyActive =
                  (status === 400 || status === 409) &&
                  (msg.includes("already") || msg.includes("active") || msg.includes("started"))
                if (!isAlreadyActive) {
                  throw startErr
                }
              } else {
                throw startErr
              }
            }
          }

          const joinData = await joinLiveSession(sessionId)
          if (!joinData?.serverUrl || !joinData?.token) {
            throw new Error("Live classroom credentials were not returned by the server.")
          }
          return { joinData, startedTitle: resolvedTitle }
        })()

        inFlightConnects.set(dedupeKey, promise)
        void promise
          .finally(() => {
            window.setTimeout(() => {
              inFlightConnects.delete(dedupeKey)
            }, 800)
          })
          .catch(() => {
            // Errors handled by awaiting caller below
          })
      }

      try {
        const result = await promise
        if (ignore) return
        if (result.startedTitle) setStartedTitle(result.startedTitle)
        setCredentials(result.joinData)
        setPhase("connected")
      } catch (err) {
        if (ignore) return
        const msg = extractSafeErrorMessage(err)
        const lower = msg.toLowerCase()
        const notStartedYet =
          !isTeacher &&
          (lower.includes("not started") ||
            lower.includes("hasn't started") ||
            lower.includes("waiting") ||
            lower.includes("scheduled") ||
            lower.includes("not active") ||
            lower.includes("not live"))
        setIsWaitingForInstructor(notStartedYet)
        setErrorMessage(msg)
        setPhase("error")
      }
    }

    void initiateConnection()
    return () => {
      ignore = true
    }
  }, [mounted, sessionId, isTeacher, token, attemptNonce])

  const handleRetry = () => {
    setAttemptNonce((n) => n + 1)
  }

  // Auto-poll every 5 seconds while student is in the waiting room for the instructor to start
  React.useEffect(() => {
    if (phase !== "error" || !isWaitingForInstructor || isTeacher) return
    const timer = window.setTimeout(() => {
      setAttemptNonce((n) => n + 1)
    }, 5000)
    return () => window.clearTimeout(timer)
  }, [phase, isWaitingForInstructor, isTeacher])

  const handleExited = React.useCallback(
    (outcome: "left" | "ended" | "disconnected", durationSeconds?: number) => {
      setCredentials(null)
      setExitSummary({ outcome, durationSeconds })
      setPhase(outcome === "ended" ? "ended" : "disconnected")
    },
    []
  )

  const resolvedTeacherRole = React.useMemo(() => {
    if (isTeacher) return true
    const backendRole = (credentials?.role || "").toLowerCase()
    return backendRole.includes("teacher") || backendRole.includes("instructor")
  }, [isTeacher, credentials?.role])

  if (phase === "connected" && credentials) {
    return (
      <LiveSessionRoom
        sessionId={sessionId}
        credentials={credentials}
        sessionMeta={{
          title: startedTitle || titleHint || credentials.roomName,
          subject: subjectHint,
          instructor: instructorHint,
        }}
        isTeacher={resolvedTeacherRole}
        onExited={handleExited}
      />
    )
  }

  if (phase === "ended" || (exitSummary && exitSummary.outcome === "ended")) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6">
        <div className="w-full max-w-lg rounded-3xl bg-zinc-900 border border-zinc-800 p-7 sm:p-8 shadow-2xl text-center flex flex-col items-center gap-5">
          <div className="size-14 rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
            <CheckCircle2 className="size-7" />
          </div>
          <div className="flex flex-col gap-1.5">
            <h1 className="text-xl font-extrabold tracking-tight">Live Session Ended</h1>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {resolvedTeacherRole
                ? "You ended this live classroom session. Attendance and session completion status have been recorded."
                : "The instructor has ended this live session. Thank you for attending!"}
            </p>
          </div>

          {/* Post-Session Rating for Teacher & Student */}
          <LiveSessionRatingCard
            sessionId={sessionId}
            isTeacher={resolvedTeacherRole}
            instructorNameHint={instructorHint}
            sessionEnded={true}
          />

          <Link
            href={resolvedTeacherRole ? "/teacher/sessions" : "/student/sessions"}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs border border-zinc-700 transition-all"
          >
            <ArrowLeft className="size-4" />
            <span>Back to Sessions</span>
          </Link>
        </div>
      </div>
    )
  }

  if (phase === "disconnected" && exitSummary) {
    const formattedDuration = formatDurationSeconds(exitSummary.durationSeconds)
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6">
        <div className="w-full max-w-lg rounded-3xl bg-zinc-900 border border-zinc-800 p-7 sm:p-8 shadow-2xl text-center flex flex-col items-center gap-4">
          <div className="size-14 rounded-2xl bg-amber-500/15 text-brand-orange border border-amber-500/30 flex items-center justify-center">
            <PhoneOff className="size-7" />
          </div>
          <div className="flex flex-col gap-1.5">
            <h1 className="text-xl font-extrabold tracking-tight">
              {exitSummary.outcome === "left" ? "You Left the Session" : "Disconnected from Room"}
            </h1>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {exitSummary.outcome === "left"
                ? "Your exit from the live classroom has been logged."
                : "Your connection to the live room was closed."}
            </p>
          </div>

          {formattedDuration && (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-zinc-800 border border-zinc-700 text-xs font-bold text-zinc-200">
              <Clock className="size-3.5 text-brand-orange" />
              <span>Attended duration: {formattedDuration}</span>
            </div>
          )}

          {/* Post-Session Rating Card (unlocks when backend marks session rateable) */}
          <LiveSessionRatingCard
            sessionId={sessionId}
            isTeacher={resolvedTeacherRole}
            instructorNameHint={instructorHint}
            sessionEnded={false}
          />

          <div className="flex items-center gap-3 w-full pt-1">
            <Link
              href={backHref}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs transition-colors"
            >
              <ArrowLeft className="size-4" />
              <span>Sessions</span>
            </Link>
            <button
              type="button"
              onClick={handleRetry}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              <RefreshCw className="size-4" />
              <span>Rejoin</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (phase === "error") {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6">
        <div
          role={isWaitingForInstructor ? "status" : "alert"}
          className={`w-full max-w-md rounded-3xl bg-zinc-900 border p-8 shadow-2xl text-center flex flex-col items-center gap-4 ${
            isWaitingForInstructor ? "border-amber-500/30" : "border-rose-500/30"
          }`}
        >
          <div
            className={`size-16 rounded-2xl border flex items-center justify-center ${
              isWaitingForInstructor
                ? "bg-amber-500/15 text-brand-orange border-amber-500/30"
                : "bg-rose-500/15 text-rose-400 border-rose-500/30"
            }`}
          >
            {isWaitingForInstructor ? (
              <Clock className="size-8 animate-pulse" />
            ) : (
              <AlertCircle className="size-8" />
            )}
          </div>
          <h1 className="text-xl font-extrabold tracking-tight">
            {isWaitingForInstructor ? "Waiting for Instructor" : "Unable to Join Session"}
          </h1>
          <p className="text-xs text-zinc-300 leading-relaxed max-w-sm">
            {isWaitingForInstructor
              ? "The live classroom has not been started by the instructor yet. Checking automatically every 5 seconds..."
              : errorMessage || "Could not establish connection to the live classroom."}
          </p>

          <div className="flex items-center gap-3 w-full pt-2">
            <Link
              href={backHref}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs transition-colors"
            >
              <ArrowLeft className="size-4" />
              <span>Back to Sessions</span>
            </Link>
            <button
              type="button"
              onClick={handleRetry}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              <RefreshCw className="size-4" />
              <span>{isWaitingForInstructor ? "Check Now" : "Try Again"}</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Default Loading / Requesting Credentials UI
  return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-3xl bg-zinc-900 border border-zinc-800 p-8 shadow-2xl text-center flex flex-col items-center gap-4">
        <div className="relative size-16 rounded-2xl bg-brand-orange/15 text-brand-orange border border-brand-orange/30 flex items-center justify-center">
          <Radio className="size-8 animate-pulse" />
        </div>
        <div className="flex items-center gap-2">
          <Loader2 className="size-4 animate-spin text-brand-orange" />
          <h1 className="text-lg font-extrabold tracking-tight">
            {isTeacher ? "Starting Live Classroom..." : "Connecting to Live Classroom..."}
          </h1>
        </div>
        <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
          {titleHint
            ? `Preparing "${titleHint}" and verifying your classroom access.`
            : "Verifying session permissions and issuing secure real-time media credentials."}
        </p>

        <Link
          href={backHref}
          className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Cancel and return to sessions</span>
        </Link>
      </div>
    </div>
  )
}
