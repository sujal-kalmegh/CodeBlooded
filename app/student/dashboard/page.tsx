"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { db } from "@/lib/firebase"
<<<<<<< HEAD
import { collection, query, where, onSnapshot } from "firebase/firestore"
=======
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore"
>>>>>>> fc84a3a1c2e0b6a753f8209b6b9c9e8516de6970
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DoorOpen, MessageSquareWarning, Building2 } from "lucide-react"
import type { GatePass, Complaint } from "@/types/firestore"
import Link from "next/link"

export default function StudentDashboard() {
  const { userData } = useAuth()
  const [gatePasses, setGatePasses] = useState<GatePass[]>([])
  const [complaints, setComplaints] = useState<Complaint[]>([])

  useEffect(() => {
    if (!userData?.uid) return

<<<<<<< HEAD
    // Subscribe to gate passes (no orderBy to avoid composite index requirement)
    const gatePassQuery = query(
      collection(db, "gatepasses"),
      where("studentId", "==", userData.uid)
    )
    const unsubGatePasses = onSnapshot(gatePassQuery, (snapshot) => {
      const passes = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      })) as GatePass[]
      // Sort client-side by createdAt descending
      passes.sort((a, b) => {
        const aTime = a.createdAt?.toDate?.()?.getTime() || 0
        const bTime = b.createdAt?.toDate?.()?.getTime() || 0
        return bTime - aTime
      })
      setGatePasses(passes)
    })

    // Subscribe to complaints (no orderBy to avoid composite index requirement)
    const complaintsQuery = query(
      collection(db, "complaints"),
      where("studentId", "==", userData.uid)
    )
    const unsubComplaints = onSnapshot(complaintsQuery, (snapshot) => {
      const comp = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      })) as Complaint[]
      // Sort client-side by createdAt descending
      comp.sort((a, b) => {
        const aTime = a.createdAt?.toDate?.()?.getTime() || 0
        const bTime = b.createdAt?.toDate?.()?.getTime() || 0
        return bTime - aTime
      })
=======
    // Subscribe to gate passes
    const gatePassQuery = query(
      collection(db, "gatepasses"),
      where("studentId", "==", userData.uid),
      orderBy("createdAt", "desc")
    )
    const unsubGatePasses = onSnapshot(gatePassQuery, (snapshot) => {
      const passes = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as GatePass[]
      setGatePasses(passes)
    })

    // Subscribe to complaints
    const complaintsQuery = query(
      collection(db, "complaints"),
      where("studentId", "==", userData.uid),
      orderBy("createdAt", "desc")
    )
    const unsubComplaints = onSnapshot(complaintsQuery, (snapshot) => {
      const comp = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Complaint[]
>>>>>>> fc84a3a1c2e0b6a753f8209b6b9c9e8516de6970
      setComplaints(comp)
    })

    return () => {
      unsubGatePasses()
      unsubComplaints()
    }
  }, [userData?.uid])

  const pendingPasses = gatePasses.filter((p) => p.status === "pending").length
  const openComplaints = complaints.filter((c) => c.status === "open" || c.status === "in_progress").length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome back, {userData?.name || "Student"}
        </h1>
        <p className="text-slate-600 mt-1">Here is an overview of your hostel activities</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/student/dashboard/gatepass">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                Pending Gate Passes
              </CardTitle>
              <DoorOpen className="h-5 w-5 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{pendingPasses}</div>
              <p className="text-xs text-slate-500 mt-1">
                {gatePasses.length} total requests
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/student/dashboard/room">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                Room Number
              </CardTitle>
              <Building2 className="h-5 w-5 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">
                {userData?.roomNumber || "N/A"}
              </div>
              <p className="text-xs text-slate-500 mt-1">Your assigned room</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/student/dashboard/complaints">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                Open Complaints
              </CardTitle>
              <MessageSquareWarning className="h-5 w-5 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{openComplaints}</div>
              <p className="text-xs text-slate-500 mt-1">
                {complaints.length} total filed
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Gate Pass Requests</CardTitle>
          <CardDescription>Your latest gate pass activities</CardDescription>
        </CardHeader>
        <CardContent>
          {gatePasses.length === 0 ? (
            <p className="text-slate-500 text-center py-8">
              No gate pass requests yet. Create your first request!
            </p>
          ) : (
            <div className="space-y-3">
              {gatePasses.slice(0, 5).map((pass) => (
                <div
                  key={pass.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-slate-900">{pass.destination}</p>
                    <p className="text-sm text-slate-500">{pass.reason}</p>
                  </div>
                  <StatusBadge status={pass.status} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
    approved: "bg-green-100 text-green-800 border-green-200",
    rejected: "bg-red-100 text-red-800 border-red-200",
    overdue: "bg-slate-100 text-slate-800 border-slate-200",
  }

  return (
    <Badge variant="outline" className={variants[status] || variants.pending}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  )
}
