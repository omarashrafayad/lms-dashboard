import clientAxios from "@/lib/axios/clientAxios"
import type {
  ParentChangePasswordPayload,
  ParentMeResponse,
  ParentUpdateProfilePayload,
} from "../types/parentApi.types"

const unwrap = <T>(res: { data: any }): T => {
  return (res.data?.data ?? res.data) as T
}

// PUT /api/v1/mobile/parent/me
export async function updateParentProfileRequest(
  payload: ParentUpdateProfilePayload
): Promise<ParentMeResponse> {
  const res = await clientAxios.put("/mobile/parent/me", payload)
  return unwrap<ParentMeResponse>(res)
}

// POST /api/v1/mobile/parent/me/change-password
export async function changeParentPasswordRequest(
  payload: ParentChangePasswordPayload
): Promise<void> {
  await clientAxios.post("/mobile/parent/me/change-password", payload)
}
