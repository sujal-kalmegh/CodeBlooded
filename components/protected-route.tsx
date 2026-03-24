"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Loader2 } from "lucide-react"

interface ProtectedRouteProps {
  children: React.ReactNode
  allowedRole: "student" | "warden"
}

export function ProtectedRoute({ children, allowedRole }: ProtectedRouteProps) {
  const { user, userData, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/")
      } else if (userData && userData.role !== allowedRole) {
        // Redirect to correct dashboard
        if (userData.role === "student") {
          router.push("/student/dashboard")
        } else if (userData.role === "warden") {
          router.push("/warden/dashboard")
        }
      }
    }
  }, [user, userData, loading, router, allowedRole])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (!user || (userData && userData.role !== allowedRole)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  return <>{children}</>
}
