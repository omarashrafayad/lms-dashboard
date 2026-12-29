/* eslint-disable no-undef */
importScripts("/firebase/firebase-app-compat.js")
importScripts("/firebase/firebase-messaging-compat.js")

const swParams = new URL(self.location.href).searchParams

const firebaseConfig = {
  apiKey:
    swParams.get("apiKey") || "AIzaSyBFw45mifpVrU-Js_56YAq-dmSukh_tnIY",
  authDomain:
    swParams.get("authDomain") || "edugate-628bd.firebaseapp.com",
  projectId: swParams.get("projectId") || "edugate-628bd",
  storageBucket:
    swParams.get("storageBucket") || "edugate-628bd.firebasestorage.app",
  messagingSenderId: swParams.get("messagingSenderId") || "649393239750",
  appId:
    swParams.get("appId") ||
    "1:649393239750:web:7d3d5c0cd9e85740d109c7",
  measurementId: swParams.get("measurementId") || "G-YYCJV5BPXB",
}

// Immediately activate updated Service Worker so open tabs receive push bridges right away
self.addEventListener("install", () => {
  self.skipWaiting()
})

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim())
})

function notifyOpenClients(payload) {
  try {
    if (typeof BroadcastChannel !== "undefined") {
      const bc = new BroadcastChannel("lms_notifications_sync")
      bc.postMessage({ type: "FCM_PUSH_RECEIVED", payload })
      bc.close()
    }
  } catch {
    // Ignore BroadcastChannel unavailability
  }

  return clients
    .matchAll({ type: "window", includeUncontrolled: true })
    .then((windowClients) => {
      windowClients.forEach((client) => {
        client.postMessage({
          type: "FCM_PUSH_RECEIVED",
          payload,
        })
      })
    })
    .catch(() => {})
}

// Bridge EVERY incoming FCM push (both notification payloads and data-only payloads)
// to open dashboard tabs immediately, without duplicating native OS notifications.
self.addEventListener("push", (event) => {
  let payload = null
  try {
    payload = event.data ? event.data.json() : null
  } catch {
    payload = null
  }
  console.info("[FCM SW] Push received:", payload)
  event.waitUntil(notifyOpenClients(payload))
})

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig)
}

const messaging = firebase.messaging()

// Data-only background FCM messages
messaging.onBackgroundMessage((payload) => {
  console.info("[FCM SW] Background message:", payload)

  // Avoid duplicate OS notification if payload already includes `notification`
  if (payload?.notification) {
    return
  }

  const data = payload?.data || {}
  const title = data.title || data.Title || "Innovation LMS Notification"
  const body =
    data.body ||
    data.Body ||
    data.summary ||
    data.Summary ||
    "You have a new update."
  const actionUrl =
    payload?.fcmOptions?.link ||
    data.actionUrl ||
    data.ActionUrl ||
    data.url ||
    "/"

  const notificationOptions = {
    body,
    icon: "/INNOVATION%20LOGO.png",
    badge: "/INNOVATION%20LOGO.png",
    data: {
      url: actionUrl,
      notificationId: data.notificationId || data.NotificationId || null,
    },
  }

  self.registration.showNotification(title, notificationOptions)
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  const fcmMsg = event.notification?.data?.FCM_MSG
  const targetUrl =
    event.notification?.data?.url ||
    fcmMsg?.fcmOptions?.link ||
    fcmMsg?.data?.actionUrl ||
    fcmMsg?.data?.ActionUrl ||
    "/"

  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windowClients) => {
        for (const client of windowClients) {
          if (client.url.includes(self.location.origin) && "focus" in client) {
            if (targetUrl && targetUrl !== "/" && "navigate" in client) {
              client.navigate(targetUrl)
            }
            return client.focus()
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(targetUrl)
        }
      })
  )
})
