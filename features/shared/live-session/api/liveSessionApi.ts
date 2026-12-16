import clientAxios from "@/lib/axios/clientAxios"
import { useAuthStore } from "@/stores/useAuthStore"
import {
  JoinLiveSessionResponse,
  LeaveLiveSessionResponse,
  LiveSessionLifecycleResponse,
  SessionRatingResponse,
  SessionRatingsSummaryResponse,
  SubmitSessionRatingRequest,
} from "../types/liveSession.types"

const API_BASE_URL = "https://lmssiteapi.runasp.net/api/v1"

const unwrap = <T>(res: { data: unknown }): T => {
  const raw = res.data as Record<string, unknown> | undefined
  if (raw && typeof raw === "object" && "data" in raw && raw.data !== undefined) {
    return raw.data as T
  }
  return res.data as T
}

export async function startLiveSession(
  sessionId: string
): Promise<LiveSessionLifecycleResponse> {
  const res = await clientAxios.post(`/curriculum/live-sessions/${sessionId}/start`)
  return unwrap<LiveSessionLifecycleResponse>(res)
}

export async function joinLiveSession(
  sessionId: string
): Promise<JoinLiveSessionResponse> {
  const res = await clientAxios.post(`/curriculum/live-sessions/${sessionId}/join`)
  return unwrap<JoinLiveSessionResponse>(res)
}

export async function leaveLiveSession(
  sessionId: string
): Promise<LeaveLiveSessionResponse> {
  const res = await clientAxios.post(`/curriculum/live-sessions/${sessionId}/leave`)
  return unwrap<LeaveLiveSessionResponse>(res)
}

export async function endLiveSession(
  sessionId: string
): Promise<LiveSessionLifecycleResponse> {
  const res = await clientAxios.post(`/curriculum/live-sessions/${sessionId}/end`)
  return unwrap<LiveSessionLifecycleResponse>(res)
}

export async function getLiveSessionDetail(
  sessionId: string
): Promise<LiveSessionLifecycleResponse> {
  const res = await clientAxios.get(`/curriculum/live-sessions/${sessionId}`)
  return unwrap<LiveSessionLifecycleResponse>(res)
}

export async function getLiveSessionRatings(
  sessionId: string
): Promise<SessionRatingsSummaryResponse> {
  const res = await clientAxios.get(`/curriculum/live-sessions/${sessionId}/ratings`)
  return unwrap<SessionRatingsSummaryResponse>(res)
}

export async function submitLiveSessionRating(
  sessionId: string,
  payload: SubmitSessionRatingRequest
): Promise<SessionRatingResponse> {
  const res = await clientAxios.post(
    `/curriculum/live-sessions/${sessionId}/ratings`,
    payload
  )
  return unwrap<SessionRatingResponse>(res)
}

/**
 * Best-effort keepalive leave request used only during unexpected tab close / unmount.
 * Explicit Leave button uses `leaveLiveSession`.
 */
export function sendKeepaliveLeave(sessionId: string): void {
  try {
    const token = useAuthStore.getState().token
    const headers: Record<string, string> = {
      Accept: "application/json",
    }
    if (token && token !== "demo-jwt-token") {
      headers.Authorization = token.startsWith("Bearer ") ? token : `Bearer ${token}`
    }
    void fetch(`${API_BASE_URL}/curriculum/live-sessions/${sessionId}/leave`, {
      method: "POST",
      headers,
      keepalive: true,
    })
  } catch {
    // Ignore unload network errors
  }
}
