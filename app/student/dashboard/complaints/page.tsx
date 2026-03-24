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
  Timestamp,
} from "firebase/firestore"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import { Loader2, AlertTriangle, Clock, CheckCircle2, AlertCircle } from "lucide-react"
import type { Complaint, ComplaintType, ComplaintUrgency } from "@/types/firestore"

export default function ComplaintsPage() {
  const { userData } = useAuth()
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form state
  const [type, setType] = useState<ComplaintType>("other")
  const [description, setDescription] = useState("")
  const [urgency, setUrgency] = useState<ComplaintUrgency>("normal")

  useEffect(() => {
    if (!userData?.uid) return

    const q = query(
      collection(db, "complaints"),
<<<<<<< HEAD
      where("studentId", "==", userData.uid)
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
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
      where("studentId", "==", userData.uid),
      orderBy("createdAt", "desc")
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const comp = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Complaint[]
>>>>>>> fc84a3a1c2e0b6a753f8209b6b9c9e8516de6970
      setComplaints(comp)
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
      const now = new Date()
      const slaHours = urgency === "urgent" ? 4 : 24
      const slaDeadline = new Date(now.getTime() + slaHours * 60 * 60 * 1000)

      await addDoc(collection(db, "complaints"), {
        studentId: userData.uid,
        studentName: userData.name,
        roomNumber: userData.roomNumber || "",
        type,
        description,
        urgency,
        status: "open",
        escalated: false,
        createdAt: serverTimestamp(),
        slaDeadline: Timestamp.fromDate(slaDeadline),
      })

      toast.success("Complaint submitted successfully!")
      setType("other")
      setDescription("")
      setUrgency("normal")
    } catch (error) {
      toast.error("Failed to submit complaint")
      console.error(error)
    } finally {
      setIsSubmitting(false)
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

    if (hours > 0) return `${hours}h ${minutes}m remaining`
    return `${minutes}m remaining`
  }

  const complaintTypes: { value: ComplaintType; label: string }[] = [
    { value: "plumbing", label: "Plumbing" },
    { value: "electrical", label: "Electrical" },
    { value: "cleanliness", label: "Cleanliness" },
    { value: "other", label: "Other" },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Complaints</h1>
        <p className="text-slate-600 mt-1">Report issues and track their resolution</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Complaint Form */}
        <Card>
          <CardHeader>
            <CardTitle>File a Complaint</CardTitle>
            <CardDescription>
              Report an issue with your room or hostel facilities
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="type">Complaint Type</Label>
                <Select
                  value={type}
                  onValueChange={(value: ComplaintType) => setType(value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {complaintTypes.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the issue in detail..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  rows={4}
                />
              </div>

              <div className="space-y-3">
                <Label>Urgency</Label>
                <RadioGroup
                  value={urgency}
                  onValueChange={(value: ComplaintUrgency) => setUrgency(value)}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="normal" id="normal" />
                    <Label htmlFor="normal" className="cursor-pointer">
                      Normal (24h SLA)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="urgent" id="urgent" />
                    <Label htmlFor="urgent" className="cursor-pointer text-red-600">
                      Urgent (4h SLA)
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Complaint"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* SLA Info */}
        <Card>
          <CardHeader>
            <CardTitle>Service Level Agreement (SLA)</CardTitle>
            <CardDescription>Expected resolution times</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle className="h-5 w-5 text-orange-600" />
                <span className="font-medium text-orange-800">Urgent Issues</span>
              </div>
              <p className="text-sm text-orange-700">
                Resolution within 4 hours. Use for critical issues affecting safety or habitability.
              </p>
            </div>
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="h-5 w-5 text-blue-600" />
                <span className="font-medium text-blue-800">Normal Issues</span>
              </div>
              <p className="text-sm text-blue-700">
                Resolution within 24 hours. For general maintenance and non-critical issues.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Complaints List */}
      <Card>
        <CardHeader>
          <CardTitle>My Complaints</CardTitle>
          <CardDescription>Track the status of your reported issues</CardDescription>
        </CardHeader>
        <CardContent>
          {complaints.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <AlertCircle className="h-10 w-10 mx-auto mb-3 text-slate-400" />
              <p>No complaints filed yet.</p>
              <p className="text-sm mt-1">Submit a complaint if you have any issues!</p>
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
                    className={`p-4 rounded-lg border ${
                      complaint.escalated || isOverdue
                        ? "bg-red-50 border-red-200"
                        : complaint.urgency === "urgent" && !isResolved
                        ? "bg-orange-50 border-orange-200"
                        : isResolved
                        ? "bg-green-50 border-green-200"
                        : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge
                            variant="outline"
                            className="capitalize bg-white"
                          >
                            {complaint.type}
                          </Badge>
                          <UrgencyBadge urgency={complaint.urgency} />
                          <StatusBadge status={complaint.status} escalated={complaint.escalated} />
                        </div>
                        <p className="text-slate-700 mt-2">{complaint.description}</p>
                        <p className="text-xs text-slate-500 mt-2">
                          Filed: {complaint.createdAt?.toDate?.()?.toLocaleString("en-IN") || "N/A"}
                        </p>
                      </div>
                      <div className="text-right">
                        {!isResolved && (
                          <div className={`flex items-center gap-1 text-sm ${
                            isOverdue ? "text-red-600" : "text-slate-600"
                          }`}>
                            <Clock className="h-4 w-4" />
                            {timeRemaining}
                          </div>
                        )}
                        {isResolved && (
                          <div className="flex items-center gap-1 text-sm text-green-600">
                            <CheckCircle2 className="h-4 w-4" />
                            Resolved
                          </div>
                        )}
                      </div>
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
    return (
      <Badge className="bg-red-100 text-red-800 border-red-200">
        Urgent
      </Badge>
    )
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
      <Badge className="bg-red-100 text-red-800 border-red-200 animate-pulse">
        Escalated
      </Badge>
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
