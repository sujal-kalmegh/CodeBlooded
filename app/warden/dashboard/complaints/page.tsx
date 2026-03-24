"use client"

import { useEffect, useState, useCallback } from "react"
import { db } from "@/lib/firebase"
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
<<<<<<< HEAD
=======
  query,
  orderBy,
>>>>>>> fc84a3a1c2e0b6a753f8209b6b9c9e8516de6970
  Timestamp,
} from "firebase/firestore"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import {
  Loader2,
  AlertTriangle,
  Clock,
  CheckCircle2,
  PlayCircle,
  AlertCircle,
  Building2,
  User,
} from "lucide-react"
import type { Complaint } from "@/types/firestore"

export default function WardenComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState<string | null>(null)

  const checkSlaBreaches = useCallback(async (complaintsList: Complaint[]) => {
    const now = new Date()

    for (const complaint of complaintsList) {
      if (
        complaint.status !== "resolved" &&
        !complaint.escalated &&
        complaint.slaDeadline?.toDate &&
        now > complaint.slaDeadline.toDate()
      ) {
        // Auto-escalate breached complaints
        try {
          await updateDoc(doc(db, "complaints", complaint.id!), {
            escalated: true,
            status: "escalated",
          })
        } catch (error) {
          console.error("Failed to escalate complaint:", error)
        }
      }
    }
  }, [])

  useEffect(() => {
<<<<<<< HEAD
    const unsubscribe = onSnapshot(collection(db, "complaints"), (snapshot) => {
=======
    const complaintsQuery = query(
      collection(db, "complaints"),
      orderBy("createdAt", "desc")
    )

    const unsubscribe = onSnapshot(complaintsQuery, (snapshot) => {
>>>>>>> fc84a3a1c2e0b6a753f8209b6b9c9e8516de6970
      const comp = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Complaint[]

      // Sort: escalated first, then by urgency, then by SLA deadline
      comp.sort((a, b) => {
        // Escalated first
        if (a.escalated && !b.escalated) return -1
        if (!a.escalated && b.escalated) return 1

        // Then by urgency
        if (a.urgency === "urgent" && b.urgency !== "urgent") return -1
        if (a.urgency !== "urgent" && b.urgency === "urgent") return 1

        // Then by SLA deadline
        const aDeadline = a.slaDeadline?.toDate?.()?.getTime() || 0
        const bDeadline = b.slaDeadline?.toDate?.()?.getTime() || 0
        return aDeadline - bDeadline
      })

      setComplaints(comp)
      setLoading(false)

      // Check for SLA breaches
      checkSlaBreaches(comp)
    })

    // Check SLA every minute
    const interval = setInterval(() => {
      checkSlaBreaches(complaints)
    }, 60000)

    return () => {
      unsubscribe()
      clearInterval(interval)
    }
  }, [checkSlaBreaches, complaints])

  const handleStatusUpdate = async (
    complaintId: string,
    newStatus: "in_progress" | "resolved" | "escalated"
  ) => {
    setProcessingId(complaintId)

    try {
      const updateData: Partial<Complaint> = { status: newStatus }
      if (newStatus === "escalated") {
        updateData.escalated = true
      }

      await updateDoc(doc(db, "complaints", complaintId), updateData)
      toast.success(`Complaint marked as ${newStatus.replace("_", " ")}`)
    } catch (error) {
      toast.error("Failed to update complaint")
      console.error(error)
    } finally {
      setProcessingId(null)
    }
  }

  const getTimeRemaining = (deadline: Timestamp) => {
    if (!deadline?.toDate) return null
    const now = new Date()
    const deadlineDate = deadline.toDate()
    const diff = deadlineDate.getTime() - now.getTime()

    if (diff <= 0) return "Overdue"

    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
  }

  const getTimeRemainingClass = (deadline: Timestamp, urgency: string) => {
    if (!deadline?.toDate) return ""
    const now = new Date()
    const deadlineDate = deadline.toDate()
    const diff = deadlineDate.getTime() - now.getTime()

    if (diff <= 0) return "text-red-600"
    if (urgency === "urgent" && diff <= 60 * 60 * 1000) return "text-orange-600"
    return "text-slate-600"
  }

  const openComplaints = complaints.filter(
    (c) => c.status !== "resolved"
  ).length
  const escalatedCount = complaints.filter((c) => c.escalated).length

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Complaint Management</h1>
        <p className="text-slate-600 mt-1">Monitor and resolve student complaints</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total</p>
                <p className="text-2xl font-bold text-slate-900">{complaints.length}</p>
              </div>
              <AlertCircle className="h-6 w-6 text-slate-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Open</p>
                <p className="text-2xl font-bold text-slate-900">{openComplaints}</p>
              </div>
              <Clock className="h-6 w-6 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Escalated</p>
                <p className="text-2xl font-bold text-red-600">{escalatedCount}</p>
              </div>
              <AlertTriangle className="h-6 w-6 text-red-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Resolved</p>
                <p className="text-2xl font-bold text-green-600">
                  {complaints.filter((c) => c.status === "resolved").length}
                </p>
              </div>
              <CheckCircle2 className="h-6 w-6 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Complaints List */}
      <Card>
        <CardHeader>
          <CardTitle>All Complaints</CardTitle>
          <CardDescription>
            Sorted by priority: escalated, urgent, then by SLA deadline
          </CardDescription>
        </CardHeader>
        <CardContent>
          {complaints.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <CheckCircle2 className="h-10 w-10 mx-auto mb-3 text-green-400" />
              <p>No complaints at this time</p>
              <p className="text-sm mt-1">All issues have been addressed</p>
            </div>
          ) : (
            <div className="space-y-4">
              {complaints.map((complaint) => {
                const timeRemaining = getTimeRemaining(complaint.slaDeadline)
                const isOverdue = timeRemaining === "Overdue"
                const isResolved = complaint.status === "resolved"

                return (
                  <div
                    key={complaint.id}
                    className={`p-4 rounded-lg border-2 ${
                      complaint.escalated || isOverdue
                        ? "bg-red-50 border-red-300 animate-pulse"
                        : complaint.urgency === "urgent" && !isResolved
                        ? "bg-orange-50 border-orange-200"
                        : isResolved
                        ? "bg-green-50 border-green-200"
                        : "bg-white border-slate-200"
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <Badge variant="outline" className="capitalize bg-white">
                            {complaint.type}
                          </Badge>
                          <UrgencyBadge urgency={complaint.urgency} />
                          <StatusBadge
                            status={complaint.status}
                            escalated={complaint.escalated}
                          />
                        </div>

                        <p className="text-slate-700 mb-2">{complaint.description}</p>

                        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                          <div className="flex items-center gap-1">
                            <User className="h-4 w-4" />
                            {complaint.studentName}
                          </div>
                          <div className="flex items-center gap-1">
                            <Building2 className="h-4 w-4" />
                            Room {complaint.roomNumber}
                          </div>
                          {!isResolved && (
                            <div
                              className={`flex items-center gap-1 font-medium ${getTimeRemainingClass(
                                complaint.slaDeadline,
                                complaint.urgency
                              )}`}
                            >
                              <Clock className="h-4 w-4" />
                              {timeRemaining}
                            </div>
                          )}
                        </div>
                      </div>

                      {!isResolved && (
                        <div className="flex flex-wrap gap-2">
                          {complaint.status === "open" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-blue-600 border-blue-200 hover:bg-blue-50"
                              onClick={() =>
                                handleStatusUpdate(complaint.id!, "in_progress")
                              }
                              disabled={processingId === complaint.id}
                            >
                              {processingId === complaint.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <>
                                  <PlayCircle className="h-4 w-4 mr-1" />
                                  In Progress
                                </>
                              )}
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-green-600 border-green-200 hover:bg-green-50"
                            onClick={() =>
                              handleStatusUpdate(complaint.id!, "resolved")
                            }
                            disabled={processingId === complaint.id}
                          >
                            {processingId === complaint.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <>
                                <CheckCircle2 className="h-4 w-4 mr-1" />
                                Resolve
                              </>
                            )}
                          </Button>
                          {!complaint.escalated && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 border-red-200 hover:bg-red-50"
                              onClick={() =>
                                handleStatusUpdate(complaint.id!, "escalated")
                              }
                              disabled={processingId === complaint.id}
                            >
                              {processingId === complaint.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <>
                                  <AlertTriangle className="h-4 w-4 mr-1" />
                                  Escalate
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function UrgencyBadge({ urgency }: { urgency: string }) {
  if (urgency === "urgent") {
    return <Badge className="bg-red-100 text-red-800 border-red-200">Urgent</Badge>
  }
  return (
    <Badge variant="outline" className="bg-slate-100 text-slate-600">
      Normal
    </Badge>
  )
}

function StatusBadge({ status, escalated }: { status: string; escalated: boolean }) {
  if (escalated) {
    return (
      <Badge className="bg-red-100 text-red-800 border-red-200">Escalated</Badge>
    )
  }

  const variants: Record<string, string> = {
    open: "bg-yellow-100 text-yellow-800 border-yellow-200",
    in_progress: "bg-blue-100 text-blue-800 border-blue-200",
    resolved: "bg-green-100 text-green-800 border-green-200",
    escalated: "bg-red-100 text-red-800 border-red-200",
  }

  const labels: Record<string, string> = {
    open: "Open",
    in_progress: "In Progress",
    resolved: "Resolved",
    escalated: "Escalated",
  }

  return (
    <Badge variant="outline" className={variants[status] || variants.open}>
      {labels[status] || status}
    </Badge>
  )
}
