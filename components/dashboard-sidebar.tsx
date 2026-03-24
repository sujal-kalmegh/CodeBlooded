"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import {
  Building2,
  ClipboardList,
  DoorOpen,
  Home,
  LogOut,
  MessageSquareWarning,
  Users,
} from "lucide-react"

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

const studentNavItems: NavItem[] = [
  { label: "Dashboard", href: "/student/dashboard", icon: Home },
  { label: "Gate Pass", href: "/student/dashboard/gatepass", icon: DoorOpen },
  { label: "My Room", href: "/student/dashboard/room", icon: Building2 },
  { label: "Complaints", href: "/student/dashboard/complaints", icon: MessageSquareWarning },
]

const wardenNavItems: NavItem[] = [
  { label: "Gate Passes", href: "/warden/dashboard", icon: ClipboardList },
  { label: "Rooms", href: "/warden/dashboard/rooms", icon: Building2 },
  { label: "Complaints", href: "/warden/dashboard/complaints", icon: MessageSquareWarning },
]

interface DashboardSidebarProps {
  role: "student" | "warden"
}

export function DashboardSidebar({ role }: DashboardSidebarProps) {
  const pathname = usePathname()
  const { signOut, userData } = useAuth()
  const navItems = role === "student" ? studentNavItems : wardenNavItems

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 bg-white border-r border-slate-200 min-h-screen">
        <div className="p-6 border-b border-slate-200">
          <Link href="/" className="flex items-center gap-2">
            <Building2 className="h-8 w-8 text-blue-600" />
            <span className="text-xl font-bold text-slate-900">HostelSync</span>
          </Link>
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center gap-3 px-4 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
              <Users className="h-4 w-4 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">
                {userData?.name || "User"}
              </p>
              <p className="text-xs text-slate-500 capitalize">{role}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start text-slate-600 hover:text-red-600 hover:bg-red-50"
            onClick={signOut}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50">
        <ul className="flex justify-around items-center h-16">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center justify-center px-3 py-2 text-xs font-medium transition-colors",
                    isActive ? "text-blue-600" : "text-slate-500"
                  )}
                >
                  <item.icon className={cn("h-5 w-5 mb-1", isActive && "text-blue-600")} />
                  {item.label}
                </Link>
              </li>
            )
          })}
          <li>
            <button
              onClick={signOut}
              className="flex flex-col items-center justify-center px-3 py-2 text-xs font-medium text-slate-500"
            >
              <LogOut className="h-5 w-5 mb-1" />
              Logout
            </button>
          </li>
        </ul>
      </nav>
    </>
  )
}
