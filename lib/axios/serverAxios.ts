// serverAxios.ts
"use server";
import axios, { AxiosInstance } from "axios";
import { cookies } from "next/headers";
import { AUTH_COOKIE_NAME } from "@/lib/auth/authCookie";

const API_URL = "https://lmssiteapi.runasp.net/api/v1";
export const serverAxios: AxiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

serverAxios.interceptors.request.use(async (config) => {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default serverAxios;
