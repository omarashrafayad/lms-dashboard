"use server";
import serverAxios from "@/lib/axios/serverAxios";
import { cookies } from "next/headers";
import { AxiosError } from "axios";
import {
  AuthActionResult,
  AuthResponse,
  PublicAuthReferenceData,
  PublicRefOption,
  RegisterParentExistingChildrenPayload,
  RegisterParentNewChildrenPayload,
  RegisterStudentActionPayload,
  VerifiedChildInfo,
} from "@/features/auth/types/auth.types";
import {
  AUTH_COOKIE_NAME,
  isTokenFormatValidAndUnexpired,
} from "@/lib/auth/authCookie";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://lmssiteapi.runasp.net/api/v1"
).replace(/\/+$/, "");

function extractApiErrorMessage(data: unknown, fallback = "Something went wrong"): string {
  if (!data) return fallback;
  if (typeof data === "string") return data.trim() || fallback;

  if (typeof data === "object") {
    const record = data as Record<string, unknown>;

    if (record.errors && typeof record.errors === "object") {
      const messages: string[] = [];
      for (const value of Object.values(record.errors as Record<string, unknown>)) {
        if (Array.isArray(value)) {
          for (const item of value) {
            if (typeof item === "string" && item.trim()) messages.push(item.trim());
          }
        } else if (typeof value === "string" && value.trim()) {
          messages.push(value.trim());
        }
      }
      if (messages.length > 0) return messages.join(" • ");
    }

    for (const key of ["message", "detail", "title", "error"]) {
      const val = record[key];
      if (typeof val === "string" && val.trim()) return val.trim();
    }
  }

  return fallback;
}

function extractErrorFromAxios(err: unknown, fallback = "Something went wrong"): string {
  if (err instanceof AxiosError) {
    return extractApiErrorMessage(err.response?.data, err.message || fallback);
  }
  if (err instanceof Error) return err.message || fallback;
  return fallback;
}

async function postAuth(
  endpoint: string,
  payload: object
): Promise<AuthActionResult> {
  try {
    const res = await serverAxios.post<AuthResponse>(endpoint, payload);

    const token = res.data.accessToken;
    if (token) {
      const cookieStore = await cookies();
      cookieStore.set({
        name: AUTH_COOKIE_NAME,
        value: token,
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    return { success: true, data: res.data };
  } catch (err) {
    console.error(`${endpoint} error:`, err);
    return {
      success: false,
      error: extractErrorFromAxios(err, "Login failed. Please check your credentials."),
    };
  }
}

export const loginAction = async (data: { email: string; password: string }) =>
  postAuth("auth/login", data);

/**
 * Server Action: Register Student
 * POST /api/v1/students
 */
export async function registerStudentAction(
  payload: RegisterStudentActionPayload
): Promise<AuthActionResult<unknown>> {
  try {
    const res = await serverAxios.post("/students", payload);
    return {
      success: true,
      data: res.data?.data ?? res.data,
      message: "Student account created successfully. Please sign in.",
    };
  } catch (err) {
    console.error("registerStudentAction error:", err);
    return {
      success: false,
      error: extractErrorFromAxios(err, "Failed to register student account."),
    };
  }
}

/**
 * Server Action: Register Teacher (multipart/form-data)
 * POST /api/v1/teachers
 */
export async function registerTeacherAction(
  formData: FormData
): Promise<AuthActionResult<unknown>> {
  try {
    const res = await fetch(`${API_BASE_URL}/teachers`, {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
      body: formData,
      cache: "no-store",
    });

    const text = await res.text();
    let parsed: unknown = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = text;
    }

    if (!res.ok) {
      return {
        success: false,
        error: extractApiErrorMessage(
          parsed,
          `Teacher registration failed (${res.status}).`
        ),
      };
    }

    return {
      success: true,
      data:
        parsed && typeof parsed === "object" && "data" in parsed
          ? (parsed as { data: unknown }).data
          : parsed,
      message: "Teacher account created successfully. Please sign in.",
    };
  } catch (err) {
    console.error("registerTeacherAction error:", err);
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Failed to register teacher account.",
    };
  }
}

/**
 * Server Action: Verify Student Code for Parent Registration
 * POST /api/v1/mobile/parent/auth/verify-child
 */
export async function verifyParentChildAction(
  studentCode: string
): Promise<AuthActionResult<VerifiedChildInfo>> {
  try {
    const res = await serverAxios.post("/mobile/parent/auth/verify-child", {
      studentCode: studentCode.trim(),
    });
    const data = (res.data?.data ?? res.data) as VerifiedChildInfo;
    return {
      success: true,
      data,
    };
  } catch (err) {
    console.error("verifyParentChildAction error:", err);
    return {
      success: false,
      error: extractErrorFromAxios(
        err,
        "Student code could not be verified. Please check the code and try again."
      ),
    };
  }
}

/**
 * Server Action: Register Parent with Existing Children
 * POST /api/v1/mobile/parent/auth/register-with-existing-children
 */
export async function registerParentWithExistingChildrenAction(
  payload: RegisterParentExistingChildrenPayload
): Promise<AuthActionResult<unknown>> {
  try {
    const res = await serverAxios.post(
      "/mobile/parent/auth/register-with-existing-children",
      payload
    );
    return {
      success: true,
      data: res.data?.data ?? res.data,
      message: "Parent account created successfully. Please sign in.",
    };
  } catch (err) {
    console.error("registerParentWithExistingChildrenAction error:", err);
    return {
      success: false,
      error: extractErrorFromAxios(
        err,
        "Failed to register parent account with existing children."
      ),
    };
  }
}

/**
 * Server Action: Register Parent with New Children
 * POST /api/v1/mobile/parent/auth/register-with-new-children
 */
export async function registerParentWithNewChildrenAction(
  payload: RegisterParentNewChildrenPayload
): Promise<AuthActionResult<unknown>> {
  try {
    const res = await serverAxios.post(
      "/mobile/parent/auth/register-with-new-children",
      payload
    );
    return {
      success: true,
      data: res.data?.data ?? res.data,
      message: "Parent and child accounts created successfully. Please sign in.",
    };
  } catch (err) {
    console.error("registerParentWithNewChildrenAction error:", err);
    return {
      success: false,
      error: extractErrorFromAxios(
        err,
        "Failed to register parent account with new children."
      ),
    };
  }
}

function normalizeRefList(payload: unknown): PublicRefOption[] {
  let raw: unknown[] = [];
  if (Array.isArray(payload)) {
    raw = payload;
  } else if (payload && typeof payload === "object") {
    const rec = payload as Record<string, unknown>;
    if (Array.isArray(rec.data)) raw = rec.data;
    else if (Array.isArray(rec.items)) raw = rec.items;
    else if (Array.isArray(rec.value)) raw = rec.value;
  }

  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item) => ({
      id: String(item.id ?? ""),
      name: String(item.name ?? item.title ?? ""),
      academicStageId:
        typeof item.academicStageId === "string" ? item.academicStageId : null,
    }))
    .filter((item) => Boolean(item.id && item.name));
}

async function fetchPublicJson(path: string): Promise<unknown> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 120 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

/**
 * Server-side loader for public registration dropdowns
 * (Genders, Academic Stages, Education Systems, Subjects)
 */
export async function getPublicAuthReferenceDataAction(): Promise<PublicAuthReferenceData> {
  const [gendersRaw, stagesRaw, systemsRaw, subjectsRaw] = await Promise.all([
    fetchPublicJson("/reference-data/genders"),
    fetchPublicJson("/reference-data/academic-stages"),
    fetchPublicJson("/reference-data/education-systems"),
    fetchPublicJson("/curriculum/subjects"),
  ]);

  return {
    genders: normalizeRefList(gendersRaw),
    academicStages: normalizeRefList(stagesRaw),
    educationSystems: normalizeRefList(systemsRaw),
    subjects: normalizeRefList(subjectsRaw),
  };
}

/**
 * Server Action: Load Grades filtered by Academic Stage ID
 */
export async function getPublicGradesByStageAction(
  academicStageId: string
): Promise<PublicRefOption[]> {
  if (!academicStageId) return [];
  const raw = await fetchPublicJson(
    `/reference-data/grades?academicStageId=${encodeURIComponent(academicStageId)}`
  );
  return normalizeRefList(raw);
}

export async function getProfile() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token || token === "undefined" || token === "null") {
    return {
      user: null,
      token: null,
      isInvalidToken: false,
    };
  }

  if (!isTokenFormatValidAndUnexpired(token)) {
    return {
      user: null,
      token: null,
      isInvalidToken: true,
    };
  }

  try {
    const response = await serverAxios.get("users/me");
    return {
      user: response.data || null,
      token,
      isInvalidToken: false,
    };
  } catch (error) {
    if (error instanceof AxiosError && error.response?.status === 401) {
      return {
        user: null,
        token: null,
        isInvalidToken: true,
      };
    }

    return {
      user: null,
      token: null,
      isInvalidToken: false,
    };
  }
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
  cookieStore.delete("role");
}
