"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import {
  Bell,
  ChevronDown,
  LogOut,
  Loader2,
  Menu,
  Settings,
  User,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/stores/useAuthStore"
import { useSidebarStore } from "@/stores/useSidebarStore"
import { logoutAction } from "@/features/auth/api/auth"
import { queryClient } from "@/app/providers"
import {
  isInstructorRole,
  isStudentRole,
  isParentRole,
} from "@/features/auth/types/auth.types"
import { useFirebaseNotifications } from "@/features/shared/notifications/components/FirebaseNotificationsProvider"

export interface PageHeaderProps {
  title: string
  description?: string
  actions?: React.ReactNode
  className?: string
}

export function PageHeader({
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  const user = useAuthStore((s) => s.user)
  const currentRole = useAuthStore((s) => s.role)
  const openMobileSidebar = useSidebarStore((s) => s.openMobile)
  const registerPageHeader = useSidebarStore((s) => s.registerPageHeader)
  const unregisterPageHeader = useSidebarStore((s) => s.unregisterPageHeader)

  const router = useRouter()
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false)
  const [isLoggingOut, setIsLoggingOut] = React.useState(false)
  const dropdownRef = React.useRef<HTMLDivElement>(null)

  const isPortalInboxUser =
    isStudentRole(currentRole) ||
    isInstructorRole(currentRole) ||
    isParentRole(currentRole)
  const { unreadCount, hasNewAlertPulse } = useFirebaseNotifications()

  const notificationsHref = isStudentRole(currentRole)
    ? "/student/notifications"
    : isInstructorRole(currentRole)
      ? "/teacher/notifications"
      : isParentRole(currentRole)
        ? "/parent/notifications"
        : "/notifications"

  React.useEffect(() => {
    registerPageHeader()
    return () => unregisterPageHeader()
  }, [registerPageHeader, unregisterPageHeader])

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsDropdownOpen(false)
      }
    }

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside)
      document.addEventListener("keydown", handleKeyDown)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isDropdownOpen])

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true)
      await logoutAction()
      useAuthStore.getState().logout()
      queryClient.clear()
      setIsDropdownOpen(false)
      router.push("/")
    } catch (error) {
      console.error("Logout failed:", error)
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <header
      className={cn(
        "w-full border-b border-zinc-200/70 bg-white/90 backdrop-blur-md sticky top-0 z-20 px-4 sm:px-6 lg:px-8 py-3.5 sm:py-5",
        className
      )}
    >
      {/* Primary Top Row */}
      <div className="flex items-center justify-between gap-3">
        {/* Left: Mobile Sidebar Icon + Title & Description */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={openMobileSidebar}
            aria-label="Open sidebar navigation"
            className="lg:hidden size-10 rounded-xl bg-[#243B53] hover:bg-[#1E3348] text-white flex items-center justify-center shrink-0 shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <Menu className="size-5 text-[#FFB543]" />
          </button>

          <div className="flex flex-col gap-0.5 min-w-0">
            <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-[#243B53] tracking-tight leading-tight truncate">
              {title}
            </h1>
            {description && (
              <p className="text-xs sm:text-sm text-zinc-500 font-normal leading-snug line-clamp-1 sm:line-clamp-2">
                {description}
              </p>
            )}
          </div>
        </div>

        {/* Right: Desktop Actions + Notifications + User Profile */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {actions && (
            <div className="hidden lg:flex items-center gap-2.5 flex-wrap">
              {actions}
            </div>
          )}

          {/* Notification Bell */}
          <Link
            href={notificationsHref}
            aria-label="Notifications"
            className={cn(
              "relative size-9 sm:size-10 rounded-xl border bg-white flex items-center justify-center transition-all shadow-2xs cursor-pointer shrink-0",
              hasNewAlertPulse
                ? "border-[#FFB543] bg-[#FFF9EE] text-[#D97706] ring-4 ring-[#FFB543]/25"
                : "border-zinc-200/80 text-zinc-600 hover:bg-zinc-50 hover:text-[#243B53]"
            )}
          >
            <Bell className={cn("size-4", hasNewAlertPulse && "animate-bounce")} />
            {isPortalInboxUser ? (
              unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-r from-[#FFB543] to-[#F59E0B] text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white tabular-nums">
                  {hasNewAlertPulse && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FFB543] opacity-75" />
                  )}
                  <span className="relative">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                </span>
              )
            ) : (
              <span className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 size-2 rounded-full bg-brand-orange ring-2 ring-white" />
            )}
          </Link>

          {/* User Profile Pill with Interactive Dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              aria-expanded={isDropdownOpen}
              aria-haspopup="true"
              className={cn(
                "flex items-center gap-2 pl-1 pr-2 sm:pl-1.5 sm:pr-3 py-1 sm:py-1.5 rounded-full border bg-white hover:bg-zinc-50 transition-all shadow-2xs cursor-pointer select-none",
                isDropdownOpen
                  ? "border-brand-orange/60 ring-2 ring-brand-orange/10 bg-zinc-50"
                  : "border-zinc-200/80"
              )}
            >
              <div className="relative size-7 rounded-full overflow-hidden shrink-0 border border-zinc-200">
                <Image
                  src={user?.profileImg || "/dina-farouk.jpg"}
                  alt={user?.fullName || "User avatar"}
                  fill
                  sizes="28px"
                  className="object-cover"
                />
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-[#243B53] max-w-[130px] truncate">
                {user?.fullName || "Dina Farouk"}
              </span>
              <ChevronDown
                className={cn(
                  "size-3.5 text-zinc-400 transition-transform duration-200",
                  isDropdownOpen && "rotate-180 text-[#243B53]"
                )}
              />
            </button>

            {/* User Menu Dropdown */}
            {isDropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 sm:w-60 max-w-[calc(100vw-2rem)] rounded-2xl border border-zinc-200/90 bg-white p-1.5 shadow-xl shadow-zinc-950/8 z-50 animate-in fade-in-50 zoom-in-95 duration-150">
                {/* User Info Header */}
                <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-zinc-50/80 border border-zinc-100 mb-1">
                  <div className="relative size-8 rounded-full overflow-hidden shrink-0 border border-zinc-200">
                    <Image
                      src={user?.profileImg || "/dina-farouk.jpg"}
                      alt={user?.fullName || "User avatar"}
                      fill
                      sizes="32px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold text-[#243B53] truncate">
                      {user?.fullName || "Dina Farouk"}
                    </span>
                    <span className="text-[11px] text-zinc-400 capitalize truncate">
                      {isStudentRole(currentRole)
                        ? "Student"
                        : isInstructorRole(currentRole)
                        ? "Instructor"
                        : isParentRole(currentRole)
                        ? "Parent"
                        : "Administrator"}
                    </span>
                  </div>
                </div>

                {/* Profile Link */}
                <Link
                  href={
                    isStudentRole(currentRole)
                      ? "/student/profile"
                      : isInstructorRole(currentRole)
                      ? "/teacher/profile"
                      : isParentRole(currentRole)
                      ? "/parent/profile"
                      : "/settings"
                  }
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-600 hover:text-[#243B53] hover:bg-zinc-100/70 transition-colors"
                >
                  <User className="size-4 text-zinc-400" />
                  <span>Profile & Settings</span>
                </Link>

                {/* Settings Link */}
                <Link
                  href="/settings"
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-600 hover:text-[#243B53] hover:bg-zinc-100/70 transition-colors"
                >
                  <Settings className="size-4 text-zinc-400" />
                  <span>Settings</span>
                </Link>

                <div className="h-px bg-zinc-100 my-1" />

                {/* Logout Option */}
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50/80 transition-colors cursor-pointer text-left disabled:opacity-60"
                >
                  {isLoggingOut ? (
                    <Loader2 className="size-4 animate-spin text-red-500" />
                  ) : (
                    <LogOut className="size-4 text-red-500" />
                  )}
                  <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Actions Strip (cleanly wrapped below top bar) */}
      {actions && (
        <div className="lg:hidden flex flex-wrap items-center gap-2 pt-3 mt-3 border-t border-zinc-100">
          {actions}
        </div>
      )}
    </header>
  )
}
