import clientAxios from "@/lib/axios/clientAxios"
import type {
  ParentApiChildDto,
  ParentCreateChildPayload,
  ParentLinkChildPayload,
  ParentVerifiedChildResponse,
  ParentVerifyChildPayload,
} from "../types/parentApi.types"

const unwrap = <T>(res: { data: any }): T => {
  return (res.data?.data ?? res.data) as T
}

const unwrapChildrenList = (res: { data: any }): ParentApiChildDto[] => {
  const data = unwrap<ParentApiChildDto[] | { items?: ParentApiChildDto[] }>(res)
  if (Array.isArray(data)) return data
  return data?.items ?? []
}

// POST /api/v1/mobile/parent/auth/verify-child
export const verifyParentChildRequest = async (
  payload: ParentVerifyChildPayload
): Promise<ParentVerifiedChildResponse> => {
  const res = await clientAxios.post("/mobile/parent/auth/verify-child", payload)
  return unwrap<ParentVerifiedChildResponse>(res)
}

// POST /api/v1/mobile/parent/children/link
export const linkParentChildRequest = async (
  payload: ParentLinkChildPayload
): Promise<ParentApiChildDto[]> => {
  const res = await clientAxios.post("/mobile/parent/children/link", payload)
  return unwrapChildrenList(res)
}

// POST /api/v1/mobile/parent/children/create
export const createParentChildRequest = async (
  payload: ParentCreateChildPayload
): Promise<ParentApiChildDto[]> => {
  const res = await clientAxios.post("/mobile/parent/children/create", payload)
  return unwrapChildrenList(res)
}
