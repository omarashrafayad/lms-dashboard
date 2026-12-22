"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/useAuthStore";
import { User } from "@/features/auth/types/auth.types";
import { logoutAction } from "@/features/auth/api/auth";
import { isPublicPathname } from "@/lib/auth/authCookie";

interface AuthInitializerProps {
  user: User | null;
  token: string | null;
  isInvalidToken?: boolean;
}

export default function AuthInitializer({
  user,
  token,
  isInvalidToken = false,
}: AuthInitializerProps) {
  const { setAuth, setToken, logout } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();
  const cleanedUpRef = useRef(false);

  useEffect(() => {
    if (user && token) {
      cleanedUpRef.current = false;
      setAuth(user);
      setToken(token);
      return;
    }

    logout();

    // If a cookie existed on the server but was rejected (401 / expired / foreign token),
    // clear the httpOnly cookie and redirect away from protected routes to /login.
    if (isInvalidToken && !cleanedUpRef.current) {
      cleanedUpRef.current = true;
      void logoutAction().finally(() => {
        if (!isPublicPathname(pathname)) {
          router.replace("/login");
        }
      });
    }
  }, [user, token, isInvalidToken, pathname, router, setAuth, setToken, logout]);

  return null;
}
