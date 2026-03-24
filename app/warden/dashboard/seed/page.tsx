"use client"

import { useState } from "react"
import { db } from "@/lib/firebase"
import {
  collection,
  doc,
  setDoc,
  addDoc,
  Timestamp,
  getDocs,
  deleteDoc,
} from "firebase/firestore"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { Loader2, Database, Trash2, AlertTriangle } from "lucide-react"

export default function SeedPage() {
  const [isSeeding, setIsSeeding] = useState(false)
  const [isClearing, setIsClearing] = useState(false)

  const seedData = async () => {
    setIsSeeding(true)

    try {
      // Create demo student UIDs (these would normally come from Firebase Auth)
      const studentIds = {
        arjun: "demo-student-arjun-001",
        priya: "demo-student-priya-002",
        rahul: "demo-student-rahul-003",
      }

      // Seed Students
      await setDoc(doc(db, "students", studentIds.arjun), {
        name: "Arjun Sharma",
        roomNumber: "101",
        parentPhone: "9876543210",
        parentName: "Rajesh Sharma",
        email: "arjun@example.com",
        role: "student",
      })

      await setDoc(doc(db, "students", studentIds.priya), {
        name: "Priya Nair",
        roomNumber: "102",
        parentPhone: "9876543211",
        parentName: "Suresh Nair",
        email: "priya@example.com",
        role: "student",
      })

      await setDoc(doc(db, "students", studentIds.rahul), {
        name: "Rahul Verma",
        roomNumber: "101",
        parentPhone: "9876543212",
        parentName: "Amit Verma",
        email: "rahul@example.com",
        role: "student",
      })

      // Seed Rooms
      const rooms = [
        {
          roomNumber: "101",
          floor: 1,
          capacity: 4,
          occupants: [studentIds.arjun, studentIds.rahul],
        },
        {
          roomNumber: "102",
          floor: 1,
          capacity: 4,
          occupants: [studentIds.priya],
        },
        {
          roomNumber: "103",
          floor: 1,
          capacity: 4,
          occupants: [],
        },
        {
          roomNumber: "104",
          floor: 1,
          capacity: 4,
          occupants: [],
        },
      ]

      for (const room of rooms) {
        await addDoc(collection(db, "rooms"), room)
      }

      // Seed a pending gate pass from Arjun
      const now = new Date()
      const outTime = new Date(now.getTime() + 2 * 60 * 60 * 1000) // 2 hours from now
      const returnTime = new Date(now.getTime() + 6 * 60 * 60 * 1000) // 6 hours from now

      await addDoc(collection(db, "gatepasses"), {
        studentId: studentIds.arjun,
        studentName: "Arjun Sharma",
        reason: "Family visit - need to go to railway station to pick up parents",
        destination: "Railway Station, City Center",
        outTime: outTime.toISOString().slice(0, 16),
        returnTime: returnTime.toISOString().slice(0, 16),
        status: "pending",
        wardenNote: "",
        createdAt: Timestamp.now(),
      })

      // Seed Complaints
      // 1. Already breached complaint (SLA deadline 2 hours ago)
      const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000)
      await addDoc(collection(db, "complaints"), {
        studentId: studentIds.priya,
        studentName: "Priya Nair",
        roomNumber: "102",
        type: "plumbing",
        description: "Water leakage from bathroom tap. Water is continuously dripping and wasting water.",
        urgency: "urgent",
        status: "escalated",
        escalated: true,
        createdAt: Timestamp.fromDate(new Date(now.getTime() - 6 * 60 * 60 * 1000)),
        slaDeadline: Timestamp.fromDate(twoHoursAgo),
      })

      // 2. Urgent complaint with 2 hours remaining
      const twoHoursFromNow = new Date(now.getTime() + 2 * 60 * 60 * 1000)
      await addDoc(collection(db, "complaints"), {
        studentId: studentIds.rahul,
        studentName: "Rahul Verma",
        roomNumber: "101",
        type: "electrical",
        description: "Fan not working properly. Makes loud noise and sometimes stops rotating.",
        urgency: "urgent",
        status: "open",
        escalated: false,
        createdAt: Timestamp.fromDate(new Date(now.getTime() - 2 * 60 * 60 * 1000)),
        slaDeadline: Timestamp.fromDate(twoHoursFromNow),
      })

      // 3. Normal complaint
      const twentyHoursFromNow = new Date(now.getTime() + 20 * 60 * 60 * 1000)
      await addDoc(collection(db, "complaints"), {
        studentId: studentIds.arjun,
        studentName: "Arjun Sharma",
        roomNumber: "101",
        type: "cleanliness",
        description: "Common bathroom on floor 1 needs deep cleaning. Floor is dirty.",
        urgency: "normal",
        status: "in_progress",
        escalated: false,
        createdAt: Timestamp.fromDate(new Date(now.getTime() - 4 * 60 * 60 * 1000)),
        slaDeadline: Timestamp.fromDate(twentyHoursFromNow),
      })

      toast.success("Seed data created successfully!")
    } catch (error) {
      console.error("Seeding error:", error)
      toast.error("Failed to seed data")
    } finally {
      setIsSeeding(false)
    }
  }

  const clearAllData = async () => {
    setIsClearing(true)

    try {
      // Clear all collections
      const collections = ["students", "rooms", "gatepasses", "complaints"]

      for (const collectionName of collections) {
        const snapshot = await getDocs(collection(db, collectionName))
        const deletePromises = snapshot.docs.map((doc) => deleteDoc(doc.ref))
        await Promise.all(deletePromises)
      }

      toast.success("All data cleared successfully!")
    } catch (error) {
      console.error("Clear error:", error)
      toast.error("Failed to clear data")
    } finally {
      setIsClearing(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Seed Data</h1>
        <p className="text-slate-600 mt-1">
          Populate the database with demo data for testing
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-blue-500" />
              Populate Demo Data
            </CardTitle>
            <CardDescription>
              Creates sample students, rooms, gate passes, and complaints
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm text-slate-600">
              <p className="font-medium mb-2">This will create:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>3 students (Arjun, Priya, Rahul)</li>
                <li>4 rooms (101-104) on Floor 1</li>
                <li>1 pending gate pass</li>
                <li>3 complaints (1 escalated, 1 urgent, 1 normal)</li>
              </ul>
            </div>
            <Button
              onClick={seedData}
              disabled={isSeeding}
              className="w-full"
            >
              {isSeeding ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Seeding...
                </>
              ) : (
                <>
                  <Database className="mr-2 h-4 w-4" />
                  Seed Database
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Clear All Data
            </CardTitle>
            <CardDescription>
              Remove all data from the database (use with caution!)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">
                <strong>Warning:</strong> This action cannot be undone. All students,
                rooms, gate passes, and complaints will be permanently deleted.
              </p>
            </div>
            <Button
              variant="destructive"
              onClick={clearAllData}
              disabled={isClearing}
              className="w-full"
            >
              {isClearing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Clearing...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Clear All Data
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Demo Credentials</CardTitle>
          <CardDescription>
            Use these details to test the application
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-2 px-4 font-medium text-slate-900">Name</th>
                  <th className="text-left py-2 px-4 font-medium text-slate-900">Role</th>
                  <th className="text-left py-2 px-4 font-medium text-slate-900">Room</th>
                  <th className="text-left py-2 px-4 font-medium text-slate-900">Parent Phone</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="py-2 px-4">Arjun Sharma</td>
                  <td className="py-2 px-4">Student</td>
                  <td className="py-2 px-4">101</td>
                  <td className="py-2 px-4">9876543210</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2 px-4">Priya Nair</td>
                  <td className="py-2 px-4">Student</td>
                  <td className="py-2 px-4">102</td>
                  <td className="py-2 px-4">9876543211</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2 px-4">Rahul Verma</td>
                  <td className="py-2 px-4">Student</td>
                  <td className="py-2 px-4">101</td>
                  <td className="py-2 px-4">9876543212</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500 mt-4">
            Note: Demo student UIDs are prefixed with &quot;demo-student-&quot;. To fully test,
            create real accounts using the signup form.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
