"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { db } from "@/lib/firebase"
<<<<<<< HEAD
import { collection, query, where, onSnapshot, doc, getDoc } from "firebase/firestore"
=======
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore"
>>>>>>> fc84a3a1c2e0b6a753f8209b6b9c9e8516de6970
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Building2, Users, Layers, Loader2 } from "lucide-react"
import type { Room, Student } from "@/types/firestore"

export default function MyRoomPage() {
  const { userData } = useAuth()
  const [room, setRoom] = useState<Room | null>(null)
  const [roommates, setRoommates] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userData?.uid) return

<<<<<<< HEAD
    // Real-time listener for room where current user is an occupant
    const roomsQuery = query(
      collection(db, "rooms"),
      where("occupants", "array-contains", userData.uid)
    )
    
    const unsubscribe = onSnapshot(roomsQuery, async (snapshot) => {
      if (!snapshot.empty) {
        const roomDoc = snapshot.docs[0]
        const roomData = { id: roomDoc.id, ...roomDoc.data() } as Room
        setRoom(roomData)

        // Fetch roommate details
        const roommatePromises = roomData.occupants
          .filter((id) => id !== userData.uid)
          .map(async (studentId) => {
            const studentDoc = await getDoc(doc(db, "students", studentId))
            if (studentDoc.exists()) {
              return { ...studentDoc.data(), uid: studentId } as Student & { uid: string }
            }
            return null
          })

        const roommatesData = await Promise.all(roommatePromises)
        setRoommates(roommatesData.filter(Boolean) as Student[])
      } else {
        setRoom(null)
        setRoommates([])
      }
      setLoading(false)
    }, (error) => {
      console.error("Error fetching room data:", error)
      setLoading(false)
    })

    return () => unsubscribe()
=======
    const fetchRoomData = async () => {
      try {
        // Find room where current user is an occupant
        const roomsQuery = query(
          collection(db, "rooms"),
          where("occupants", "array-contains", userData.uid)
        )
        const roomSnapshot = await getDocs(roomsQuery)

        if (!roomSnapshot.empty) {
          const roomDoc = roomSnapshot.docs[0]
          const roomData = { id: roomDoc.id, ...roomDoc.data() } as Room
          setRoom(roomData)

          // Fetch roommate details
          const roommatePromises = roomData.occupants
            .filter((id) => id !== userData.uid)
            .map(async (studentId) => {
              const studentDoc = await getDoc(doc(db, "students", studentId))
              if (studentDoc.exists()) {
                return { ...studentDoc.data(), uid: studentId } as Student & { uid: string }
              }
              return null
            })

          const roommatesData = await Promise.all(roommatePromises)
          setRoommates(roommatesData.filter(Boolean) as Student[])
        }
      } catch (error) {
        console.error("Error fetching room data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchRoomData()
>>>>>>> fc84a3a1c2e0b6a753f8209b6b9c9e8516de6970
  }, [userData?.uid])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (!room) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Room</h1>
          <p className="text-slate-600 mt-1">View your room details and roommates</p>
        </div>

        <Card>
          <CardContent className="py-12">
            <div className="text-center text-slate-500">
              <Building2 className="h-12 w-12 mx-auto mb-4 text-slate-400" />
              <p className="text-lg font-medium">No Room Assigned</p>
              <p className="text-sm mt-1">
                You have not been assigned to a room yet. Please contact the warden.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const availableSlots = room.capacity - room.occupants.length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Room</h1>
        <p className="text-slate-600 mt-1">View your room details and roommates</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Room Number
            </CardTitle>
            <Building2 className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">{room.roomNumber}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Floor</CardTitle>
            <Layers className="h-5 w-5 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">{room.floor}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Occupancy
            </CardTitle>
            <Users className="h-5 w-5 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">
              {room.occupants.length}/{room.capacity}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {availableSlots > 0 ? `${availableSlots} slots available` : "Room full"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Roommates</CardTitle>
          <CardDescription>Students sharing this room with you</CardDescription>
        </CardHeader>
        <CardContent>
          {roommates.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <Users className="h-10 w-10 mx-auto mb-3 text-slate-400" />
              <p>You currently have no roommates.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {roommates.map((roommate, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <span className="text-blue-700 font-medium">
                        {roommate.name?.charAt(0) || "?"}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{roommate.name}</p>
                      <p className="text-sm text-slate-500">{roommate.email}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    Roommate
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
