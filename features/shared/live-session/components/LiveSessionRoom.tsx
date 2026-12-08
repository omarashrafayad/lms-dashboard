"use client"

import * as React from "react"
import {
  LiveKitRoom,
  RoomAudioRenderer,
  StartAudio,
  useChat,
  useConnectionState,
  useDataChannel,
  useRoomContext,
} from "@livekit/components-react"
import "@livekit/components-styles"
import {
  ConnectionState,
  DisconnectReason,
  MediaDeviceFailure,
  RoomEvent,
} from "livekit-client"
import {
  AlertTriangle,
  Clock,
  Loader2,
  Power,
  Radio,
  ShieldAlert,
  Volume2,
  WifiOff,
} from "lucide-react"
import { toast } from "sonner"
import {
  ActiveClassroomPoll,
  FloatingReaction,
  JoinLiveSessionResponse,
  LiveRoomDataEvent,
} from "../types/liveSession.types"
import {
  endLiveSession,
  leaveLiveSession,
  sendKeepaliveLeave,
} from "../api/liveSessionApi"
import { LiveSessionStage } from "./LiveSessionStage"
import { LiveSessionSidebar } from "./LiveSessionSidebar"
import { LiveSessionControls } from "./LiveSessionControls"

interface LiveSessionRoomProps {
  sessionId: string
  credentials: JoinLiveSessionResponse
  sessionMeta?: {
    title?: string
    subject?: string
    instructor?: string
  }
  isTeacher: boolean
  onExited: (outcome: "left" | "ended" | "disconnected", durationSeconds?: number) => void
}

interface ClassroomInnerProps extends LiveSessionRoomProps {
  explicitExitRef: React.MutableRefObject<boolean>
}

function ClassroomInner({
  sessionId,
  credentials,
  sessionMeta,
  isTeacher,
  onExited,
  explicitExitRef,
}: ClassroomInnerProps) {
  const room = useRoomContext()
  const connectionState = useConnectionState()
  const { chatMessages } = useChat()

  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true)
  const [activeSidebarTab, setActiveSidebarTab] = React.useState<
    "chat" | "participants" | "polls"
  >("chat")
  const [unreadChatCount, setUnreadChatCount] = React.useState(0)
  const lastSeenChatCountRef = React.useRef(0)

  const [raisedHands, setRaisedHands] = React.useState<Record<string, boolean>>({})
  const [floatingReactions, setFloatingReactions] = React.useState<FloatingReaction[]>([])
  const [activePoll, setActivePoll] = React.useState<ActiveClassroomPoll | null>(null)

  const [isLeaving, setIsLeaving] = React.useState(false)
  const [isEnding, setIsEnding] = React.useState(false)
  const [confirmEndOpen, setConfirmEndOpen] = React.useState(false)

  const lastReactionAtRef = React.useRef(0)
  const connectedAtRef = React.useRef<number>(Date.now())
  const [elapsedText, setElapsedText] = React.useState("00:00")

  const localIdentity = credentials.identity || room.localParticipant.identity
  const localDisplayName =
    room.localParticipant.name || credentials.identity || (isTeacher ? "Instructor" : "Student")

  // Track unread chat messages when chat is closed or on another tab
  React.useEffect(() => {
    if (isSidebarOpen && activeSidebarTab === "chat") {
      lastSeenChatCountRef.current = chatMessages.length
      setUnreadChatCount(0)
    } else if (chatMessages.length > lastSeenChatCountRef.current) {
      setUnreadChatCount(chatMessages.length - lastSeenChatCountRef.current)
    }
  }, [chatMessages.length, isSidebarOpen, activeSidebarTab])

  // Elapsed timer
  React.useEffect(() => {
    const id = window.setInterval(() => {
      const secs = Math.max(0, Math.floor((Date.now() - connectedAtRef.current) / 1000))
      const hrs = Math.floor(secs / 3600)
      const mins = Math.floor((secs % 3600) / 60)
      const rem = secs % 60
      if (hrs > 0) {
        setElapsedText(
          `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(rem).padStart(
            2,
            "0"
          )}`
        )
      } else {
        setElapsedText(`${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`)
      }
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  // Clean up raised hand state if a participant leaves
  React.useEffect(() => {
    const onParticipantDisconnected = (participant: { identity: string }) => {
      setRaisedHands((prev) => {
        if (!prev[participant.identity]) return prev
        const next = { ...prev }
        delete next[participant.identity]
        return next
      })
    }
    room.on(RoomEvent.ParticipantDisconnected, onParticipantDisconnected)
    return () => {
      room.off(RoomEvent.ParticipantDisconnected, onParticipantDisconnected)
    }
  }, [room])

  // Best-effort keepalive leave if user closes the tab abruptly
  React.useEffect(() => {
    const onPageHide = () => {
      if (!explicitExitRef.current) {
        sendKeepaliveLeave(sessionId)
      }
    }
    window.addEventListener("pagehide", onPageHide)
    return () => window.removeEventListener("pagehide", onPageHide)
  }, [sessionId])

  const decoder = React.useMemo(() => new TextDecoder(), [])
  const encoder = React.useMemo(() => new TextEncoder(), [])

  const applyDataEvent = React.useCallback(
    (evt: LiveRoomDataEvent) => {
      switch (evt.type) {
        case "RAISE_HAND": {
          setRaisedHands((prev) => ({ ...prev, [evt.senderIdentity]: evt.raised }))
          if (evt.raised && evt.senderIdentity !== localIdentity) {
            toast.info(`${evt.senderName} raised their hand ✋`)
          }
          break
        }
        case "CLEAR_ALL_HANDS": {
          setRaisedHands({})
          break
        }
        case "REACTION": {
          const itemId = `${evt.timestamp}-${Math.random().toString(36).slice(2, 7)}`
          setFloatingReactions((prev) => [
            ...prev.slice(-4),
            {
              id: itemId,
              emoji: evt.emoji,
              label: evt.label,
              senderName: evt.senderName,
            },
          ])
          window.setTimeout(() => {
            setFloatingReactions((prev) => prev.filter((r) => r.id !== itemId))
          }, 3200)
          break
        }
        case "POLL_CREATE": {
          setActivePoll({
            pollId: evt.pollId,
            question: evt.question,
            options: evt.options,
            createdBy: evt.senderName,
            closed: false,
            votes: {},
          })
          toast.info("New classroom poll launched!")
          break
        }
        case "POLL_VOTE": {
          setActivePoll((prev) => {
            if (!prev || prev.pollId !== evt.pollId || prev.closed) return prev
            return {
              ...prev,
              votes: {
                ...prev.votes,
                [evt.voterIdentity]: evt.optionIndex,
              },
            }
          })
          break
        }
        case "POLL_CLOSE": {
          setActivePoll((prev) => {
            if (!prev || prev.pollId !== evt.pollId) return prev
            return { ...prev, closed: true }
          })
          break
        }
        case "SESSION_ENDED": {
          if (!explicitExitRef.current) {
            explicitExitRef.current = true
            toast.info("The instructor has ended this live session.")
            void room.disconnect()
            onExited("ended")
          }
          break
        }
      }
    },
    [localIdentity, room, onExited]
  )

  const { send: sendRoomData } = useDataChannel("lms-classroom", (msg) => {
    try {
      const parsed = JSON.parse(decoder.decode(msg.payload)) as LiveRoomDataEvent
      applyDataEvent(parsed)
    } catch {
      // Ignore malformed data packets
    }
  })

  const publishClassroomEvent = React.useCallback(
    async (evt: LiveRoomDataEvent) => {
      applyDataEvent(evt)
      try {
        await sendRoomData(encoder.encode(JSON.stringify(evt)), { reliable: true })
      } catch {
        toast.error("Unable to broadcast interactive event. Data permissions may be disabled.")
      }
    },
    [applyDataEvent, encoder, sendRoomData]
  )

  const isLocalHandRaised = Boolean(raisedHands[localIdentity])

  const handleToggleRaiseHand = () => {
    void publishClassroomEvent({
      type: "RAISE_HAND",
      raised: !isLocalHandRaised,
      senderIdentity: localIdentity,
      senderName: localDisplayName,
      timestamp: Date.now(),
    })
  }

  const handleClearAllHands = () => {
    void publishClassroomEvent({
      type: "CLEAR_ALL_HANDS",
      timestamp: Date.now(),
    })
  }

  const handleSendReaction = (emoji: string, label: string) => {
    const now = Date.now()
    if (now - lastReactionAtRef.current < 1200) {
      toast.info("Please wait a moment before sending another reaction.")
      return
    }
    lastReactionAtRef.current = now
    void publishClassroomEvent({
      type: "REACTION",
      emoji,
      label,
      senderIdentity: localIdentity,
      senderName: localDisplayName,
      timestamp: now,
    })
  }

  const handleCreatePoll = (question: string, options: string[]) => {
    const pollId = `poll-${Date.now()}`
    void publishClassroomEvent({
      type: "POLL_CREATE",
      pollId,
      question,
      options,
      senderName: localDisplayName,
      timestamp: Date.now(),
    })
  }

  const handleVotePoll = (pollId: string, optionIndex: number) => {
    void publishClassroomEvent({
      type: "POLL_VOTE",
      pollId,
      optionIndex,
      voterIdentity: localIdentity,
      timestamp: Date.now(),
    })
  }

  const handleClosePoll = (pollId: string) => {
    void publishClassroomEvent({
      type: "POLL_CLOSE",
      pollId,
      timestamp: Date.now(),
    })
  }

  const handleToggleSidebarTab = (tab: "chat" | "participants" | "polls") => {
    if (isSidebarOpen && activeSidebarTab === tab) {
      setIsSidebarOpen(false)
    } else {
      setActiveSidebarTab(tab)
      setIsSidebarOpen(true)
    }
  }

  const handleLeaveSession = async () => {
    if (isLeaving || isEnding) return
    setIsLeaving(true)
    explicitExitRef.current = true
    let durationSeconds: number | undefined
    try {
      const res = await leaveLiveSession(sessionId)
      durationSeconds = res.durationSeconds
    } catch {
      // Do not trap user in room if leave call fails
    } finally {
      try {
        await room.disconnect()
      } catch {
        // ignore disconnect errors
      }
      setIsLeaving(false)
      onExited("left", durationSeconds)
    }
  }

  const handleConfirmEndSession = async () => {
    if (!isTeacher || isEnding) return
    setIsEnding(true)
    explicitExitRef.current = true
    try {
      await endLiveSession(sessionId)
      try {
        await sendRoomData(
          encoder.encode(
            JSON.stringify({
              type: "SESSION_ENDED",
              senderIdentity: localIdentity,
              senderName: localDisplayName,
              timestamp: Date.now(),
            } satisfies LiveRoomDataEvent)
          ),
          { reliable: true }
        )
      } catch {
        // Ignore broadcast errors after authoritative end
      }
      await room.disconnect()
      setConfirmEndOpen(false)
      onExited("ended")
    } catch (err) {
      explicitExitRef.current = false
      const msg =
        err instanceof Error ? err.message : "Failed to end session on the server."
      toast.error(msg)
    } finally {
      setIsEnding(false)
    }
  }

  const raisedHandsCount = Object.values(raisedHands).filter(Boolean).length
  const isReconnecting = connectionState === ConnectionState.Reconnecting
  const isConnecting = connectionState === ConnectionState.Connecting

  return (
    <div className="h-[100dvh] w-full flex flex-col bg-zinc-950 text-white overflow-hidden">
      {/* LiveKit Audio Playback Engine */}
      <RoomAudioRenderer />

      {/* Top Classroom Header */}
      <header className="px-4 md:px-6 py-3 border-b border-zinc-800 bg-zinc-900/95 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="size-9 rounded-xl bg-brand-orange text-white flex items-center justify-center shrink-0 shadow-sm">
            <Radio className="size-5 animate-pulse" />
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-sm md:text-base font-extrabold text-white truncate">
                {sessionMeta?.title || credentials.roomName || "Live Classroom"}
              </h1>
              {sessionMeta?.subject && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {sessionMeta.subject}
                </span>
              )}
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                  isTeacher
                    ? "bg-brand-orange text-white"
                    : "bg-zinc-800 text-zinc-200 border border-zinc-700"
                }`}
              >
                {credentials.role || (isTeacher ? "Teacher" : "Student")}
              </span>
            </div>
            {sessionMeta?.instructor && !isTeacher && (
              <span className="text-[11px] text-zinc-400 truncate">
                Instructor: {sessionMeta.instructor}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {!credentials.canPublish && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-300 text-[11px] font-semibold border border-zinc-700">
              <ShieldAlert className="size-3.5 text-amber-400" />
              View Only
            </span>
          )}

          {/* Browser Audio Autoplay Prompt (renders automatically only if blocked) */}
          <StartAudio
            label="Enable Audio"
            className="!px-3 !py-1.5 !rounded-xl !bg-brand-orange !text-white !text-xs !font-bold !inline-flex !items-center !gap-1.5"
          >
            <Volume2 className="size-3.5" />
            <span>Enable Audio</span>
          </StartAudio>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 border border-zinc-700 text-xs font-mono font-bold text-zinc-100">
            <Clock className="size-3.5 text-brand-orange" />
            <span>{elapsedText}</span>
          </div>

          <span
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 ${
              connectionState === ConnectionState.Connected
                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                : isReconnecting
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                : "bg-zinc-800 text-zinc-300 border border-zinc-700"
            }`}
          >
            <span
              className={`size-2 rounded-full ${
                connectionState === ConnectionState.Connected
                  ? "bg-emerald-400"
                  : isReconnecting
                  ? "bg-amber-400 animate-ping"
                  : "bg-zinc-400"
              }`}
            />
            <span className="capitalize">{connectionState}</span>
          </span>
        </div>
      </header>

      {/* Reconnecting / Connecting Banner */}
      {(isReconnecting || isConnecting) && (
        <div className="px-4 py-2 bg-amber-500/20 border-b border-amber-500/40 text-amber-200 text-xs font-semibold flex items-center justify-center gap-2 shrink-0">
          {isReconnecting ? (
            <>
              <WifiOff className="size-4 text-amber-400" />
              <span>Connection interrupted. Reconnecting to classroom...</span>
            </>
          ) : (
            <>
              <Loader2 className="size-4 animate-spin text-brand-orange" />
              <span>Connecting to live classroom...</span>
            </>
          )}
        </div>
      )}

      {/* Main Workspace: Stage + Sidebar */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        <LiveSessionStage
          raisedHands={raisedHands}
          floatingReactions={floatingReactions}
          localIdentity={localIdentity}
          teacherRoleHint={isTeacher}
        />

        <LiveSessionSidebar
          isOpen={isSidebarOpen}
          activeTab={activeSidebarTab}
          onTabChange={setActiveSidebarTab}
          onClose={() => setIsSidebarOpen(false)}
          isTeacher={isTeacher}
          localIdentity={localIdentity}
          raisedHands={raisedHands}
          onClearAllHands={handleClearAllHands}
          activePoll={activePoll}
          onCreatePoll={handleCreatePoll}
          onVotePoll={handleVotePoll}
          onClosePoll={handleClosePoll}
        />
      </div>

      {/* Bottom Controls Bar */}
      <LiveSessionControls
        canPublish={credentials.canPublish}
        canPublishScreenShare={credentials.canPublishScreenShare}
        isTeacher={isTeacher}
        isHandRaised={isLocalHandRaised}
        onToggleRaiseHand={handleToggleRaiseHand}
        onSendReaction={handleSendReaction}
        isSidebarOpen={isSidebarOpen}
        activeSidebarTab={activeSidebarTab}
        onToggleSidebarTab={handleToggleSidebarTab}
        unreadChatCount={unreadChatCount}
        raisedHandsCount={raisedHandsCount}
        onLeaveSession={handleLeaveSession}
        onRequestEndSession={() => setConfirmEndOpen(true)}
        isLeaving={isLeaving || isEnding}
      />

      {/* Teacher End Session Confirmation Dialog */}
      {confirmEndOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-zinc-900 border border-zinc-700 p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center shrink-0">
                <AlertTriangle className="size-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">End Live Session?</h3>
                <p className="text-xs text-zinc-400">
                  This will close the classroom for all connected students.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-zinc-950/70 border border-zinc-800 text-xs text-zinc-300 leading-relaxed">
              If you only want to step out temporarily, use <strong>Leave</strong> instead. Choosing{" "}
              <strong>End Session</strong> marks the lesson as completed on the LMS server.
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={isEnding}
                onClick={() => setConfirmEndOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isEnding}
                onClick={handleConfirmEndSession}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isEnding ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Ending...</span>
                  </>
                ) : (
                  <>
                    <Power className="size-4" />
                    <span>Yes, End Session</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export function LiveSessionRoom(props: LiveSessionRoomProps) {
  const { credentials, onExited, sessionId } = props
  const explicitExitRef = React.useRef(false)

  const handleRoomDisconnected = (reason?: DisconnectReason) => {
    if (explicitExitRef.current) return
    explicitExitRef.current = true

    if (reason === DisconnectReason.ROOM_DELETED) {
      toast.info("The session has ended.")
      onExited("ended")
      return
    }
    if (reason === DisconnectReason.PARTICIPANT_REMOVED) {
      toast.error("You were removed from the classroom.")
    }
    sendKeepaliveLeave(sessionId)
    onExited("disconnected")
  }

  const handleMediaFailure = (failure?: MediaDeviceFailure) => {
    if (failure === MediaDeviceFailure.PermissionDenied) {
      toast.error("Camera or microphone permission was denied by your browser.")
    } else if (failure === MediaDeviceFailure.NotFound) {
      toast.error("No camera or microphone was detected on your device.")
    } else if (failure === MediaDeviceFailure.DeviceInUse) {
      toast.error("Camera or microphone is currently in use by another application.")
    }
  }

  const handleRoomError = (error: Error) => {
    const msg = (error?.message || "").toLowerCase()
    if (msg.includes("permission") || msg.includes("notallowed")) {
      toast.error("Media permission denied. You can still stay connected and update permissions.")
    } else {
      toast.error("A classroom connection issue occurred.")
    }
  }

  return (
    <LiveKitRoom
      serverUrl={credentials.serverUrl}
      token={credentials.token}
      connect={true}
      audio={credentials.canPublish}
      video={credentials.canPublish}
      data-lk-theme="default"
      onDisconnected={handleRoomDisconnected}
      onMediaDeviceFailure={handleMediaFailure}
      onError={handleRoomError}
      options={{
        adaptiveStream: true,
        dynacast: true,
      }}
      style={{ height: "100dvh", width: "100%" }}
    >
      <ClassroomInner {...props} explicitExitRef={explicitExitRef} />
    </LiveKitRoom>
  )
}
