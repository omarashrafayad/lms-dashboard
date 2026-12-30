/* eslint-disable no-undef */
importScripts("/firebase/firebase-app-compat.js")
importScripts("/firebase/firebase-messaging-compat.js")

const swParams = new URL(self.location.href).searchParams

const firebaseConfig = {
  apiKey: swParams.get("apiKey") || "",
  authDomain: swParams.get("authDomain") || "",
  projectId: swParams.get("projectId") || "",
  storageBucket: swParams.get("storageBucket") || "",
  messagingSenderId: swParams.get("messagingSenderId") || "",
  appId: swParams.get("appId") || "",
  measurementId: swParams.get("measurementId") || "",
}

const hasFirebaseConfig = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.messagingSenderId &&
    firebaseConfig.appId
)

// Immediately activate updated Service Worker so open tabs receive push bridges right away
self.addEventListener("install", () => {
  self.skipWaiting()
})

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim())
})

function notifyOpenClients(payload) {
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

if (hasFirebaseConfig && !firebase.apps.length) {
  firebase.initializeApp(firebaseConfig)
}

const messaging = firebase.apps.length ? firebase.messaging() : null

// Data-only background FCM messages
if (messaging) {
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
}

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
