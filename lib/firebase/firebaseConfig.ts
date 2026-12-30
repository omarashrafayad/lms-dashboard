"use client"

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app"
import {
  getAnalytics,
  isSupported as isAnalyticsSupported,
  type Analytics,
} from "firebase/analytics"
import {
  deleteToken,
  getMessaging,
  getToken,
  isSupported as isMessagingSupported,
  onMessage,
  type MessagePayload,
  type Messaging,
} from "firebase/messaging"

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim() || "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() || "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() || "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() || "",
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() || "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim() || "",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID?.trim() || "",
}

export const FIREBASE_VAPID_KEY =
  process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY?.trim() || ""

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.projectId &&
      firebaseConfig.messagingSenderId &&
      firebaseConfig.appId
  )
}

let analyticsInstance: Analytics | null = null
let messagingInstance: Messaging | null = null

/**
 * Returns the singleton Firebase App instance, or null if env vars are missing.
 */
export function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseConfigured()) return null
  return getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)
}

/**
 * Lazily initializes Firebase Analytics on supported browser environments.
 */
export async function initFirebaseAnalytics(): Promise<Analytics | null> {
  if (typeof window === "undefined") return null
  if (analyticsInstance) return analyticsInstance

  const app = getFirebaseApp()
  if (!app) return null

  try {
    const supported = await isAnalyticsSupported()
    if (!supported) return null
    analyticsInstance = getAnalytics(app)
    return analyticsInstance
  } catch {
    return null
  }
}

/**
 * Lazily initializes Firebase Cloud Messaging on supported browsers.
 */
export async function getFirebaseMessaging(): Promise<Messaging | null> {
  if (typeof window === "undefined") return null
  if (messagingInstance) return messagingInstance

  const app = getFirebaseApp()
  if (!app) return null

  try {
    const supported = await isMessagingSupported()
    if (!supported) return null
    messagingInstance = getMessaging(app)
    return messagingInstance
  } catch {
    return null
  }
}

function bufferToBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ""
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_")
}

async function waitForServiceWorkerActive(
  registration: ServiceWorkerRegistration
): Promise<void> {
  if (registration.active && registration.active.state === "activated") {
    return
  }

  const worker = registration.installing || registration.waiting || registration.active
  if (!worker) return

  if (worker.state === "activated") return

  await new Promise<void>((resolve) => {
    const timeout = window.setTimeout(() => resolve(), 8000)
    const onStateChange = () => {
      if (worker.state === "activated" || worker.state === "redundant") {
        window.clearTimeout(timeout)
        worker.removeEventListener("statechange", onStateChange)
        resolve()
      }
    }
    worker.addEventListener("statechange", onStateChange)
  })
}

export interface RequestFcmTokenResult {
  token: string | null
  permission: NotificationPermission | "unsupported"
  reason?: string
}

/**
 * Registers the Firebase service worker, repairs any stale VAPID PushSubscription,
 * and retrieves the FCM Web Push token.
 */
export async function requestFcmWebToken(
  promptPermission = true
): Promise<RequestFcmTokenResult> {
  if (
    typeof window === "undefined" ||
    typeof Notification === "undefined" ||
    !("serviceWorker" in navigator)
  ) {
    return {
      token: null,
      permission: "unsupported",
      reason: "Browser does not support Web Push notifications.",
    }
  }

  let permission: NotificationPermission = Notification.permission

  if (permission === "default") {
    if (!promptPermission) {
      return { token: null, permission: "default" }
    }
    permission = await Notification.requestPermission()
  }

  if (permission !== "granted") {
    return {
      token: null,
      permission,
      reason:
        permission === "denied"
          ? "Notifications are blocked in your browser settings."
          : "Notification permission was not granted.",
    }
  }

  if (!isFirebaseConfigured()) {
    return {
      token: null,
      permission: "granted",
      reason:
        "Firebase configuration is missing. Add NEXT_PUBLIC_FIREBASE_* values in .env.local.",
    }
  }

  if (!FIREBASE_VAPID_KEY) {
    return {
      token: null,
      permission: "granted",
      reason:
        "Missing NEXT_PUBLIC_FIREBASE_VAPID_KEY in .env.local (Firebase Console → Project Settings → Cloud Messaging → Web Push certificates).",
    }
  }

  const messaging = await getFirebaseMessaging()
  if (!messaging) {
    return {
      token: null,
      permission: "unsupported",
      reason: "Firebase Messaging is not supported in this browser context.",
    }
  }

  try {
    // Clean up any conflicting default-scope FCM worker if present
    const existingRegs = await navigator.serviceWorker.getRegistrations()
    for (const reg of existingRegs) {
      if (reg.scope.includes("firebase-cloud-messaging-push-scope")) {
        await reg.unregister().catch(() => {})
      }
    }

    const swQuery = new URLSearchParams({
      apiKey: firebaseConfig.apiKey,
      authDomain: firebaseConfig.authDomain,
      projectId: firebaseConfig.projectId,
      storageBucket: firebaseConfig.storageBucket,
      messagingSenderId: firebaseConfig.messagingSenderId,
      appId: firebaseConfig.appId,
      measurementId: firebaseConfig.measurementId,
    }).toString()

    const registration = await navigator.serviceWorker.register(
      `/firebase-messaging-sw.js?${swQuery}`,
      { scope: "/" }
    )
    await registration.update().catch(() => {})
    await waitForServiceWorkerActive(registration)

    // CRITICAL: If the browser previously subscribed with a different VAPID key
    // (for example before NEXT_PUBLIC_FIREBASE_VAPID_KEY was added to .env.local),
    // PushManager.getSubscription() returns that stale subscription and pushes won't deliver!
    const existingSub = await registration.pushManager.getSubscription()
    if (existingSub) {
      const existingServerKey = existingSub.options?.applicationServerKey
      const existingKeyB64 = existingServerKey
        ? bufferToBase64Url(existingServerKey)
        : null

      if (existingKeyB64 && existingKeyB64 !== FIREBASE_VAPID_KEY) {
        console.info(
          "[FCM] Detected stale PushSubscription bound to an old VAPID key. Unsubscribing and recreating..."
        )
        await existingSub.unsubscribe().catch(() => {})
        await deleteToken(messaging).catch(() => {})
      }
    }

    const token = await getToken(messaging, {
      serviceWorkerRegistration: registration,
      vapidKey: FIREBASE_VAPID_KEY,
    })

    if (!token) {
      return {
        token: null,
        permission: "granted",
        reason: "Unable to obtain FCM token from Firebase.",
      }
    }

    console.info("[FCM] Web token ready:", `${token.slice(0, 14)}...${token.slice(-8)}`)
    return { token, permission: "granted" }
  } catch (err) {
    console.error("[FCM] Token initialization failed:", err)
    const message =
      err instanceof Error ? err.message : "Failed to initialize FCM token."
    return {
      token: null,
      permission: "granted",
      reason: message,
    }
  }
}

/**
 * Subscribes to foreground FCM messages when the dashboard tab is open.
 */
export async function subscribeToForegroundMessages(
  callback: (payload: MessagePayload) => void
): Promise<(() => void) | null> {
  const messaging = await getFirebaseMessaging()
  if (!messaging) return null
  return onMessage(messaging, (payload) => {
    console.info("[FCM] Foreground message received:", payload)
    callback(payload)
  })
}
