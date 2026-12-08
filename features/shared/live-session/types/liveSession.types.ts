export type LiveSessionConnectionPhase =
  | "initial"
  | "requestingCredentials"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected"
  | "endingSession"
  | "ended"
  | "error"

/** Response returned by /api/v1/curriculum/live-sessions/{id}/start and /end */
export interface LiveSessionLifecycleResponse {
  id: string
  title: string
  teacherId: string
  courseId: string | null
  scheduledStart: string
  scheduledEnd: string
  status: string
  roomName: string
  startedAt: string | null
  completedAt: string | null
  maxStudents: number
  allowStudentPublish: boolean
  allowStudentScreenShare: boolean
}

/** Response returned by /api/v1/curriculum/live-sessions/{id}/join */
export interface JoinLiveSessionResponse {
  sessionId: string
  serverUrl: string
  token: string
  roomName: string
  expiresAt: string
  identity: string
  role: string
  sessionStatus: string
  scheduledStart: string
  scheduledEnd: string
  canPublish: boolean
  canPublishScreenShare: boolean
}

/** Response returned by /api/v1/curriculum/live-sessions/{id}/leave */
export interface LeaveLiveSessionResponse {
  sessionId: string
  identity: string
  leftAt: string
  durationSeconds: number
  alreadyLeft: boolean
}

export type LiveRoomDataEvent =
  | {
      type: "RAISE_HAND"
      raised: boolean
      senderIdentity: string
      senderName: string
      timestamp: number
    }
  | {
      type: "CLEAR_ALL_HANDS"
      timestamp: number
    }
  | {
      type: "REACTION"
      emoji: string
      label: string
      senderIdentity: string
      senderName: string
      timestamp: number
    }
  | {
      type: "SESSION_ENDED"
      senderIdentity: string
      senderName: string
      timestamp: number
    }
  | {
      type: "POLL_CREATE"
      pollId: string
      question: string
      options: string[]
      senderName: string
      timestamp: number
    }
  | {
      type: "POLL_VOTE"
      pollId: string
      optionIndex: number
      voterIdentity: string
      timestamp: number
    }
  | {
      type: "POLL_CLOSE"
      pollId: string
      timestamp: number
    }

export interface FloatingReaction {
  id: string
  emoji: string
  label: string
  senderName: string
}

export interface ActiveClassroomPoll {
  pollId: string
  question: string
  options: string[]
  createdBy: string
  closed: boolean
  /** Map of voterIdentity -> chosen optionIndex */
  votes: Record<string, number>
}
