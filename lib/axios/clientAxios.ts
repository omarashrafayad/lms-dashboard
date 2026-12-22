import { useAuthStore } from "@/stores/useAuthStore";
import { logoutAction } from "@/features/auth/api/auth";
import { isPublicPathname } from "@/lib/auth/authCookie";
import axios, { AxiosInstance } from "axios";

const API_URL = "https://lmssiteapi.runasp.net/api/v1";

export const clientAxios: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: { Accept: "application/json" },
});

clientAxios.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token && token !== "demo-jwt-token") {
    config.headers = config.headers ?? {};
    config.headers.Authorization = token.startsWith("Bearer ")
      ? token
      : `Bearer ${token}`;
  }
  return config;
});

let isHandlingUnauthorized = false;

clientAxios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    if (status === 401 && typeof window !== "undefined") {
      const currentPath = window.location.pathname;
      if (!isPublicPathname(currentPath) && !isHandlingUnauthorized) {
        isHandlingUnauthorized = true;
        useAuthStore.getState().logout();
        try {
          await logoutAction();
        } catch {
          // Ignore server action cleanup error and still redirect
        } finally {
          window.location.replace("/login");
          window.setTimeout(() => {
            isHandlingUnauthorized = false;
          }, 2000);
        }
      }
    }
    return Promise.reject(error);
  }
);

export default clientAxios;
