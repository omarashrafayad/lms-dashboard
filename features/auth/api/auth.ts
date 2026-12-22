"use server";
import serverAxios from "@/lib/axios/serverAxios";
import { cookies } from "next/headers";
import { AxiosError } from "axios";
import {
  AuthActionResult,
  AuthResponse,
} from "@/features/auth/types/auth.types";
import {
  AUTH_COOKIE_NAME,
  isTokenFormatValidAndUnexpired,
} from "@/lib/auth/authCookie";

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
    const error = err as AxiosError<{ message: string }>;
    console.error(`${endpoint} error:`, error?.response?.data || error.message);

    return {
      success: false,
      error: error?.response?.data?.message || "Something went wrong",
    };
  }
}

export const loginAction = async (data: { email: string; password: string }) =>
  postAuth("auth/login", data);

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
