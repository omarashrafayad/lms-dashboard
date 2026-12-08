"use client"

import * as React from "react"
import {
  useChat,
  useLocalParticipantPermissions,
  useParticipants,
  useSpeakingParticipants,
} from "@livekit/components-react"
import { Participant, Track } from "livekit-client"
import {
  Send,
  MessageSquare,
  Users,
  BarChart3,
  X,
  Hand,
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"
import { ActiveClassroomPoll } from "../types/liveSession.types"

interface LiveSessionSidebarProps {
  isOpen: boolean
  activeTab: "chat" | "participants" | "polls"
  onTabChange: (tab: "chat" | "participants" | "polls") => void
  onClose: () => void
  isTeacher: boolean
  localIdentity: string
  raisedHands: Record<string, boolean>
  onClearAllHands: () => void
  activePoll: ActiveClassroomPoll | null
  onCreatePoll: (question: string, options: string[]) => void
  onVotePoll: (pollId: string, optionIndex: number) => void
  onClosePoll: (pollId: string) => void
}

function formatMsgTime(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
  } catch {
    return ""
  }
}

export function LiveSessionSidebar({
  isOpen,
  activeTab,
  onTabChange,
  onClose,
  isTeacher,
  localIdentity,
  raisedHands,
  onClearAllHands,
  activePoll,
  onCreatePoll,
  onVotePoll,
  onClosePoll,
}: LiveSessionSidebarProps) {
  const { chatMessages, send, isSending } = useChat()
  const localPermissions = useLocalParticipantPermissions()
  const canPublishData = localPermissions ? localPermissions.canPublishData !== false : true
  const participants = useParticipants()
  const speakingParticipants = useSpeakingParticipants()
  const speakingSet = React.useMemo(
    () => new Set(speakingParticipants.map((p) => p.identity)),
    [speakingParticipants]
  )

  const [draft, setDraft] = React.useState("")
  const [chatError, setChatError] = React.useState<string | null>(null)
  const chatEndRef = React.useRef<HTMLDivElement>(null)

  // Quick Poll creation form state (teacher only)
  const [pollQuestion, setPollQuestion] = React.useState("")
  const [pollOptions, setPollOptions] = React.useState<string[]>(["", ""])

  React.useEffect(() => {
    if (isOpen && activeTab === "chat") {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }
  }, [chatMessages.length, isOpen, activeTab])

  const raisedCount = React.useMemo(
    () => Object.values(raisedHands).filter(Boolean).length,
    [raisedHands]
  )

  const sortedParticipants = React.useMemo(() => {
    return [...participants].sort((a: Participant, b: Participant) => {
      const aHand = raisedHands[a.identity] ? 0 : 1
      const bHand = raisedHands[b.identity] ? 0 : 1
      if (aHand !== bHand) return aHand - bHand
      if (a.isLocal !== b.isLocal) return a.isLocal ? -1 : 1
      return (a.name || a.identity).localeCompare(b.name || b.identity)
    })
  }, [participants, raisedHands])

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = draft.trim()
    if (!trimmed || isSending) return
    if (!canPublishData) {
      setChatError(
        "Your LiveKit access token does not allow publishing chat/data (canPublishData is false on the server)."
      )
      return
    }
    setChatError(null)
    try {
      await send(trimmed)
      setDraft("")
    } catch {
      setChatError(
        "Chat message could not be delivered. Your session permissions may restrict chat publishing."
      )
    }
  }

  const handlePublishPoll = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanQ = pollQuestion.trim()
    const cleanOpts = pollOptions.map((o) => o.trim()).filter(Boolean)
    if (!cleanQ || cleanOpts.length < 2) return
    onCreatePoll(cleanQ, cleanOpts)
    setPollQuestion("")
    setPollOptions(["", ""])
  }

  if (!isOpen) return null

  const totalVotes = activePoll ? Object.keys(activePoll.votes).length : 0
  const myVote = activePoll ? activePoll.votes[localIdentity] : undefined

  return (
    <aside className="fixed inset-y-0 right-0 z-40 w-full sm:w-96 lg:static lg:w-92 bg-zinc-900 border-l border-zinc-800 flex flex-col shrink-0 shadow-2xl lg:shadow-none">
      {/* Header Tabs */}
      <div className="p-3 border-b border-zinc-800 flex items-center justify-between gap-2 bg-zinc-950/60">
        <div className="flex items-center gap-1 flex-1 bg-zinc-900 p-1 rounded-xl border border-zinc-800">
          <button
            type="button"
            onClick={() => onTabChange("chat")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              activeTab === "chat"
                ? "bg-brand-orange text-white"
                : "text-zinc-300 hover:bg-zinc-800"
            }`}
          >
            <MessageSquare className="size-3.5" />
            <span>Chat</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange("participants")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              activeTab === "participants"
                ? "bg-brand-orange text-white"
                : "text-zinc-300 hover:bg-zinc-800"
            }`}
          >
            <Users className="size-3.5" />
            <span>People ({participants.length})</span>
            {raisedCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-400 text-zinc-950 font-extrabold">
                {raisedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onTabChange("polls")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              activeTab === "polls"
                ? "bg-brand-orange text-white"
                : "text-zinc-300 hover:bg-zinc-800"
            }`}
          >
            <BarChart3 className="size-3.5" />
            <span>Polls</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
          aria-label="Close panel"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Tab 1: Chat */}
      {activeTab === "chat" && (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="px-4 py-2 bg-zinc-950/40 border-b border-zinc-800/80 text-[11px] text-zinc-400">
            Messages are temporary and visible only to participants currently in this live session.
          </div>

          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
            {chatMessages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 py-12 text-zinc-500">
                <MessageSquare className="size-8 opacity-40" />
                <p className="text-xs font-semibold text-zinc-400">No messages yet</p>
                <p className="text-[11px] max-w-[220px]">
                  Start the conversation with your instructor and classmates.
                </p>
              </div>
            ) : (
              chatMessages.map((msg, idx) => {
                const isSelf = msg.from?.identity === localIdentity
                const senderLabel = msg.from?.name || msg.from?.identity || "Participant"
                return (
                  <div
                    key={`${msg.timestamp}-${idx}`}
                    className={`flex flex-col gap-1 ${isSelf ? "items-end" : "items-start"}`}
                  >
                    <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 px-1">
                      <span className="font-bold text-zinc-300">
                        {isSelf ? "You" : senderLabel}
                      </span>
                      <span>•</span>
                      <span>{formatMsgTime(msg.timestamp)}</span>
                    </div>
                    <div
                      className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed break-words ${
                        isSelf
                          ? "bg-brand-orange text-white font-medium rounded-br-xs"
                          : "bg-zinc-800 text-zinc-100 rounded-bl-xs border border-zinc-700/70"
                      }`}
                    >
                      {msg.message}
                    </div>
                  </div>
                )
              })
            )}
            <div ref={chatEndRef} />
          </div>

          {!canPublishData && (
            <div className="mx-3 mb-2 p-2.5 rounded-xl bg-amber-950/70 border border-amber-700/60 text-amber-200 text-[11px] flex items-start gap-2">
              <AlertCircle className="size-4 shrink-0 mt-0.5 text-brand-orange" />
              <span>
                Chat sending is currently disabled by server token permissions (
                <code>canPublishData: false</code> for this role).
              </span>
            </div>
          )}

          {chatError && (
            <div className="mx-3 mb-2 p-2.5 rounded-xl bg-rose-950/80 border border-rose-700/70 text-rose-200 text-[11px] flex items-start gap-2">
              <AlertCircle className="size-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{chatError}</span>
            </div>
          )}

          <form
            onSubmit={handleSendChat}
            className="p-3 border-t border-zinc-800 bg-zinc-950/60 flex items-center gap-2"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={!canPublishData}
              placeholder={
                canPublishData ? "Write a message..." : "Chat sending disabled by server..."
              }
              maxLength={1000}
              aria-label="Chat message"
              className="flex-1 bg-zinc-900 border border-zinc-700 focus:border-brand-orange rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500 outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!canPublishData || !draft.trim() || isSending}
              className="p-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all shrink-0"
              aria-label="Send message"
            >
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}

      {/* Tab 2: Participants */}
      {activeTab === "participants" && (
        <div className="flex-1 flex flex-col min-h-0">
          {isTeacher && raisedCount > 0 && (
            <div className="p-3 border-b border-zinc-800 bg-amber-950/30 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <Hand className="size-3.5" />
                {raisedCount} {raisedCount === 1 ? "student" : "students"} raised hand
              </span>
              <button
                type="button"
                onClick={onClearAllHands}
                className="px-2.5 py-1 rounded-lg bg-brand-orange hover:brightness-105 text-white text-[11px] font-bold cursor-pointer"
              >
                Lower All
              </button>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
            {sortedParticipants.map((p) => {
              const name = p.name || p.identity
              const isHand = Boolean(raisedHands[p.identity])
              const isSpeaking = speakingSet.has(p.identity)
              const micPub = p.getTrackPublication(Track.Source.Microphone)
              const camPub = p.getTrackPublication(Track.Source.Camera)
              const screenPub = p.getTrackPublication(Track.Source.ScreenShare)
              const micOn = Boolean(micPub && !micPub.isMuted)
              const camOn = Boolean(camPub && !camPub.isMuted)
              const screenOn = Boolean(screenPub && !screenPub.isMuted)

              return (
                <div
                  key={p.identity}
                  className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
                    isHand
                      ? "bg-amber-950/30 border-amber-500/40"
                      : isSpeaking
                      ? "bg-zinc-800/80 border-brand-orange/50"
                      : "bg-zinc-950/50 border-zinc-800"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`size-9 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                        isSpeaking
                          ? "bg-brand-orange text-white"
                          : "bg-zinc-800 text-zinc-200"
                      }`}
                    >
                      {name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-bold text-white truncate">
                        {name} {p.isLocal ? "(You)" : ""}
                      </span>
                      <span className="text-[10px] text-zinc-400">
                        {isSpeaking ? "Speaking" : "Connected"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isHand && (
                      <span
                        title="Hand raised"
                        className="p-1.5 rounded-lg bg-amber-400 text-zinc-950"
                      >
                        <Hand className="size-3.5" />
                      </span>
                    )}
                    {screenOn && (
                      <span
                        title="Sharing screen"
                        className="p-1.5 rounded-lg bg-brand-orange/20 text-brand-orange"
                      >
                        <MonitorUp className="size-3.5" />
                      </span>
                    )}
                    <span
                      title={micOn ? "Mic on" : "Mic muted"}
                      className={`p-1.5 rounded-lg ${
                        micOn ? "bg-emerald-500/15 text-emerald-400" : "bg-zinc-800 text-rose-400"
                      }`}
                    >
                      {micOn ? <Mic className="size-3.5" /> : <MicOff className="size-3.5" />}
                    </span>
                    <span
                      title={camOn ? "Camera on" : "Camera off"}
                      className={`p-1.5 rounded-lg ${
                        camOn ? "bg-emerald-500/15 text-emerald-400" : "bg-zinc-800 text-zinc-500"
                      }`}
                    >
                      {camOn ? <Video className="size-3.5" /> : <VideoOff className="size-3.5" />}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Tab 3: Live Quick Polls */}
      {activeTab === "polls" && (
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          {activePoll ? (
            <div className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    activePoll.closed
                      ? "bg-zinc-800 text-zinc-400"
                      : "bg-emerald-500/20 text-emerald-400"
                  }`}
                >
                  {activePoll.closed ? "Poll Closed" : "Live Poll"}
                </span>
                <span className="text-[11px] text-zinc-400">
                  {totalVotes} {totalVotes === 1 ? "vote" : "votes"}
                </span>
              </div>

              <h4 className="text-sm font-bold text-white leading-snug">
                {activePoll.question}
              </h4>

              <div className="flex flex-col gap-2">
                {activePoll.options.map((opt, idx) => {
                  const count = Object.values(activePoll.votes).filter((v) => v === idx).length
                  const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0
                  const chosen = myVote === idx

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={activePoll.closed}
                      onClick={() => onVotePoll(activePoll.pollId, idx)}
                      className={`relative overflow-hidden p-3 rounded-xl border text-left transition-all cursor-pointer disabled:cursor-default ${
                        chosen
                          ? "border-brand-orange bg-brand-orange/15"
                          : "border-zinc-800 bg-zinc-900 hover:border-zinc-700"
                      }`}
                    >
                      <div
                        className="absolute inset-y-0 left-0 bg-brand-orange/20 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                      <div className="relative z-10 flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-white flex items-center gap-1.5">
                          {chosen && <CheckCircle2 className="size-3.5 text-brand-orange" />}
                          {opt}
                        </span>
                        <span className="text-[11px] font-bold text-zinc-300">
                          {count} ({pct}%)
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>

              {isTeacher && !activePoll.closed && (
                <button
                  type="button"
                  onClick={() => onClosePoll(activePoll.pollId)}
                  className="mt-1 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold cursor-pointer"
                >
                  Close Poll
                </button>
              )}
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-zinc-950/60 border border-zinc-800 text-center flex flex-col items-center gap-2">
              <BarChart3 className="size-7 text-zinc-500" />
              <p className="text-xs font-bold text-zinc-300">No active classroom poll</p>
              <p className="text-[11px] text-zinc-500">
                {isTeacher
                  ? "Create a quick multiple-choice question below for students."
                  : "When your instructor launches a quick poll, it will appear here."}
              </p>
            </div>
          )}

          {isTeacher && (
            <form
              onSubmit={handlePublishPoll}
              className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800 flex flex-col gap-3"
            >
              <h4 className="text-xs font-extrabold text-brand-orange uppercase tracking-wider">
                Launch Quick Question
              </h4>
              <input
                type="text"
                value={pollQuestion}
                onChange={(e) => setPollQuestion(e.target.value)}
                placeholder="Ask a question..."
                maxLength={200}
                className="bg-zinc-900 border border-zinc-700 focus:border-brand-orange rounded-xl px-3 py-2 text-xs text-white outline-none"
              />
              <div className="flex flex-col gap-2">
                {pollOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const next = [...pollOptions]
                        next[idx] = e.target.value
                        setPollOptions(next)
                      }}
                      placeholder={`Option ${idx + 1}`}
                      maxLength={100}
                      className="flex-1 bg-zinc-900 border border-zinc-700 focus:border-brand-orange rounded-xl px-3 py-1.5 text-xs text-white outline-none"
                    />
                    {pollOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() =>
                          setPollOptions((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="p-1.5 rounded-lg bg-zinc-800 hover:bg-rose-900/60 text-zinc-400 hover:text-rose-300 cursor-pointer"
                        aria-label="Remove option"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {pollOptions.length < 4 && (
                <button
                  type="button"
                  onClick={() => setPollOptions((prev) => [...prev, ""])}
                  className="inline-flex items-center justify-center gap-1 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] font-bold cursor-pointer"
                >
                  <Plus className="size-3.5" />
                  Add Option
                </button>
              )}
              <button
                type="submit"
                disabled={
                  !pollQuestion.trim() ||
                  pollOptions.map((o) => o.trim()).filter(Boolean).length < 2
                }
                className="py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                Send Poll to Classroom
              </button>
            </form>
          )}
        </div>
      )}
    </aside>
  )
}
