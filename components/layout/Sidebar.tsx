"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import {
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  Menu,
  X,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { cn } from "@/lib/utils"
import { usePermissions } from "@/lib/rbac/usePermissions"
import { useAuthStore } from "@/stores/useAuthStore"
import { useSidebarStore } from "@/stores/useSidebarStore"
import {
  isInstructorRole,
  isStudentRole,
  isParentRole,
} from "@/features/auth/types/auth.types"
import {
  SIDEBAR_ITEMS,
  STUDENT_SIDEBAR_ITEMS,
  TEACHER_SIDEBAR_ITEMS,
  PARENT_SIDEBAR_ITEMS,
  NavSingleItem,
  filterSidebarItems,
} from "./sidebarConfig"

type PortalRole = "student" | "instructor" | "parent"

const PORTAL_SIDEBAR_META: Record<
  PortalRole,
  {
    portalName: string
    sectionLabel: string
    badgeLabel: string
    profileHref: string
    items: NavSingleItem[]
  }
> = {
  student: {
    portalName: "Student Portal",
    sectionLabel: "LEARNING MENU",
    badgeLabel: "student",
    profileHref: "/student/profile",
    items: STUDENT_SIDEBAR_ITEMS,
  },
  instructor: {
    portalName: "Instructor Portal",
    sectionLabel: "TEACHING MENU",
    badgeLabel: "Instructor",
    profileHref: "/teacher/profile",
    items: TEACHER_SIDEBAR_ITEMS,
  },
  parent: {
    portalName: "Parent Portal",
    sectionLabel: "FAMILY MENU",
    badgeLabel: "parent",
    profileHref: "/parent/profile",
    items: PARENT_SIDEBAR_ITEMS,
  },
}

const SIDEBAR_STORAGE_KEY = "lms-sidebar-collapsed"

export function Sidebar() {
  const pathname = usePathname()
  const { can } = usePermissions()
  const [mounted, setMounted] = React.useState(false)
  const [isCollapsed, setIsCollapsed] = React.useState(false)
  const isMobileOpen = useSidebarStore((s) => s.isMobileOpen)
  const closeMobile = useSidebarStore((s) => s.closeMobile)

  const user = useAuthStore((s) => s.user)
  const storeRole = useAuthStore((s) => s.role)

  React.useEffect(() => {
    setMounted(true)
    try {
      const saved = localStorage.getItem(SIDEBAR_STORAGE_KEY)
      if (saved === "true") setIsCollapsed(true)
    } catch {
      // ignore storage errors
    }
  }, [])

  // Close mobile drawer on route change
  React.useEffect(() => {
    closeMobile()
  }, [pathname, closeMobile])

  // Lock body scroll and close on Escape when mobile drawer is open
  React.useEffect(() => {
    if (!isMobileOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMobile()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isMobileOpen, closeMobile])

  const toggleCollapsed = () => {
    setIsCollapsed((prev) => {
      const next = !prev
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next))
      } catch {
        // ignore storage errors
      }
      return next
    })
  }

  // Resolve current effective role (support Instructor, Teacher, Student, Parent, Admin)
  const effectiveRole = React.useMemo(() => {
    if (isInstructorRole(storeRole) || isInstructorRole(user?.role)) return "instructor"
    if (isStudentRole(storeRole) || isStudentRole(user?.role)) return "student"
    if (isParentRole(storeRole) || isParentRole(user?.role)) return "parent"
    const allRoles = user?.roles || []
    if (allRoles.some(isInstructorRole)) return "instructor"
    if (allRoles.some(isStudentRole)) return "student"
    if (allRoles.some(isParentRole)) return "parent"
    return "admin"
  }, [storeRole, user?.role, user?.roles])

  // Filter items dynamically based on the current user's permissions for Admin
  const filteredItems = React.useMemo(() => {
    return filterSidebarItems(SIDEBAR_ITEMS, can)
  }, [can])

  // Track expanded parent groups and sub-groups for Admin
  const [expandedParents, setExpandedParents] = React.useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {}
    SIDEBAR_ITEMS.forEach((item) => {
      if (item.type === "parent") {
        initial[item.group.id] = item.group.isActive ? item.group.isActive(pathname) : false
      }
    })
    return initial
  })

  const [expandedSubGroups, setExpandedSubGroups] = React.useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {}
    SIDEBAR_ITEMS.forEach((item) => {
      if (item.type === "parent" && item.group.subGroups) {
        item.group.subGroups.forEach((sub) => {
          initial[sub.id] = sub.isActive ? sub.isActive(pathname) : false
        })
      }
    })
    return initial
  })

  // Auto-expand parent and subgroup when navigating to a matching route
  React.useEffect(() => {
    SIDEBAR_ITEMS.forEach((item) => {
      if (item.type === "parent") {
        if (item.group.isActive && item.group.isActive(pathname)) {
          setExpandedParents((prev) => ({ ...prev, [item.group.id]: true }))
        }
        if (item.group.subGroups) {
          item.group.subGroups.forEach((sub) => {
            if (sub.isActive && sub.isActive(pathname)) {
              setExpandedParents((prev) => ({ ...prev, [item.group.id]: true }))
              setExpandedSubGroups((prev) => ({ ...prev, [sub.id]: true }))
            }
          })
        }
      }
    })
  }, [pathname])

  const toggleParent = (groupId: string) => {
    if (isCollapsed) {
      setIsCollapsed(false)
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, "false")
      } catch {
        // ignore
      }
      setExpandedParents((prev) => ({ ...prev, [groupId]: true }))
      return
    }
    setExpandedParents((prev) => ({ ...prev, [groupId]: !prev[groupId] }))
  }

  const toggleSubGroup = (subId: string) => {
    setExpandedSubGroups((prev) => ({ ...prev, [subId]: !prev[subId] }))
  }

  const isSettingsActive = pathname.startsWith("/settings")
  const portalConfig =
    effectiveRole !== "admin"
      ? PORTAL_SIDEBAR_META[effectiveRole as PortalRole]
      : null

  const renderNavContent = (collapsed: boolean) => (
    <>
      {/* Top: Brand Logo & Role Pill */}
      <div className="flex flex-col gap-5">
        <div
          className={cn(
            "flex items-center transition-all duration-300",
            collapsed ? "justify-center px-0" : "justify-between px-2"
          )}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-10 flex items-center bg-transparent justify-center shrink-0">
              <Image
                src="/INNOVATION LOGO.png"
                alt="logo"
                width={120}
                height={36}
                priority
                className="h-9 w-auto object-contain"
              />
            </div>

            {!collapsed && (
              <div className="flex flex-col min-w-0 animate-in fade-in duration-200">
                <span className="font-bold text-base text-zinc-900 tracking-tight leading-tight">
                  LMS
                </span>
                <span className="text-[11px] font-medium text-zinc-400 capitalize truncate">
                  {portalConfig ? portalConfig.portalName : "Admin Workspace"}
                </span>
              </div>
            )}
          </div>

          {!collapsed && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200/60 shrink-0 animate-in fade-in duration-200">
              {portalConfig ? portalConfig.badgeLabel : effectiveRole}
            </span>
          )}
        </div>

        {/* Navigation Section */}
        <div>
          {!collapsed ? (
            <div className="px-3 mb-2 flex items-center justify-between text-[11px] font-semibold text-zinc-400 tracking-wider uppercase animate-in fade-in duration-200">
              <span>{portalConfig ? portalConfig.sectionLabel : "MAIN"}</span>
            </div>
          ) : (
            <div className="mx-auto w-8 h-px bg-zinc-200/80 mb-3" />
          )}

          <nav className="flex flex-col gap-1">
            {!mounted ? (
              <div className="flex flex-col gap-1.5 py-1 px-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-9 w-full rounded-xl bg-zinc-100/70 animate-pulse"
                  />
                ))}
              </div>
            ) : portalConfig ? (
              /* ROLE-BASED PORTAL NAVIGATION (Student / Instructor / Parent) */
              portalConfig.items.map((item) => {
                const Icon = item.icon
                const active = item.isActive
                  ? item.isActive(pathname)
                  : pathname.startsWith(item.href)

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      "relative flex items-center rounded-xl text-sm font-medium transition-all duration-200 group",
                      collapsed
                        ? "justify-center p-2.5 mx-auto w-11 h-11"
                        : "justify-between px-3 py-2.5",
                      active
                        ? collapsed
                          ? "bg-[#FFF9F2] text-[#D97706] font-semibold ring-1 ring-[#FFB543]/50 shadow-2xs"
                          : "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                        : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={cn(
                          "size-[18px] shrink-0 transition-colors",
                          active
                            ? "text-brand-orange"
                            : "text-zinc-400 group-hover:text-zinc-600"
                        )}
                      />
                      {!collapsed && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </div>

                    {/* Hover Tooltip when Collapsed */}
                    {collapsed && (
                      <span className="pointer-events-none absolute left-full ml-3 px-2.5 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-semibold whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 shadow-lg z-50">
                        {item.label}
                      </span>
                    )}
                  </Link>
                )
              })
            ) : (
              /* ADMIN NAVIGATION */
              filteredItems.map((sidebarItem) => {
                if (sidebarItem.type === "single") {
                  const item = sidebarItem.item
                  const Icon = item.icon
                  const active = item.isActive
                    ? item.isActive(pathname)
                    : pathname.startsWith(item.href)

                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "relative flex items-center rounded-xl text-sm font-medium transition-all duration-200 group",
                        collapsed
                          ? "justify-center p-2.5 mx-auto w-11 h-11"
                          : "justify-between px-3 py-2.5",
                        active
                          ? "bg-zinc-100/80 text-zinc-900 font-semibold"
                          : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon
                          className={cn(
                            "size-[18px] shrink-0 transition-colors",
                            active
                              ? item.id === "overview"
                                ? "text-zinc-900"
                                : "text-brand-orange"
                              : "text-zinc-400 group-hover:text-zinc-600"
                          )}
                        />
                        {!collapsed && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </div>

                      {collapsed && (
                        <span className="pointer-events-none absolute left-full ml-3 px-2.5 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-semibold whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 shadow-lg z-50">
                          {item.label}
                        </span>
                      )}
                    </Link>
                  )
                }

                // Parent group
                const group = sidebarItem.group
                const Icon = group.icon
                const isGroupActive = group.isActive
                  ? group.isActive(pathname)
                  : false
                const isExpanded = !collapsed && !!expandedParents[group.id]

                return (
                  <div key={group.id} className="flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => toggleParent(group.id)}
                      title={collapsed ? group.label : undefined}
                      className={cn(
                        "relative flex items-center rounded-xl text-sm font-medium transition-all duration-200 group text-left cursor-pointer",
                        collapsed
                          ? "justify-center p-2.5 mx-auto w-11 h-11"
                          : "justify-between px-3 py-2.5",
                        isGroupActive
                          ? "text-zinc-900 font-semibold bg-zinc-50"
                          : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon
                          className={cn(
                            "size-[18px] shrink-0 transition-colors",
                            group.iconClassName,
                            isGroupActive
                              ? "text-zinc-900"
                              : "text-zinc-400 group-hover:text-zinc-600"
                          )}
                        />
                        {!collapsed && (
                          <span className="truncate">{group.label}</span>
                        )}
                      </div>
                      {!collapsed &&
                        (isExpanded ? (
                          <ChevronDown className="size-4 text-zinc-600 shrink-0 transition-transform duration-200" />
                        ) : (
                          <ChevronRight className="size-4 text-zinc-400 group-hover:text-zinc-500 shrink-0 transition-transform duration-200" />
                        ))}

                      {collapsed && (
                        <span className="pointer-events-none absolute left-full ml-3 px-2.5 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-semibold whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 shadow-lg z-50">
                          {group.label}
                        </span>
                      )}
                    </button>

                    {/* Animated Nested Content */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="flex flex-col gap-1 pl-4 pr-1 mt-0.5">
                            {group.subGroups &&
                              group.subGroups.map((sub) => {
                                const isSubActive = sub.isActive
                                  ? sub.isActive(pathname)
                                  : false
                                const isSubExpanded = !!expandedSubGroups[sub.id]

                                return (
                                  <div
                                    key={sub.id}
                                    className="flex flex-col gap-1"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => toggleSubGroup(sub.id)}
                                      className={cn(
                                        "flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group cursor-pointer text-left",
                                        isSubActive
                                          ? "text-zinc-900 font-semibold"
                                          : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
                                      )}
                                    >
                                      <span>{sub.label}</span>
                                      {isSubExpanded ? (
                                        <ChevronDown className="size-3.5 text-zinc-500" />
                                      ) : (
                                        <ChevronRight className="size-3.5 text-zinc-400" />
                                      )}
                                    </button>

                                    <AnimatePresence initial={false}>
                                      {isSubExpanded && (
                                        <motion.div
                                          initial={{ height: 0, opacity: 0 }}
                                          animate={{ height: "auto", opacity: 1 }}
                                          exit={{ height: 0, opacity: 0 }}
                                          transition={{ duration: 0.18 }}
                                          className="overflow-hidden"
                                        >
                                          <div className="flex flex-col gap-1 pl-4 mt-0.5">
                                            {sub.children.map((child) => {
                                              const isChildActive = child.isActive
                                                ? child.isActive(pathname)
                                                : pathname === child.href

                                              return (
                                                <Link
                                                  key={child.id}
                                                  href={child.href}
                                                  className={cn(
                                                    "flex items-center px-3 py-2 rounded-xl text-xs font-medium transition-all",
                                                    isChildActive
                                                      ? "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                                                      : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
                                                  )}
                                                >
                                                  {child.label}
                                                </Link>
                                              )
                                            })}
                                          </div>
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                )
                              })}

                            {group.directLinks &&
                              group.directLinks.map((link) => {
                                const isLinkActive = link.isActive
                                  ? link.isActive(pathname)
                                  : pathname === link.href

                                return (
                                  <Link
                                    key={link.id}
                                    href={link.href}
                                    className={cn(
                                      "flex items-center px-3 py-2 rounded-xl text-xs font-medium transition-all",
                                      isLinkActive
                                        ? "bg-[#FFF9F2] text-[#D97706] font-semibold border-l-2 border-[#FFB543] pl-2.5 shadow-2xs"
                                        : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
                                    )}
                                  >
                                    {link.label}
                                  </Link>
                                )
                              })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })
            )}
          </nav>
        </div>
      </div>

      {/* Bottom Profile / Quick Info Card */}
      <div className="flex flex-col gap-2 pt-4 border-t border-zinc-100">
        <Link
          href={portalConfig ? portalConfig.profileHref : "/settings"}
          title={collapsed ? user?.fullName || "Active User" : undefined}
          className={cn(
            "relative flex items-center rounded-xl text-xs font-medium transition-all group bg-zinc-50/70 border border-zinc-100 hover:bg-zinc-100",
            collapsed
              ? "justify-center p-2 mx-auto w-11 h-11"
              : "justify-between px-3 py-2",
            (isSettingsActive || pathname.includes("/profile")) &&
            "bg-zinc-100 text-zinc-900 font-semibold"
          )}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative size-6 rounded-full overflow-hidden bg-zinc-200 shrink-0">
              <Image
                src={user?.profileImg || "/dina-farouk.jpg"}
                alt="user"
                fill
                sizes="24px"
                className="object-cover"
              />
            </div>
            {!collapsed && (
              <div className="flex flex-col truncate">
                <span className="truncate font-semibold text-zinc-800">
                  {user?.fullName || "Active User"}
                </span>
                <span className="text-[10px] text-zinc-400 capitalize">
                  {effectiveRole} Settings
                </span>
              </div>
            )}
          </div>
          {!collapsed && (
            <ChevronRight className="size-3.5 text-zinc-400 group-hover:text-zinc-600 shrink-0" />
          )}

          {collapsed && (
            <span className="pointer-events-none absolute left-full ml-3 px-2.5 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-semibold whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 shadow-lg z-50">
              {user?.fullName || "Active User"}
            </span>
          )}
        </Link>
      </div>
    </>
  )

  return (
    <>
      {/* Mobile / Tablet Slide-Over Drawer (triggered from PageHeader or MobileSidebarFallbackBar) */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeMobile}
              className="fixed inset-0 z-50 bg-[#1E3A54]/60 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-white border-r border-zinc-200/80 px-4 py-6 flex flex-col justify-between overflow-y-auto shadow-2xl lg:hidden select-none"
            >
              <button
                type="button"
                onClick={closeMobile}
                aria-label="Close sidebar"
                className="absolute top-4 right-4 size-8 rounded-xl bg-[#243B53]/10 hover:bg-[#243B53] text-[#243B53] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="size-4" />
              </button>
              {renderNavContent(false)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex h-screen sticky top-0 flex-col justify-between bg-white border-r border-zinc-200/80 py-6 select-none z-30 transition-[width,min-width,padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isCollapsed
            ? "w-[78px] min-w-[78px] px-2.5"
            : "w-64 min-w-[16rem] px-4"
        )}
      >
        {/* Floating Collapse / Expand Toggle Button */}
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3.5 top-7 z-40 size-7 rounded-full bg-white border border-zinc-200/90 text-zinc-500 hover:text-brand-orange hover:border-brand-orange shadow-sm flex items-center justify-center transition-all duration-200 hover:scale-105 cursor-pointer"
        >
          <ChevronLeft
            className={cn(
              "size-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              isCollapsed && "rotate-180"
            )}
          />
        </button>

        {/* Scrollable Content Wrapper */}
        <div
          className={cn(
            "flex-1 flex flex-col justify-between min-h-0",
            isCollapsed ? "overflow-visible" : "overflow-y-auto"
          )}
        >
          {renderNavContent(isCollapsed)}
        </div>
      </aside>
    </>
  )
}

/**
 * Compact mobile/tablet top bar shown automatically ONLY on dashboard pages
 * that do not render <PageHeader /> (e.g., detail pages), ensuring the sidebar
 * menu icon is always cleanly accessible at the top on small screens.
 */
export function MobileSidebarFallbackBar() {
  const pageHeaderCount = useSidebarStore((s) => s.pageHeaderCount)
  const openMobile = useSidebarStore((s) => s.openMobile)
  const user = useAuthStore((s) => s.user)

  if (pageHeaderCount > 0) return null

  return (
    <div className="lg:hidden sticky top-0 z-30 w-full flex items-center justify-between gap-3 px-4 py-3 bg-white/95 backdrop-blur-md border-b border-zinc-200/80">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={openMobile}
          aria-label="Open navigation menu"
          className="size-10 rounded-xl bg-[#243B53] hover:bg-[#1E3348] text-white flex items-center justify-center shrink-0 shadow-xs transition-all active:scale-95 cursor-pointer"
        >
          <Menu className="size-5 text-[#FFB543]" />
        </button>
        <div className="flex items-center gap-2 min-w-0">
          <Image
            src="/INNOVATION LOGO.png"
            alt="Innovation LMS"
            width={28}
            height={28}
            className="h-7 w-auto object-contain shrink-0"
          />
          <span className="font-bold text-sm text-[#243B53] truncate">
            Innovation LMS
          </span>
        </div>
      </div>

      <div className="relative size-8 rounded-full overflow-hidden shrink-0 border border-zinc-200">
        <Image
          src={user?.profileImg || "/dina-farouk.jpg"}
          alt={user?.fullName || "User avatar"}
          fill
          sizes="32px"
          className="object-cover"
        />
      </div>
    </div>
  )
}
