"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { db } from "@/lib/firebase"
import {
  collection,
  query,
  where,
  onSnapshot,
<<<<<<< HEAD
=======
  orderBy,
>>>>>>> fc84a3a1c2e0b6a753f8209b6b9c9e8516de6970
  addDoc,
  serverTimestamp,
} from "firebase/firestore"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import type { GatePass } from "@/types/firestore"

export default function GatePassPage() {
  const { userData } = useAuth()
  const [gatePasses, setGatePasses] = useState<GatePass[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form state
  const [reason, setReason] = useState("")
  const [destination, setDestination] = useState("")
  const [outTime, setOutTime] = useState("")
  const [returnTime, setReturnTime] = useState("")

  useEffect(() => {
    if (!userData?.uid) return

    const q = query(
      collection(db, "gatepasses"),
<<<<<<< HEAD
      where("studentId", "==", userData.uid)
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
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
=======
      where("studentId", "==", userData.uid),
      orderBy("createdAt", "desc")
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const passes = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as GatePass[]
>>>>>>> fc84a3a1c2e0b6a753f8209b6b9c9e8516de6970
      setGatePasses(passes)
    })

    return () => unsubscribe()
  }, [userData?.uid])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!userData?.uid || !userData?.name) {
      toast.error("User data not available")
      return
    }

    setIsSubmitting(true)

    try {
      await addDoc(collection(db, "gatepasses"), {
        studentId: userData.uid,
        studentName: userData.name,
        reason,
        destination,
        outTime,
        returnTime,
        status: "pending",
        wardenNote: "",
        createdAt: serverTimestamp(),
      })

      toast.success("Gate pass request submitted!")
      setReason("")
      setDestination("")
      setOutTime("")
      setReturnTime("")
    } catch (error) {
      toast.error("Failed to submit request")
      console.error(error)
    } finally {
      setIsSubmitting(false)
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
        <h1 className="text-2xl font-bold text-slate-900">Gate Pass</h1>
        <p className="text-slate-600 mt-1">Request permission to leave the hostel</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Request Form */}
        <Card>
          <CardHeader>
            <CardTitle>New Request</CardTitle>
            <CardDescription>Fill in the details for your gate pass</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reason">Reason</Label>
                <Textarea
                  id="reason"
                  placeholder="Explain why you need to leave..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="destination">Destination</Label>
                <Input
                  id="destination"
                  placeholder="Where are you going?"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="outTime">Out Time</Label>
                  <Input
                    id="outTime"
                    type="datetime-local"
                    value={outTime}
                    onChange={(e) => setOutTime(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="returnTime">Return Time</Label>
                  <Input
                    id="returnTime"
                    type="datetime-local"
                    value={returnTime}
                    onChange={(e) => setReturnTime(e.target.value)}
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Request"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Status Info */}
        <Card>
          <CardHeader>
            <CardTitle>Status Guide</CardTitle>
            <CardDescription>Understanding gate pass statuses</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                Pending
              </Badge>
              <span className="text-sm text-slate-600">
                Awaiting warden approval
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Badge className="bg-green-100 text-green-800 border-green-200">
                Approved
              </Badge>
              <span className="text-sm text-slate-600">
                You can leave at the scheduled time
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Badge className="bg-red-100 text-red-800 border-red-200">
                Rejected
              </Badge>
              <span className="text-sm text-slate-600">
                Request was declined by warden
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Badge className="bg-slate-100 text-slate-800 border-slate-200">
                Overdue
              </Badge>
              <span className="text-sm text-slate-600">
                Return time has passed
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gate Pass History */}
      <Card>
        <CardHeader>
          <CardTitle>My Gate Passes</CardTitle>
          <CardDescription>View all your gate pass requests</CardDescription>
        </CardHeader>
        <CardContent>
          {gatePasses.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <p>No gate pass requests yet.</p>
              <p className="text-sm mt-1">Submit your first request above!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Destination</TableHead>
                    <TableHead>Out Time</TableHead>
                    <TableHead>Return Time</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Warden Note</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {gatePasses.map((pass) => (
                    <TableRow key={pass.id}>
                      <TableCell className="text-slate-600">
                        {pass.createdAt?.toDate?.()?.toLocaleDateString("en-IN") || "N/A"}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {pass.reason}
                      </TableCell>
                      <TableCell>{pass.destination}</TableCell>
                      <TableCell>{formatDateTime(pass.outTime)}</TableCell>
                      <TableCell>{formatDateTime(pass.returnTime)}</TableCell>
                      <TableCell>
                        <StatusBadge status={pass.status} />
                      </TableCell>
                      <TableCell className="text-slate-600 max-w-[200px] truncate">
                        {pass.wardenNote || "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
