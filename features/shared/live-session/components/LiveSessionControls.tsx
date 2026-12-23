"use client"

import * as React from "react"
import {
  useTrackToggle,
  useMediaDeviceSelect,
  useParticipants,
} from "@livekit/components-react"
import { Track } from "livekit-client"
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  MonitorOff,
  Hand,
  Smile,
  MessageSquare,
  Users,
  PhoneOff,
  Power,
  ChevronUp,
  Check,
  Volume2,
} from "lucide-react"
import { toast } from "sonner"

const REACTION_OPTIONS = [
  { emoji: "👍", label: "Like" },
  { emoji: "👏", label: "Clap" },
  { emoji: "❤️", label: "Heart" },
  { emoji: "😂", label: "Laugh" },
  { emoji: "❓", label: "Question" },
]

interface LiveSessionControlsProps {
  canPublish: boolean
  canPublishScreenShare: boolean
  isTeacher: boolean
  isHandRaised: boolean
  onToggleRaiseHand: () => void
  onSendReaction: (emoji: string, label: string) => void
  isSidebarOpen: boolean
  activeSidebarTab: "chat" | "participants" | "polls"
  onToggleSidebarTab: (tab: "chat" | "participants" | "polls") => void
  unreadChatCount: number
  raisedHandsCount: number
  onLeaveSession: () => void
  onRequestEndSession: () => void
  isLeaving: boolean
}

function handleDeviceError(err: Error, label: string) {
  const msg = (err?.message || "").toLowerCase()
  if (msg.includes("permission") || msg.includes("notallowed") || msg.includes("denied")) {
    toast.error(`${label} permission denied. Please allow access in your browser settings.`)
  } else if (msg.includes("notfound") || msg.includes("device")) {
    toast.error(`No ${label.toLowerCase()} device was found on your system.`)
  } else {
    toast.error(`Could not access ${label.toLowerCase()}: ${err.message}`)
  }
}

export function LiveSessionControls({
  canPublish,
  canPublishScreenShare,
  isTeacher,
  isHandRaised,
  onToggleRaiseHand,
  onSendReaction,
  isSidebarOpen,
  activeSidebarTab,
  onToggleSidebarTab,
  unreadChatCount,
  raisedHandsCount,
  onLeaveSession,
  onRequestEndSession,
  isLeaving,
}: LiveSessionControlsProps) {
  const participants = useParticipants()
  const [openMenu, setOpenMenu] = React.useState<"audio" | "video" | "reactions" | null>(null)
  const menuContainerRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setOpenMenu(null)
      }
    }
    document.addEventListener("mousedown", onDocClick)
    return () => document.removeEventListener("mousedown", onDocClick)
  }, [])

  const micToggle = useTrackToggle({
    source: Track.Source.Microphone,
    onDeviceError: (err) => handleDeviceError(err, "Microphone"),
  })

  const camToggle = useTrackToggle({
    source: Track.Source.Camera,
    onDeviceError: (err) => handleDeviceError(err, "Camera"),
  })

  const screenToggle = useTrackToggle({
    source: Track.Source.ScreenShare,
    onDeviceError: (err) => {
      const msg = (err?.message || "").toLowerCase()
      if (!msg.includes("cancel") && !msg.includes("abort") && !msg.includes("permission denied by user")) {
        handleDeviceError(err, "Screen share")
      }
    },
  })

  const audioInputs = useMediaDeviceSelect({ kind: "audioinput" })
  const audioOutputs = useMediaDeviceSelect({ kind: "audiooutput" })
  const videoInputs = useMediaDeviceSelect({ kind: "videoinput" })

  const allowScreenShare = canPublishScreenShare || isTeacher

  return (
    <footer
      ref={menuContainerRef}
      className="relative z-30 border-t border-zinc-800 bg-zinc-900/95 backdrop-blur-md px-3 md:px-6 py-3 flex flex-wrap items-center justify-between gap-2 shrink-0"
    >
      {/* Left: Media Controls (Mic, Cam, Screen Share) */}
      <div className="flex items-center gap-2">
        {/* Microphone Split Button */}
        <div className="relative flex items-center">
          <button
            type="button"
            disabled={!canPublish || micToggle.pending}
            onClick={() => micToggle.toggle()}
            title={
              !canPublish
                ? "Microphone disabled by session settings"
                : micToggle.enabled
                ? "Mute microphone"
                : "Unmute microphone"
            }
            aria-label={micToggle.enabled ? "Mute microphone" : "Unmute microphone"}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-l-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              micToggle.enabled
                ? "bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700"
                : "bg-rose-600 hover:bg-rose-700 text-white border border-rose-500"
            }`}
          >
            {micToggle.enabled ? <Mic className="size-4" /> : <MicOff className="size-4" />}
            <span className="hidden sm:inline">{micToggle.enabled ? "Mute" : "Unmute"}</span>
          </button>

          <button
            type="button"
            onClick={() => setOpenMenu((prev) => (prev === "audio" ? null : "audio"))}
            title="Select microphone & speaker"
            aria-label="Audio device settings"
            className="px-1.5 py-2.5 rounded-r-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-l-0 border-zinc-700 cursor-pointer"
          >
            <ChevronUp className="size-4" />
          </button>

          {openMenu === "audio" && (
            <div className="absolute bottom-14 left-0 w-72 max-w-[calc(100vw-2rem)] rounded-2xl bg-zinc-900 border border-zinc-700 shadow-2xl p-2 flex flex-col gap-2 z-50">
              <div className="px-2 pt-1 text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">
                Microphone
              </div>
              {audioInputs.devices.length > 0 ? (
                audioInputs.devices.map((d) => (
                  <button
                    key={d.deviceId}
                    type="button"
                    onClick={() => {
                      void audioInputs.setActiveMediaDevice(d.deviceId)
                      setOpenMenu(null)
                    }}
                    className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs text-left hover:bg-zinc-800 text-zinc-200 cursor-pointer"
                  >
                    <span className="truncate">{d.label || "Microphone"}</span>
                    {audioInputs.activeDeviceId === d.deviceId && (
                      <Check className="size-3.5 text-brand-orange shrink-0" />
                    )}
                  </button>
                ))
              ) : (
                <div className="px-2.5 py-1.5 text-[11px] text-zinc-500">
                  No microphones detected
                </div>
              )}

              {audioOutputs.devices.length > 0 && (
                <>
                  <div className="px-2 pt-2 border-t border-zinc-800 text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 flex items-center gap-1">
                    <Volume2 className="size-3" /> Speaker
                  </div>
                  {audioOutputs.devices.map((d) => (
                    <button
                      key={d.deviceId}
                      type="button"
                      onClick={() => {
                        void audioOutputs.setActiveMediaDevice(d.deviceId)
                        setOpenMenu(null)
                      }}
                      className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs text-left hover:bg-zinc-800 text-zinc-200 cursor-pointer"
                    >
                      <span className="truncate">{d.label || "Speaker"}</span>
                      {audioOutputs.activeDeviceId === d.deviceId && (
                        <Check className="size-3.5 text-brand-orange shrink-0" />
                      )}
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>

        {/* Camera Split Button */}
        <div className="relative flex items-center">
          <button
            type="button"
            disabled={!canPublish || camToggle.pending}
            onClick={() => camToggle.toggle()}
            title={
              !canPublish
                ? "Camera disabled by session settings"
                : camToggle.enabled
                ? "Turn camera off"
                : "Turn camera on"
            }
            aria-label={camToggle.enabled ? "Turn camera off" : "Turn camera on"}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-l-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              camToggle.enabled
                ? "bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700"
                : "bg-rose-600 hover:bg-rose-700 text-white border border-rose-500"
            }`}
          >
            {camToggle.enabled ? <Video className="size-4" /> : <VideoOff className="size-4" />}
            <span className="hidden sm:inline">{camToggle.enabled ? "Cam On" : "Cam Off"}</span>
          </button>

          <button
            type="button"
            onClick={() => setOpenMenu((prev) => (prev === "video" ? null : "video"))}
            title="Select camera"
            aria-label="Camera device settings"
            className="px-1.5 py-2.5 rounded-r-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-l-0 border-zinc-700 cursor-pointer"
          >
            <ChevronUp className="size-4" />
          </button>

          {openMenu === "video" && (
            <div className="absolute bottom-14 left-0 w-72 max-w-[calc(100vw-2rem)] rounded-2xl bg-zinc-900 border border-zinc-700 shadow-2xl p-2 flex flex-col gap-1 z-50">
              <div className="px-2 pt-1 text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">
                Camera
              </div>
              {videoInputs.devices.length > 0 ? (
                videoInputs.devices.map((d) => (
                  <button
                    key={d.deviceId}
                    type="button"
                    onClick={() => {
                      void videoInputs.setActiveMediaDevice(d.deviceId)
                      setOpenMenu(null)
                    }}
                    className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs text-left hover:bg-zinc-800 text-zinc-200 cursor-pointer"
                  >
                    <span className="truncate">{d.label || "Camera"}</span>
                    {videoInputs.activeDeviceId === d.deviceId && (
                      <Check className="size-3.5 text-brand-orange shrink-0" />
                    )}
                  </button>
                ))
              ) : (
                <div className="px-2.5 py-1.5 text-[11px] text-zinc-500">
                  No cameras detected
                </div>
              )}
            </div>
          )}
        </div>

        {/* Screen Share */}
        {allowScreenShare && (
          <button
            type="button"
            disabled={screenToggle.pending}
            onClick={() => screenToggle.toggle()}
            title={screenToggle.enabled ? "Stop sharing screen" : "Share your screen"}
            aria-label={screenToggle.enabled ? "Stop screen share" : "Start screen share"}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer disabled:opacity-40 ${
              screenToggle.enabled
                ? "bg-brand-orange text-white border-amber-300 shadow-md"
                : "bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700"
            }`}
          >
            {screenToggle.enabled ? (
              <MonitorOff className="size-4" />
            ) : (
              <MonitorUp className="size-4" />
            )}
            <span className="hidden md:inline">
              {screenToggle.enabled ? "Stop Sharing" : "Share Screen"}
            </span>
          </button>
        )}
      </div>

      {/* Center: Classroom Engagement & Panel Toggles */}
      <div className="flex items-center gap-2">
        {/* Raise Hand */}
        <button
          type="button"
          onClick={onToggleRaiseHand}
          aria-pressed={isHandRaised}
          aria-label={isHandRaised ? "Lower hand" : "Raise hand"}
          className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            isHandRaised
              ? "bg-amber-400 text-zinc-950 border-amber-300 shadow-md"
              : "bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700"
          }`}
        >
          <Hand className="size-4" />
          <span className="hidden md:inline">{isHandRaised ? "Hand Raised" : "Raise Hand"}</span>
        </button>

        {/* Emoji Reactions */}
        <div className="relative">
          <button
            type="button"
            onClick={() =>
              setOpenMenu((prev) => (prev === "reactions" ? null : "reactions"))
            }
            aria-label="Send reaction"
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              openMenu === "reactions"
                ? "bg-brand-orange text-white border-amber-300"
                : "bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700"
            }`}
          >
            <Smile className="size-4" />
            <span className="hidden lg:inline">React</span>
          </button>

          {openMenu === "reactions" && (
            <div className="absolute bottom-14 left-1/2 -translate-x-1/2 flex items-center gap-1.5 p-2 rounded-2xl bg-zinc-900 border border-zinc-700 shadow-2xl z-50">
              {REACTION_OPTIONS.map((item) => (
                <button
                  key={item.emoji}
                  type="button"
                  title={item.label}
                  onClick={() => {
                    onSendReaction(item.emoji, item.label)
                    setOpenMenu(null)
                  }}
                  className="size-10 rounded-xl hover:bg-zinc-800 text-xl flex items-center justify-center transition-transform hover:scale-115 cursor-pointer"
                >
                  {item.emoji}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Chat Toggle */}
        <button
          type="button"
          onClick={() => onToggleSidebarTab("chat")}
          aria-label="Toggle chat"
          className={`relative flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            isSidebarOpen && activeSidebarTab === "chat"
              ? "bg-brand-orange text-white border-amber-300"
              : "bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700"
          }`}
        >
          <MessageSquare className="size-4" />
          <span className="hidden lg:inline">Chat</span>
          {unreadChatCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-rose-600 text-white">
              {unreadChatCount}
            </span>
          )}
        </button>

        {/* Participants Toggle */}
        <button
          type="button"
          onClick={() => onToggleSidebarTab("participants")}
          aria-label="Toggle participants"
          className={`relative flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            isSidebarOpen && activeSidebarTab === "participants"
              ? "bg-brand-orange text-white border-amber-300"
              : "bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700"
          }`}
        >
          <Users className="size-4" />
          <span className="hidden lg:inline">People</span>
          <span className="text-[11px] opacity-80">({participants.length})</span>
          {raisedHandsCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-amber-400 text-zinc-950">
              {raisedHandsCount}✋
            </span>
          )}
        </button>
      </div>

      {/* Right: Leave / End Session */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={isLeaving}
          onClick={onLeaveSession}
          className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-800 hover:bg-rose-600 text-white font-bold text-xs border border-zinc-700 hover:border-rose-500 transition-colors cursor-pointer disabled:opacity-50"
        >
          <PhoneOff className="size-4" />
          <span>{isLeaving ? "Leaving..." : "Leave"}</span>
        </button>

        {isTeacher && (
          <button
            type="button"
            disabled={isLeaving}
            onClick={onRequestEndSession}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md transition-colors cursor-pointer disabled:opacity-50"
          >
            <Power className="size-4" />
            <span className="hidden sm:inline">End Session</span>
          </button>
        )}
      </div>
    </footer>
  )
}
