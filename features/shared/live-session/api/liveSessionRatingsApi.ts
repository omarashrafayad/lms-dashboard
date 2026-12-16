import clientAxios from "@/lib/axios/clientAxios"
import type {
  LiveSessionLifecycleResponse,
  SessionRatingResponse,
  SessionRatingsSummaryResponse,
  SubmitSessionRatingRequest,
} from "../types/liveSession.types"

const unwrap = <T>(res: { data: unknown }): T => {
  const raw = res.data as Record<string, unknown> | undefined
  if (raw && typeof raw === "object" && "data" in raw && raw.data !== undefined) {
    return raw.data as T
  }
  return res.data as T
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
  const res = await clientAxios.get(
    `/curriculum/live-sessions/${sessionId}/ratings`
  )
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
