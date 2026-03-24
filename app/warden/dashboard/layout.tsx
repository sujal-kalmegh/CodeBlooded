import { ProtectedRoute } from "@/components/protected-route"
import { DashboardSidebar } from "@/components/dashboard-sidebar"

export default function WardenDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ProtectedRoute allowedRole="warden">
      <div className="flex min-h-screen bg-slate-50">
        <DashboardSidebar role="warden" />
        <main className="flex-1 p-6 md:p-8 pb-24 md:pb-8">
          {children}
        </main>
      </div>
    </ProtectedRoute>
  )
}
