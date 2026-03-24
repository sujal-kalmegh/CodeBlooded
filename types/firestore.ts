import type { Timestamp } from "firebase/firestore"

export interface Student {
  name: string
  roomNumber: string
  parentPhone: string
  parentName: string
  email: string
  role: "student"
}

export interface Warden {
  name: string
  email: string
  role: "warden"
}

export type GatePassStatus = "pending" | "approved" | "rejected" | "overdue"

export interface GatePass {
  id?: string
  studentId: string
  studentName: string
  reason: string
  destination: string
  outTime: string
  returnTime: string
  status: GatePassStatus
  wardenNote: string
  createdAt: Timestamp
}

export interface Room {
  id?: string
  roomNumber: string
  floor: number
  capacity: number
  occupants: string[] // array of studentIds
}

export type ComplaintType = "plumbing" | "electrical" | "cleanliness" | "other"
export type ComplaintStatus = "open" | "in_progress" | "resolved" | "escalated"
export type ComplaintUrgency = "urgent" | "normal"

export interface Complaint {
  id?: string
  studentId: string
  studentName: string
  roomNumber: string
  type: ComplaintType
  description: string
  urgency: ComplaintUrgency
  status: ComplaintStatus
  escalated: boolean
  createdAt: Timestamp
  slaDeadline: Timestamp
}
