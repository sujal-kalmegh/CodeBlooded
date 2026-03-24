"use client"

import { useEffect, useState } from "react"
import { db } from "@/lib/firebase"
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  getDoc,
} from "firebase/firestore"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import { Loader2, Building2, Users, Plus, Minus, Search } from "lucide-react"
import type { Room, Student } from "@/types/firestore"

interface RoomWithOccupants extends Room {
  occupantDetails: (Student & { uid: string })[]
}

export default function WardenRoomsPage() {
  const [rooms, setRooms] = useState<RoomWithOccupants[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRoom, setSelectedRoom] = useState<RoomWithOccupants | null>(null)
  const [isManageOpen, setIsManageOpen] = useState(false)
  const [studentId, setStudentId] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "rooms"), async (snapshot) => {
      const roomsData = await Promise.all(
        snapshot.docs.map(async (roomDoc) => {
          const data = roomDoc.data() as Room
          // Ensure occupants is always an array
          const occupants = data.occupants || []
          const occupantDetails = await Promise.all(
            occupants.map(async (uid) => {
              const studentDoc = await getDoc(doc(db, "students", uid))
              if (studentDoc.exists()) {
                return { uid, ...studentDoc.data() } as Student & { uid: string }
              }
              return null
            })
          )

          return {
            id: roomDoc.id,
            ...data,
            occupants, // Ensure occupants is always defined
            occupantDetails: occupantDetails.filter(Boolean) as (Student & { uid: string })[],
          }
        })
      )

      // Sort client-side by room number
      roomsData.sort((a, b) => a.roomNumber.localeCompare(b.roomNumber))
      setRooms(roomsData)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  // Keep selectedRoom in sync with rooms data
  useEffect(() => {
    if (selectedRoom && isManageOpen) {
      const updatedRoom = rooms.find((r) => r.id === selectedRoom.id)
      if (updatedRoom) {
        setSelectedRoom(updatedRoom)
      }
    }
  }, [rooms, selectedRoom?.id, isManageOpen])

  const handleAddStudent = async () => {
    if (!selectedRoom?.id || !studentId.trim()) {
      toast.error("Please enter a student ID")
      return
    }

    setIsProcessing(true)

    try {
      // Check if student exists
      const studentDoc = await getDoc(doc(db, "students", studentId))
      if (!studentDoc.exists()) {
        toast.error("Student not found")
        setIsProcessing(false)
        return
      }

      // Check if room is full
      const occupants = selectedRoom.occupants || []
      if (occupants.length >= selectedRoom.capacity) {
        toast.error("Room is at full capacity")
        setIsProcessing(false)
        return
      }

      // Check if student already in room
      if (occupants.includes(studentId)) {
        toast.error("Student already in this room")
        setIsProcessing(false)
        return
      }

      // Update room occupants
      await updateDoc(doc(db, "rooms", selectedRoom.id), {
        occupants: arrayUnion(studentId),
      })

      // Update student's room number
      await updateDoc(doc(db, "students", studentId), {
        roomNumber: selectedRoom.roomNumber,
      })

      toast.success("Student added to room")
      setStudentId("")
    } catch (error) {
      toast.error("Failed to add student")
      console.error(error)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleRemoveStudent = async (uid: string) => {
    if (!selectedRoom?.id) return

    setIsProcessing(true)

    try {
      await updateDoc(doc(db, "rooms", selectedRoom.id), {
        occupants: arrayRemove(uid),
      })

      await updateDoc(doc(db, "students", uid), {
        roomNumber: "",
      })

      toast.success("Student removed from room")
    } catch (error) {
      toast.error("Failed to remove student")
      console.error(error)
    } finally {
      setIsProcessing(false)
    }
  }

  const totalRooms = rooms.length
  const totalOccupied = rooms.reduce((acc, room) => acc + (room.occupants?.length || 0), 0)
  const totalCapacity = rooms.reduce((acc, room) => acc + (room.capacity || 0), 0)
  const totalVacant = totalCapacity - totalOccupied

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
        <h1 className="text-2xl font-bold text-slate-900">Room Management</h1>
        <p className="text-slate-600 mt-1">Manage hostel rooms and occupants</p>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Rooms</p>
                <p className="text-2xl font-bold text-slate-900">{totalRooms}</p>
              </div>
              <Building2 className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Occupied</p>
                <p className="text-2xl font-bold text-slate-900">{totalOccupied}</p>
              </div>
              <Users className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Vacant Slots</p>
                <p className="text-2xl font-bold text-slate-900">{totalVacant}</p>
              </div>
              <Badge className={totalVacant > 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                {totalVacant > 0 ? "Available" : "Full"}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rooms Grid */}
      <Card>
        <CardHeader>
          <CardTitle>All Rooms</CardTitle>
          <CardDescription>Click &quot;Manage&quot; to add or remove students</CardDescription>
        </CardHeader>
        <CardContent>
          {rooms.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Building2 className="h-10 w-10 mx-auto mb-3 text-slate-400" />
              <p>No rooms found</p>
              <p className="text-sm mt-1">Add rooms using the seed page</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {rooms.map((room) => {
                const occupants = room.occupants || []
                const hasVacancy = occupants.length < (room.capacity || 0)

                return (
                  <div
                    key={room.id}
                    className={`p-4 rounded-lg border-2 ${
                      hasVacancy
                        ? "border-green-300 bg-green-50"
                        : "border-red-300 bg-red-50"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-lg text-slate-900">
                          Room {room.roomNumber}
                        </h3>
                        <p className="text-sm text-slate-600">Floor {room.floor}</p>
                      </div>
                      <Badge
                        className={
                          hasVacancy
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }
                      >
                        {occupants.length}/{room.capacity || 0}
                      </Badge>
                    </div>

                    <div className="space-y-1 mb-4">
                      {room.occupantDetails.length === 0 ? (
                        <p className="text-sm text-slate-500 italic">No occupants</p>
                      ) : (
                        room.occupantDetails.map((occupant) => (
                          <p key={occupant.uid} className="text-sm text-slate-700">
                            {occupant.name}
                          </p>
                        ))
                      )}
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        setSelectedRoom(room)
                        setIsManageOpen(true)
                      }}
                    >
                      Manage
                    </Button>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Manage Room Dialog */}
      <Dialog open={isManageOpen} onOpenChange={setIsManageOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              Manage Room {selectedRoom?.roomNumber}
            </DialogTitle>
            <DialogDescription>
              Add or remove students from this room
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Add Student */}
            <div className="space-y-2">
              <Label>Add Student by ID</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter student UID..."
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                />
                <Button
                  onClick={handleAddStudent}
                  disabled={isProcessing || !studentId.trim()}
                >
                  {isProcessing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            {/* Current Occupants */}
            <div className="space-y-2">
              <Label>Current Occupants ({selectedRoom?.occupantDetails.length || 0}/{selectedRoom?.capacity || 0})</Label>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {selectedRoom?.occupantDetails.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4 text-center">
                    No occupants in this room
                  </p>
                ) : (
                  selectedRoom?.occupantDetails.map((occupant) => (
                    <div
                      key={occupant.uid}
                      className="flex items-center justify-between p-2 bg-slate-50 rounded"
                    >
                      <div>
                        <p className="font-medium text-slate-900">{occupant.name}</p>
                        <p className="text-xs text-slate-500">{occupant.email}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleRemoveStudent(occupant.uid)}
                        disabled={isProcessing}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsManageOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
