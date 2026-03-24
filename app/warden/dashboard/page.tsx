"use client"

import { useEffect, useState } from "react"
import { db } from "@/lib/firebase"
<<<<<<< HEAD
import { collection, onSnapshot, doc, updateDoc, getDoc } from "firebase/firestore"
=======
import {
  collection,
  query,
  where,
  onSnapshot,
  orderBy,
  doc,
  updateDoc,
  Timestamp,
} from "firebase/firestore"
>>>>>>> fc84a3a1c2e0b6a753f8209b6b9c9e8516de6970
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { Loader2, Check, X, Clock, MapPin, User, Calendar } from "lucide-react"
import type { GatePass } from "@/types/firestore"

export default function WardenGatePassesPage() {
  const [pendingPasses, setPendingPasses] = useState<GatePass[]>([])
  const [todayPasses, setTodayPasses] = useState<GatePass[]>([])
  const [processingId, setProcessingId] = useState<string | null>(null)
  const [rejectingId, setRejectingId] = useState<string | null>(null)
  const [rejectNote, setRejectNote] = useState("")

  useEffect(() => {
<<<<<<< HEAD
    // Subscribe to ALL gate passes and filter client-side to avoid composite index requirement
    const unsubscribe = onSnapshot(collection(db, "gatepasses"), (snapshot) => {
      const allPasses = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      })) as GatePass[]
      
      // Filter for pending passes and sort by createdAt ascending
      const pending = allPasses
        .filter((pass) => pass.status === "pending")
        .sort((a, b) => {
          const aTime = a.createdAt?.toDate?.()?.getTime() || 0
          const bTime = b.createdAt?.toDate?.()?.getTime() || 0
          return aTime - bTime
        })
      setPendingPasses(pending)
      
      // Filter for today's processed passes
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      const processed = allPasses
        .filter((pass) => {
          if (pass.status !== "approved" && pass.status !== "rejected") return false
          const createdAt = pass.createdAt?.toDate?.()
          return createdAt && createdAt >= today
        })
        .sort((a, b) => {
          const aTime = a.createdAt?.toDate?.()?.getTime() || 0
          const bTime = b.createdAt?.toDate?.()?.getTime() || 0
          return bTime - aTime
        })
      setTodayPasses(processed)
    }, (error) => {
      console.error("Error fetching gate passes:", error)
    })

    return () => unsubscribe()
=======
    // Subscribe to pending gate passes
    const pendingQuery = query(
      collection(db, "gatepasses"),
      where("status", "==", "pending"),
      orderBy("createdAt", "asc")
    )
    const unsubPending = onSnapshot(pendingQuery, (snapshot) => {
      const passes = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as GatePass[]
      setPendingPasses(passes)
    })

    // Subscribe to today's processed passes
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayQuery = query(
      collection(db, "gatepasses"),
      where("status", "in", ["approved", "rejected"]),
      orderBy("createdAt", "desc")
    )
    const unsubToday = onSnapshot(todayQuery, (snapshot) => {
      const passes = snapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
        .filter((pass) => {
          const createdAt = (pass as GatePass).createdAt?.toDate?.()
          return createdAt && createdAt >= today
        }) as GatePass[]
      setTodayPasses(passes)
    })

    return () => {
      unsubPending()
      unsubToday()
    }
>>>>>>> fc84a3a1c2e0b6a753f8209b6b9c9e8516de6970
  }, [])

  const handleApprove = async (pass: GatePass) => {
    if (!pass.id) return
    setProcessingId(pass.id)

    try {
      await updateDoc(doc(db, "gatepasses", pass.id), {
        status: "approved",
      })

      // Send SMS notification
<<<<<<< HEAD
      const studentDoc = await getDoc(doc(db, "students", pass.studentId))
=======
      const studentDoc = await import("firebase/firestore").then(({ getDoc, doc: docRef }) =>
        getDoc(docRef(db, "students", pass.studentId))
      )
>>>>>>> fc84a3a1c2e0b6a753f8209b6b9c9e8516de6970
      
      if (studentDoc.exists()) {
        const studentData = studentDoc.data()
        if (studentData.parentPhone) {
          await fetch("/api/send-sms", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              phone: studentData.parentPhone,
              studentName: pass.studentName,
              outTime: pass.outTime,
              returnTime: pass.returnTime,
              type: "approved",
            }),
          })
        }
      }

      toast.success(`Gate pass approved for ${pass.studentName}`)
    } catch (error) {
      toast.error("Failed to approve gate pass")
      console.error(error)
    } finally {
      setProcessingId(null)
    }
  }

  const handleReject = async (pass: GatePass) => {
    if (!pass.id || !rejectNote.trim()) {
      toast.error("Please enter a reason for rejection")
      return
    }

    setProcessingId(pass.id)

    try {
      await updateDoc(doc(db, "gatepasses", pass.id), {
        status: "rejected",
        wardenNote: rejectNote,
      })

      // Send SMS notification
<<<<<<< HEAD
      const studentDoc = await getDoc(doc(db, "students", pass.studentId))
=======
      const studentDoc = await import("firebase/firestore").then(({ getDoc, doc: docRef }) =>
        getDoc(docRef(db, "students", pass.studentId))
      )
>>>>>>> fc84a3a1c2e0b6a753f8209b6b9c9e8516de6970

      if (studentDoc.exists()) {
        const studentData = studentDoc.data()
        if (studentData.parentPhone) {
          await fetch("/api/send-sms", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              phone: studentData.parentPhone,
              studentName: pass.studentName,
              type: "rejected",
            }),
          })
        }
      }

      toast.success(`Gate pass rejected for ${pass.studentName}`)
      setRejectingId(null)
      setRejectNote("")
    } catch (error) {
      toast.error("Failed to reject gate pass")
      console.error(error)
    } finally {
      setProcessingId(null)
    }
  }

  const formatDateTime = (dateTimeStr: string) => {
    if (!dateTimeStr) return "N/A"
    const date = new Date(dateTimeStr)
    return date.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Gate Pass Management</h1>
        <p className="text-slate-600 mt-1">Review and approve student gate pass requests</p>
      </div>

      {/* Pending Requests */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-yellow-500" />
            Pending Requests
            {pendingPasses.length > 0 && (
              <Badge className="bg-yellow-100 text-yellow-800">{pendingPasses.length}</Badge>
            )}
          </CardTitle>
          <CardDescription>Gate passes awaiting your approval</CardDescription>
        </CardHeader>
        <CardContent>
          {pendingPasses.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Clock className="h-10 w-10 mx-auto mb-3 text-slate-400" />
              <p>No pending requests</p>
              <p className="text-sm mt-1">All gate pass requests have been processed</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {pendingPasses.map((pass) => (
                <div
                  key={pass.id}
                  className="p-4 border border-yellow-200 bg-yellow-50 rounded-lg"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-slate-500" />
                      <span className="font-medium text-slate-900">{pass.studentName}</span>
                    </div>
                    <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                  </div>

                  <div className="space-y-2 text-sm">
                    <p className="text-slate-700">
                      <strong>Reason:</strong> {pass.reason}
                    </p>
                    <div className="flex items-center gap-1 text-slate-600">
                      <MapPin className="h-4 w-4" />
                      {pass.destination}
                    </div>
                    <div className="flex items-center gap-1 text-slate-600">
                      <Calendar className="h-4 w-4" />
                      {formatDateTime(pass.outTime)} - {formatDateTime(pass.returnTime)}
                    </div>
                  </div>

                  {rejectingId === pass.id ? (
                    <div className="mt-4 space-y-2">
                      <Input
                        placeholder="Reason for rejection..."
                        value={rejectNote}
                        onChange={(e) => setRejectNote(e.target.value)}
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleReject(pass)}
                          disabled={processingId === pass.id}
                        >
                          {processingId === pass.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            "Confirm Reject"
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setRejectingId(null)
                            setRejectNote("")
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2 mt-4">
                      <Button
                        size="sm"
                        className="flex-1 bg-green-600 hover:bg-green-700"
                        onClick={() => handleApprove(pass)}
                        disabled={processingId === pass.id}
                      >
                        {processingId === pass.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <Check className="h-4 w-4 mr-1" />
                            Approve
                          </>
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="flex-1"
                        onClick={() => setRejectingId(pass.id!)}
                        disabled={processingId === pass.id}
                      >
                        <X className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Today's History */}
      <Card>
        <CardHeader>
          <CardTitle>Today&apos;s Processed Passes</CardTitle>
          <CardDescription>Gate passes approved or rejected today</CardDescription>
        </CardHeader>
        <CardContent>
          {todayPasses.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <p>No passes processed today</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayPasses.map((pass) => (
                <div
                  key={pass.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-slate-900">{pass.studentName}</p>
                    <p className="text-sm text-slate-500">
                      {pass.destination} | {formatDateTime(pass.outTime)}
                    </p>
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
    approved: "bg-green-100 text-green-800 border-green-200",
    rejected: "bg-red-100 text-red-800 border-red-200",
  }

  return (
    <Badge variant="outline" className={variants[status] || ""}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  )
}
