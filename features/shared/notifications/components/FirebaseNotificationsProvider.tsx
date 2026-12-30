"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { useAuthStore } from "@/stores/useAuthStore"
import {
  isInstructorRole,
  isParentRole,
  isStudentRole,
} from "@/features/auth/types/auth.types"
import {
  FIREBASE_VAPID_KEY,
  initFirebaseAnalytics,
  requestFcmWebToken,
  subscribeToForegroundMessages,
} from "@/lib/firebase/firebaseConfig"
import {
  getNotificationSoundEnabled,
  playNotificationChime,
  setNotificationSoundEnabled,
} from "@/lib/firebase/notificationSound"
import { registerNotificationDeviceToken } from "../api/notificationsApi"
import {
  NOTIFICATION_INBOX_KEY,
  useMarkNotificationRead,
  useNotificationInbox,
} from "../hooks/useNotifications"
import { LiveNotificationAlertToast } from "./LiveNotificationAlertToast"

export type PushRegistrationStatus =
  | "idle"
  | "prompt"
  | "enabled"
  | "denied"
  | "unsupported"
  | "needs-vapid"

interface FirebaseNotificationsContextValue {
  status: PushRegistrationStatus
  isSyncing: boolean
  statusMessage: string | null
  unreadCount: number
  hasNewAlertPulse: boolean
  soundEnabled: boolean
  toggleSound: () => void
  enablePushNotifications: () => Promise<void>
}

const FirebaseNotificationsContext =
  React.createContext<FirebaseNotificationsContextValue>({
    status: "idle",
    isSyncing: false,
    statusMessage: null,
    unreadCount: 0,
    hasNewAlertPulse: false,
    soundEnabled: true,
    toggleSound: () => {},
    enablePushNotifications: async () => {},
  })

export function useFirebaseNotifications() {
  return React.useContext(FirebaseNotificationsContext)
}

const SYNCED_TOKEN_STORAGE_KEY = "lms_fcm_synced_device_token"
const DEDUPE_TTL_MS = 45000

interface AlertPayload {
  id?: string | null
  title: string
  body?: string | null
  categoryLabel?: string | null
  priority?: string | null
  actionUrl?: string | null
}

function extractAlertFromPushPayload(raw: any): AlertPayload | null {
  if (!raw || typeof raw !== "object") return null
  const data = raw.data && typeof raw.data === "object" ? raw.data : {}
  const notif =
    raw.notification && typeof raw.notification === "object"
      ? raw.notification
      : {}

  const title =
    notif.title ||
    data.title ||
    data.Title ||
    raw.title ||
    null
  const body =
    notif.body ||
    data.body ||
    data.Body ||
    data.summary ||
    data.Summary ||
    raw.body ||
    null

  if (!title && !body) return null

  return {
    id: data.notificationId || data.NotificationId || data.id || null,
    title: title || "New Notification",
    body,
    categoryLabel:
      data.categoryLabel ||
      data.CategoryLabel ||
      data.category ||
      data.Category ||
      null,
    priority: data.priority || data.Priority || null,
    actionUrl:
      raw.fcmOptions?.link ||
      data.actionUrl ||
      data.ActionUrl ||
      data.url ||
      null,
  }
}

export function FirebaseNotificationsProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const role = useAuthStore((s) => s.role)
  const token = useAuthStore((s) => s.token)

  const [status, setStatus] = React.useState<PushRegistrationStatus>("idle")
  const [isSyncing, setIsSyncing] = React.useState(false)
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null)
  const [hasNewAlertPulse, setHasNewAlertPulse] = React.useState(false)
  const [soundEnabled, setSoundEnabled] = React.useState(true)

  const markReadMutation = useMarkNotificationRead()
  const markReadMutateRef = React.useRef(markReadMutation.mutate)
  markReadMutateRef.current = markReadMutation.mutate

  const routerRef = React.useRef(router)
  routerRef.current = router

  // Event-driven deduplication & seen-IDs tracking (zero polling)
  const seenIdsRef = React.useRef<Set<string>>(new Set())
  const seededUserKeyRef = React.useRef<string | null>(null)
  const recentAlertsRef = React.useRef<Map<string, number>>(new Map())
  const pulseTimerRef = React.useRef<number | null>(null)
  const isSyncingRef = React.useRef(false)

  React.useEffect(() => {
    setSoundEnabled(getNotificationSoundEnabled())
  }, [])

  const { isEligiblePortal, portalInboxHref } = React.useMemo(() => {
    const hasSession = Boolean(
      token &&
        token !== "null" &&
        token !== "undefined" &&
        token !== "demo-jwt-token"
    )
    if (!hasSession) {
      return { isEligiblePortal: false, portalInboxHref: "/notifications" }
    }

    const effectiveRoles = [role, user?.role, ...(user?.roles || [])].filter(
      Boolean
    ) as string[]
    const isStudent = effectiveRoles.some((r) => isStudentRole(r))
    const isTeacher = effectiveRoles.some((r) => isInstructorRole(r))
    const isParent = effectiveRoles.some((r) => isParentRole(r))

    return {
      isEligiblePortal: isStudent || isTeacher || isParent,
      portalInboxHref: isStudent
        ? "/student/notifications"
        : isTeacher
          ? "/teacher/notifications"
          : isParent
            ? "/parent/notifications"
            : "/notifications",
    }
  }, [token, role, user?.role, user?.roles])

  const portalInboxHrefRef = React.useRef(portalInboxHref)
  portalInboxHrefRef.current = portalInboxHref

  const userKey = user?.id || user?._id || user?.email || "user"

  // Single initial fetch shared with PortalNotificationsInbox (page=1, pageSize=20) — ZERO polling.
  // Only refetches when an actual real-time push event arrives or a read mutation runs.
  const { data: inboxData } = useNotificationInbox(
    { page: 1, pageSize: 20 },
    { enabled: isEligiblePortal }
  )

  const unreadCount = inboxData?.unreadCount ?? 0

  const toggleSound = React.useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev
      setNotificationSoundEnabled(next)
      if (next) {
        playNotificationChime()
      }
      return next
    })
  }, [])

  const triggerBellPulse = React.useCallback(() => {
    setHasNewAlertPulse(true)
    if (pulseTimerRef.current) {
      window.clearTimeout(pulseTimerRef.current)
    }
    pulseTimerRef.current = window.setTimeout(() => {
      setHasNewAlertPulse(false)
      pulseTimerRef.current = null
    }, 6000)
  }, [])

  React.useEffect(() => {
    return () => {
      if (pulseTimerRef.current) {
        window.clearTimeout(pulseTimerRef.current)
      }
    }
  }, [])

  // Stable callback (uses refs for router/mutate/portalInboxHref) so effects NEVER tear down on re-renders
  const triggerLiveAlert = React.useCallback(
    (payload: AlertPayload) => {
      const now = Date.now()
      recentAlertsRef.current.forEach((timestamp, key) => {
        if (now - timestamp > DEDUPE_TTL_MS) {
          recentAlertsRef.current.delete(key)
        }
      })

      const idKey = payload.id ? `id:${payload.id}` : null
      const contentKey = `txt:${payload.title.trim().toLowerCase()}|${(
        payload.body || ""
      )
        .trim()
        .toLowerCase()}`

      if (
        (idKey && recentAlertsRef.current.has(idKey)) ||
        recentAlertsRef.current.has(contentKey)
      ) {
        return
      }

      if (idKey) recentAlertsRef.current.set(idKey, now)
      recentAlertsRef.current.set(contentKey, now)

      // Play subtle chime + pulse Bell icon
      playNotificationChime()
      triggerBellPulse()

      const targetHref = payload.actionUrl?.trim() || portalInboxHrefRef.current

      toast.custom(
        (toastId) => (
          <LiveNotificationAlertToast
            title={payload.title}
            body={payload.body}
            categoryLabel={payload.categoryLabel}
            priority={payload.priority}
            actionUrl={payload.actionUrl}
            canMarkRead={Boolean(payload.id)}
            onView={() => {
              if (payload.id) {
                markReadMutateRef.current(payload.id)
              }
              if (/^https?:\/\//i.test(targetHref)) {
                window.open(targetHref, "_blank", "noopener,noreferrer")
              } else {
                routerRef.current.push(targetHref)
              }
            }}
            onMarkRead={
              payload.id
                ? () => {
                    markReadMutateRef.current(payload.id!)
                  }
                : undefined
            }
            onDismiss={() => toast.dismiss(toastId)}
          />
        ),
        {
          duration: 6500,
        }
      )
    },
    [triggerBellPulse]
  )

  const triggerLiveAlertRef = React.useRef(triggerLiveAlert)
  triggerLiveAlertRef.current = triggerLiveAlert

  // Seed initial IDs once; when an event-driven refetch brings new unread items, alert them cleanly
  React.useEffect(() => {
    if (!isEligiblePortal || !inboxData) return

    const items = inboxData.items || []

    if (seededUserKeyRef.current !== userKey) {
      seededUserKeyRef.current = userKey
      seenIdsRef.current = new Set(items.map((item) => item.id))
      return
    }

    const newUnreadItems = items.filter(
      (item) => !seenIdsRef.current.has(item.id) && !item.isRead
    )
    items.forEach((item) => seenIdsRef.current.add(item.id))

    if (newUnreadItems.length > 0) {
      newUnreadItems.slice(0, 3).forEach((item) => {
        triggerLiveAlertRef.current({
          id: item.id,
          title: item.title || "New Notification",
          body: item.summary || item.content,
          categoryLabel:
            item.categoryLabel || item.category?.replace(/[_-]+/g, " "),
          priority: item.priority,
          actionUrl: item.actionUrl,
        })
      })
    }
  }, [isEligiblePortal, inboxData, userKey])

  // Reset tracking cleanly when signing out
  React.useEffect(() => {
    if (!isEligiblePortal) {
      seededUserKeyRef.current = null
      seenIdsRef.current.clear()
      setHasNewAlertPulse(false)
    }
  }, [isEligiblePortal])

  const syncDeviceToken = React.useCallback(
    async (promptPermission: boolean, forceRegister = false) => {
      if (!isEligiblePortal) return
      if (isSyncingRef.current && !forceRegister) return
      isSyncingRef.current = true
      setIsSyncing(true)
      setStatusMessage(null)

      try {
        const result = await requestFcmWebToken(promptPermission)

        if (result.permission === "unsupported") {
          setStatus("unsupported")
          setStatusMessage(result.reason || null)
          return
        }

        if (result.permission === "denied") {
          setStatus("denied")
          setStatusMessage(result.reason || null)
          if (promptPermission) {
            toast.warning(
              "Notifications are blocked in your browser. Please enable them from site settings."
            )
          }
          return
        }

        if (result.permission === "default") {
          setStatus("prompt")
          return
        }

        if (!result.token) {
          setStatus("needs-vapid")
          setStatusMessage(result.reason || null)
          if (promptPermission && result.reason) {
            toast.info(result.reason)
          }
          return
        }

        const cacheVal = `${userKey}:${FIREBASE_VAPID_KEY.slice(0, 12)}:${result.token}`
        const alreadySynced =
          !forceRegister && typeof window !== "undefined"
            ? window.sessionStorage.getItem(SYNCED_TOKEN_STORAGE_KEY) === cacheVal
            : false

        if (!alreadySynced) {
          await registerNotificationDeviceToken({
            token: result.token,
            platform: "web",
          })
          console.info(
            "[FCM] Device token registered with backend (platform: web)"
          )
          if (typeof window !== "undefined") {
            window.sessionStorage.setItem(SYNCED_TOKEN_STORAGE_KEY, cacheVal)
          }
        } else {
          console.info("[FCM] Device token already synced for this session")
        }

        setStatus("enabled")
        setStatusMessage("Push notifications active on this browser.")
        if (promptPermission) {
          toast.success("Push notifications enabled successfully!")
        }
      } catch (err) {
        console.error("[FCM] Device token sync failed:", err)
        const errMsg =
          err instanceof Error
            ? err.message
            : "Could not register device for push notifications."
        setStatus("needs-vapid")
        setStatusMessage(`Device registration failed: ${errMsg}`)
        if (promptPermission) {
          toast.error("Could not register device for push notifications.")
        }
      } finally {
        isSyncingRef.current = false
        setIsSyncing(false)
      }
    },
    [isEligiblePortal, userKey]
  )

  // Effect 1: Initialize Firebase Analytics & sync FCM device token once per user session
  React.useEffect(() => {
    if (!isEligiblePortal) return
    void initFirebaseAnalytics()
    void syncDeviceToken(false)
  }, [isEligiblePortal, userKey, syncDeviceToken])

  // Effect 2: Persistent Pure Event-Driven Real-Time Listeners (NEVER torn down on state re-renders!)
  React.useEffect(() => {
    if (!isEligiblePortal) return

    let unsubscribeFcm: (() => void) | null = null
    let mounted = true
    let refreshTimer: number | null = null
    let lastRefreshAt = 0

    // Coalesce overlapping push signals (onMessage + SW postMessage + BroadcastChannel)
    // into a SINGLE inbox refetch per notification.
    const refreshInboxOnPush = () => {
      const now = Date.now()
      if (refreshTimer !== null || now - lastRefreshAt < 1200) {
        return
      }
      refreshTimer = window.setTimeout(() => {
        refreshTimer = null
        lastRefreshAt = Date.now()
        if (mounted) {
          queryClient.invalidateQueries({ queryKey: NOTIFICATION_INBOX_KEY })
        }
      }, 300)
    }

    // 1. Firebase Cloud Messaging Foreground Listener (tab focused)
    subscribeToForegroundMessages((payload) => {
      if (!mounted) return
      const alert = extractAlertFromPushPayload(payload)
      if (alert) {
        triggerLiveAlertRef.current(alert)
      }
      refreshInboxOnPush()
    }).then((unsub) => {
      if (mounted) {
        unsubscribeFcm = unsub
        if (unsub) {
          console.info("[FCM] Foreground message listener attached")
        }
      } else if (unsub) {
        unsub()
      }
    })

    // 2. Firebase Service Worker -> Open Tab Listener (covers BOTH foreground & background pushes)
    const handleSwMessage = (event: MessageEvent) => {
      if (
        event.data?.type === "FCM_PUSH_RECEIVED" ||
        event.data?.type === "FCM_BACKGROUND_MESSAGE"
      ) {
        console.info("[FCM] Window received SW push bridge:", event.data.payload)
        const alert = extractAlertFromPushPayload(event.data?.payload)
        if (alert) {
          triggerLiveAlertRef.current(alert)
        }
        refreshInboxOnPush()
      }
    }

    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("message", handleSwMessage)
    }

    // 3. Cross-Tab BroadcastChannel Listener (0ms event sync across same-browser tabs)
    let broadcastChannel: BroadcastChannel | null = null
    if (typeof BroadcastChannel !== "undefined") {
      try {
        broadcastChannel = new BroadcastChannel("lms_notifications_sync")
        broadcastChannel.onmessage = (event) => {
          if (
            event.data?.type === "FCM_PUSH_RECEIVED" ||
            event.data?.type === "FCM_BACKGROUND_MESSAGE" ||
            event.data?.type === "NOTIFICATION_BROADCASTED"
          ) {
            const alert = extractAlertFromPushPayload(event.data?.payload)
            if (alert) {
              triggerLiveAlertRef.current(alert)
            }
            refreshInboxOnPush()
          }
        }
      } catch {
        broadcastChannel = null
      }
    }

    return () => {
      mounted = false
      if (refreshTimer !== null) window.clearTimeout(refreshTimer)
      if (unsubscribeFcm) unsubscribeFcm()
      if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
        navigator.serviceWorker.removeEventListener("message", handleSwMessage)
      }
      if (broadcastChannel) broadcastChannel.close()
    }
  }, [isEligiblePortal, queryClient])

  const enablePushNotifications = React.useCallback(async () => {
    await syncDeviceToken(true, true)
  }, [syncDeviceToken])

  const value = React.useMemo(
    () => ({
      status,
      isSyncing,
      statusMessage,
      unreadCount,
      hasNewAlertPulse,
      soundEnabled,
      toggleSound,
      enablePushNotifications,
    }),
    [
      status,
      isSyncing,
      statusMessage,
      unreadCount,
      hasNewAlertPulse,
      soundEnabled,
      toggleSound,
      enablePushNotifications,
    ]
  )

  return (
    <FirebaseNotificationsContext.Provider value={value}>
      {children}
    </FirebaseNotificationsContext.Provider>
  )
}
