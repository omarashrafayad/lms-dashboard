"use client"

import * as React from "react"
import {
  VideoTrack,
  useTracks,
  useParticipants,
  useSpeakingParticipants,
  useConnectionQualityIndicator,
  isTrackReference,
} from "@livekit/components-react"
import type { TrackReferenceOrPlaceholder } from "@livekit/components-core"
import { ConnectionQuality, Participant, Track } from "livekit-client"
import {
  Hand,
  Maximize2,
  Mic,
  MicOff,
  MonitorUp,
  Pin,
  PinOff,
  Signal,
  User,
  VideoOff,
  LayoutGrid,
  Monitor,
} from "lucide-react"
import { FloatingReaction } from "../types/liveSession.types"

interface LiveSessionStageProps {
  raisedHands: Record<string, boolean>
  floatingReactions: FloatingReaction[]
  localIdentity: string
  teacherRoleHint?: boolean
}

function getParticipantDisplayName(participant: Participant): string {
  return participant.name?.trim() || participant.identity || "Participant"
}

function getParticipantInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase()
}

function isParticipantTeacher(participant: Participant, localIdentity: string, teacherRoleHint?: boolean): boolean {
  const metaRaw = participant.metadata
  if (metaRaw) {
    try {
      const parsed = JSON.parse(metaRaw) as { role?: string }
      const r = (parsed.role || "").toLowerCase()
      if (r.includes("teacher") || r.includes("instructor")) return true
    } catch {
      if (metaRaw.toLowerCase().includes("teacher") || metaRaw.toLowerCase().includes("instructor")) {
        return true
      }
    }
  }
  const attrRole = (participant.attributes?.role || "").toLowerCase()
  if (attrRole.includes("teacher") || attrRole.includes("instructor")) return true
  if (participant.identity === localIdentity && teacherRoleHint) return true
  return false
}

function QualityBadge({ participant }: { participant: Participant }) {
  const { quality } = useConnectionQualityIndicator({ participant })

  const colorClass =
    quality === ConnectionQuality.Excellent || quality === ConnectionQuality.Good
      ? "text-emerald-400"
      : quality === ConnectionQuality.Poor
      ? "text-amber-400"
      : quality === ConnectionQuality.Lost
      ? "text-rose-400"
      : "text-zinc-400"

  const label =
    quality === ConnectionQuality.Excellent
      ? "Excellent connection"
      : quality === ConnectionQuality.Good
      ? "Good connection"
      : quality === ConnectionQuality.Poor
      ? "Weak connection"
      : quality === ConnectionQuality.Lost
      ? "Connection lost"
      : "Checking connection"

  return (
    <span title={label} className={`inline-flex items-center ${colorClass}`}>
      <Signal className="size-3.5" />
    </span>
  )
}

interface TileProps {
  trackRef: TrackReferenceOrPlaceholder
  isSpeaking: boolean
  isHandRaised: boolean
  isPinned: boolean
  isTeacherTile: boolean
  isLocal: boolean
  onTogglePin: () => void
  compact?: boolean
}

function StageTile({
  trackRef,
  isSpeaking,
  isHandRaised,
  isPinned,
  isTeacherTile,
  isLocal,
  onTogglePin,
  compact = false,
}: TileProps) {
  const participant = trackRef.participant
  const displayName = getParticipantDisplayName(participant)
  const isScreenShare = trackRef.source === Track.Source.ScreenShare
  const hasRealTrack = isTrackReference(trackRef)
  const isVideoActive =
    hasRealTrack &&
    trackRef.publication &&
    !trackRef.publication.isMuted &&
    Boolean(trackRef.publication.track)

  const micPub = participant.getTrackPublication(Track.Source.Microphone)
  const isMicMuted = !micPub || micPub.isMuted

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl bg-zinc-900 border transition-all flex items-center justify-center ${
        isScreenShare ? "aspect-video w-full h-full" : compact ? "aspect-video min-h-[120px]" : "min-h-[210px] h-full w-full"
      } ${
        isSpeaking && !isScreenShare
          ? "border-brand-orange ring-2 ring-brand-orange/60 shadow-lg shadow-brand-orange/10"
          : "border-zinc-800 hover:border-zinc-700"
      }`}
    >
      {/* Active Video or Screen Share Track */}
      {isVideoActive && hasRealTrack ? (
        <VideoTrack
          trackRef={trackRef}
          className={`w-full h-full ${
            isScreenShare ? "object-contain bg-black" : "object-cover"
          }`}
        />
      ) : (
        <div className="flex flex-col items-center justify-center gap-2.5 p-4 text-center">
          <div
            className={`${
              compact ? "size-12 text-sm" : "size-20 text-xl"
            } rounded-full flex items-center justify-center font-extrabold border-2 transition-transform ${
              isSpeaking
                ? "bg-brand-orange text-white border-amber-300 scale-105"
                : "bg-zinc-800 text-zinc-200 border-zinc-700"
            }`}
          >
            {displayName ? getParticipantInitials(displayName) : <User className="size-7" />}
          </div>
          {!compact && (
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
              <VideoOff className="size-3.5" />
              <span>Camera off</span>
            </div>
          )}
        </div>
      )}

      {/* Top Badges */}
      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-1.5 flex-wrap">
          {isScreenShare && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-brand-orange text-white shadow-sm">
              <MonitorUp className="size-3" />
              Screen Share
            </span>
          )}
          {isTeacherTile && !isScreenShare && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-brand-orange text-white shadow-sm">
              Instructor
            </span>
          )}
          {isHandRaised && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-400 text-zinc-950 shadow-sm animate-bounce">
              <Hand className="size-3" />
              Hand Raised
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onTogglePin}
          className="pointer-events-auto opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity p-1.5 rounded-lg bg-black/65 hover:bg-black/85 text-white border border-white/10 cursor-pointer"
          title={isPinned ? "Unpin stage" : "Pin to main stage"}
          aria-label={isPinned ? "Unpin participant" : "Pin participant"}
        >
          {isPinned ? <PinOff className="size-3.5" /> : <Pin className="size-3.5" />}
        </button>
      </div>

      {/* Bottom Name & Audio Overlay */}
      <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-xs font-bold text-white truncate">
            {displayName} {isLocal ? "(You)" : ""}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 bg-black/50 px-2 py-1 rounded-full border border-white/10">
          <QualityBadge participant={participant} />
          {isMicMuted ? (
            <MicOff className="size-3.5 text-rose-400" />
          ) : (
            <Mic className={`size-3.5 ${isSpeaking ? "text-emerald-400" : "text-white"}`} />
          )}
        </div>
      </div>
    </div>
  )
}

export function LiveSessionStage({
  raisedHands,
  floatingReactions,
  localIdentity,
  teacherRoleHint,
}: LiveSessionStageProps) {
  const [layoutMode, setLayoutMode] = React.useState<"auto" | "grid">("auto")
  const [pinnedKey, setPinnedKey] = React.useState<string | null>(null)

  const participants = useParticipants()
  const speakingParticipants = useSpeakingParticipants()
  const speakingSet = React.useMemo(
    () => new Set(speakingParticipants.map((p) => p.identity)),
    [speakingParticipants]
  )

  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false }
  )

  const getTrackKey = (t: TrackReferenceOrPlaceholder) =>
    `${t.participant.identity}:${t.source}`

  const screenShareTracks = React.useMemo(
    () => tracks.filter((t) => t.source === Track.Source.ScreenShare && isTrackReference(t)),
    [tracks]
  )

  const cameraTracks = React.useMemo(() => {
    const cams = tracks.filter((t) => t.source === Track.Source.Camera)
    // Put teacher first, then speaking participants, then others
    return [...cams].sort((a, b) => {
      const aTeacher = isParticipantTeacher(a.participant, localIdentity, teacherRoleHint) ? 0 : 1
      const bTeacher = isParticipantTeacher(b.participant, localIdentity, teacherRoleHint) ? 0 : 1
      if (aTeacher !== bTeacher) return aTeacher - bTeacher
      if (a.participant.isLocal !== b.participant.isLocal) return a.participant.isLocal ? 1 : -1
      return getParticipantDisplayName(a.participant).localeCompare(
        getParticipantDisplayName(b.participant)
      )
    })
  }, [tracks, localIdentity, teacherRoleHint])

  const spotlightTrack: TrackReferenceOrPlaceholder | null = React.useMemo(() => {
    if (layoutMode === "grid") return null
    if (pinnedKey) {
      const found = tracks.find((t) => getTrackKey(t) === pinnedKey)
      if (found) return found
    }
    if (screenShareTracks.length > 0) return screenShareTracks[0]
    if (cameraTracks.length > 2) return cameraTracks[0]
    return null
  }, [layoutMode, pinnedKey, tracks, screenShareTracks, cameraTracks])

  const gridTracks = React.useMemo(() => {
    if (!spotlightTrack) {
      return [...screenShareTracks, ...cameraTracks]
    }
    const spotKey = getTrackKey(spotlightTrack)
    return [...screenShareTracks, ...cameraTracks].filter((t) => getTrackKey(t) !== spotKey)
  }, [spotlightTrack, screenShareTracks, cameraTracks])

  const getGridColsClass = (count: number) => {
    if (count <= 1) return "grid-cols-1"
    if (count === 2) return "grid-cols-1 md:grid-cols-2"
    if (count <= 4) return "grid-cols-1 sm:grid-cols-2"
    if (count <= 6) return "grid-cols-2 lg:grid-cols-3"
    return "grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
  }

  return (
    <div className="relative flex-1 flex flex-col min-h-0 p-3 md:p-4 gap-3 bg-zinc-950 overflow-hidden">
      {/* Stage Sub-Header: View Switcher */}
      <div className="flex items-center justify-between gap-2 px-1 shrink-0">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          {screenShareTracks.length > 0 && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-orange/20 text-brand-orange border border-brand-orange/30 text-[11px] font-bold">
              <Monitor className="size-3.5" />
              Screen sharing active
            </span>
          )}
          <span className="text-[11px] font-medium text-zinc-400">
            {participants.length} {participants.length === 1 ? "participant" : "participants"} in room
          </span>
        </div>

        <div className="flex items-center gap-1.5 bg-zinc-900 p-1 rounded-xl border border-zinc-800">
          <button
            type="button"
            onClick={() => setLayoutMode("auto")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
              layoutMode === "auto"
                ? "bg-brand-orange text-white"
                : "text-zinc-300 hover:bg-zinc-800"
            }`}
          >
            <Maximize2 className="size-3" />
            <span>Stage</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPinnedKey(null)
              setLayoutMode("grid")
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
              layoutMode === "grid"
                ? "bg-brand-orange text-white"
                : "text-zinc-300 hover:bg-zinc-800"
            }`}
          >
            <LayoutGrid className="size-3" />
            <span>Grid</span>
          </button>
        </div>
      </div>

      {/* Main Video Canvas */}
      {spotlightTrack ? (
        <div className="flex-1 flex flex-col lg:flex-row gap-3 min-h-0">
          <div className="flex-1 min-h-[260px] flex">
            <StageTile
              trackRef={spotlightTrack}
              isSpeaking={speakingSet.has(spotlightTrack.participant.identity)}
              isHandRaised={Boolean(raisedHands[spotlightTrack.participant.identity])}
              isPinned={pinnedKey === getTrackKey(spotlightTrack)}
              isTeacherTile={isParticipantTeacher(
                spotlightTrack.participant,
                localIdentity,
                teacherRoleHint
              )}
              isLocal={spotlightTrack.participant.isLocal}
              onTogglePin={() => {
                const key = getTrackKey(spotlightTrack)
                setPinnedKey((prev) => (prev === key ? null : key))
              }}
            />
          </div>

          {gridTracks.length > 0 && (
            <div className="flex lg:flex-col gap-2.5 lg:w-64 overflow-x-auto lg:overflow-y-auto shrink-0 pb-1 lg:pb-0">
              {gridTracks.map((trackRef) => {
                const key = getTrackKey(trackRef)
                return (
                  <div key={key} className="w-48 lg:w-full shrink-0">
                    <StageTile
                      compact
                      trackRef={trackRef}
                      isSpeaking={speakingSet.has(trackRef.participant.identity)}
                      isHandRaised={Boolean(raisedHands[trackRef.participant.identity])}
                      isPinned={pinnedKey === key}
                      isTeacherTile={isParticipantTeacher(
                        trackRef.participant,
                        localIdentity,
                        teacherRoleHint
                      )}
                      isLocal={trackRef.participant.isLocal}
                      onTogglePin={() => setPinnedKey(key)}
                    />
                  </div>
                )
              })}
            </div>
          )}
        </div>
      ) : (
        <div
          className={`flex-1 grid ${getGridColsClass(
            gridTracks.length
          )} gap-3 min-h-0 auto-rows-fr overflow-y-auto`}
        >
          {gridTracks.map((trackRef) => {
            const key = getTrackKey(trackRef)
            return (
              <StageTile
                key={key}
                trackRef={trackRef}
                isSpeaking={speakingSet.has(trackRef.participant.identity)}
                isHandRaised={Boolean(raisedHands[trackRef.participant.identity])}
                isPinned={pinnedKey === key}
                isTeacherTile={isParticipantTeacher(
                  trackRef.participant,
                  localIdentity,
                  teacherRoleHint
                )}
                isLocal={trackRef.participant.isLocal}
                onTogglePin={() => {
                  setLayoutMode("auto")
                  setPinnedKey(key)
                }}
              />
            )
          })}
        </div>
      )}

      {/* Floating Emoji Reactions Overlay */}
      {floatingReactions.length > 0 && (
        <div className="pointer-events-none fixed bottom-24 left-6 z-40 flex flex-col gap-2">
          {floatingReactions.map((r) => (
            <div
              key={r.id}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-zinc-900/90 border border-brand-orange/50 text-white shadow-xl backdrop-blur-md animate-in slide-in-from-bottom-4 fade-in duration-300"
            >
              <span className="text-xl leading-none">{r.emoji}</span>
              <span className="text-xs font-bold text-amber-300">{r.senderName}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
