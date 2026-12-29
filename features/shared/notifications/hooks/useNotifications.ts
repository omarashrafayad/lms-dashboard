"use client"

import {
  keepPreviousData,
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"
import {
  getNotifications,
  getNotificationStats,
  getNotificationById,
  createNotification,
  updateNotification,
  deleteNotification,
  publishNotification,
  getNotificationInbox,
  markNotificationAsRead,
  markAllInboxNotificationsAsRead,
  registerNotificationDeviceToken,
} from "../api/notificationsApi"
import {
  NotificationQueryParams,
  CreateNotificationPayload,
  UpdateNotificationPayload,
  NotificationInboxQueryParams,
  NotificationInboxResponse,
  RegisterDeviceTokenPayload,
} from "../types/notifications.types"

export const useNotifications = (params: NotificationQueryParams = {}) => {
  return useQuery({
    queryKey: ["notifications", params],
    queryFn: () => getNotifications(params),
  })
}

export const useNotificationStats = () => {
  return useQuery({
    queryKey: ["notifications", "stats"],
    queryFn: getNotificationStats,
  })
}

export const useNotification = (id: string) => {
  return useQuery({
    queryKey: ["notification", id],
    queryFn: () => getNotificationById(id),
    enabled: !!id,
  })
}

function broadcastLocalNotificationSync() {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return
  }
  try {
    const channel = new BroadcastChannel("lms_notifications_sync")
    channel.postMessage({ type: "NOTIFICATION_BROADCASTED" })
    channel.close()
  } catch {
    // Ignore unsupported environments
  }
}

export const useCreateNotification = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateNotificationPayload) => createNotification(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] })
      if (variables.publish) {
        broadcastLocalNotificationSync()
      }
    },
  })
}

export const useUpdateNotification = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: UpdateNotificationPayload
    }) => updateNotification(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] })
      queryClient.invalidateQueries({ queryKey: ["notification", variables.id] })
    },
  })
}

export const useDeleteNotification = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteNotification(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] })
    },
  })
}

export const usePublishNotification = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => publishNotification(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] })
      queryClient.invalidateQueries({ queryKey: ["notification", id] })
      broadcastLocalNotificationSync()
    },
  })
}

// ==========================================
// Portal Inbox & Device Token Hooks
// ==========================================

export const NOTIFICATION_INBOX_KEY = ["notifications", "inbox"] as const

export const useNotificationInbox = (
  params: NotificationInboxQueryParams = {},
  options?: { enabled?: boolean }
) => {
  const page = params.page ?? 1
  const pageSize = params.pageSize ?? 20

  return useQuery({
    queryKey: [...NOTIFICATION_INBOX_KEY, page, pageSize],
    queryFn: () => getNotificationInbox({ page, pageSize }),
    placeholderData: keepPreviousData,
    enabled: options?.enabled ?? true,
    staleTime: Infinity,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
  })
}

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (notificationId: string) =>
      markNotificationAsRead(notificationId),
    onMutate: async (notificationId) => {
      await queryClient.cancelQueries({ queryKey: NOTIFICATION_INBOX_KEY })
      const previous = queryClient.getQueriesData<NotificationInboxResponse>({
        queryKey: NOTIFICATION_INBOX_KEY,
      })

      queryClient.setQueriesData<NotificationInboxResponse>(
        { queryKey: NOTIFICATION_INBOX_KEY },
        (old) => {
          if (!old) return old
          const target = old.items.find((i) => i.id === notificationId)
          if (!target || target.isRead) return old
          return {
            ...old,
            unreadCount: Math.max(0, old.unreadCount - 1),
            items: old.items.map((item) =>
              item.id === notificationId ? { ...item, isRead: true } : item
            ),
          }
        }
      )

      return { previous }
    },
    onError: (_err, _id, ctx) => {
      ctx?.previous?.forEach(([key, data]) => {
        queryClient.setQueryData(key, data)
      })
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATION_INBOX_KEY })
    },
  })
}

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => markAllInboxNotificationsAsRead(),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: NOTIFICATION_INBOX_KEY })
      const previous = queryClient.getQueriesData<NotificationInboxResponse>({
        queryKey: NOTIFICATION_INBOX_KEY,
      })

      queryClient.setQueriesData<NotificationInboxResponse>(
        { queryKey: NOTIFICATION_INBOX_KEY },
        (old) => {
          if (!old) return old
          return {
            ...old,
            unreadCount: 0,
            items: old.items.map((item) => ({ ...item, isRead: true })),
          }
        }
      )

      return { previous }
    },
    onError: (_err, _vars, ctx) => {
      ctx?.previous?.forEach(([key, data]) => {
        queryClient.setQueryData(key, data)
      })
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATION_INBOX_KEY })
    },
  })
}

export const useRegisterDeviceToken = () => {
  return useMutation({
    mutationFn: (payload: RegisterDeviceTokenPayload) =>
      registerNotificationDeviceToken(payload),
  })
}
