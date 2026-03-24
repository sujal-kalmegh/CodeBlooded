"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth"
import { doc, getDoc, setDoc } from "firebase/firestore"
import { auth, db } from "@/lib/firebase"
import { useRouter } from "next/navigation"

type UserRole = "student" | "warden" | null

interface UserData {
  uid: string
  email: string | null
  role: UserRole
  name?: string
  roomNumber?: string
  parentPhone?: string
  parentName?: string
}

interface AuthContextType {
  user: User | null
  userData: UserData | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (
    email: string,
    password: string,
    role: "student" | "warden",
    additionalData?: {
      name?: string
      roomNumber?: string
      parentPhone?: string
      parentName?: string
    }
  ) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [userData, setUserData] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser)

      if (firebaseUser) {
        // Check if user is a student
        const studentDoc = await getDoc(doc(db, "students", firebaseUser.uid))
        if (studentDoc.exists()) {
          const data = studentDoc.data()
          setUserData({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            role: "student",
            name: data.name,
            roomNumber: data.roomNumber,
            parentPhone: data.parentPhone,
            parentName: data.parentName,
          })
        } else {
          // Check if user is a warden
          const wardenDoc = await getDoc(doc(db, "wardens", firebaseUser.uid))
          if (wardenDoc.exists()) {
            const data = wardenDoc.data()
            setUserData({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              role: "warden",
              name: data.name,
            })
          } else {
            setUserData(null)
          }
        }
      } else {
        setUserData(null)
      }

      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const signIn = async (email: string, password: string) => {
    const result = await signInWithEmailAndPassword(auth, email, password)

    // Check role and redirect
    const studentDoc = await getDoc(doc(db, "students", result.user.uid))
    if (studentDoc.exists()) {
      router.push("/student/dashboard")
      return
    }

    const wardenDoc = await getDoc(doc(db, "wardens", result.user.uid))
    if (wardenDoc.exists()) {
      router.push("/warden/dashboard")
      return
    }

    // If no role found, sign out
    await firebaseSignOut(auth)
    throw new Error("User role not found")
  }

  const signUp = async (
    email: string,
    password: string,
    role: "student" | "warden",
    additionalData?: {
      name?: string
      roomNumber?: string
      parentPhone?: string
      parentName?: string
    }
  ) => {
    const result = await createUserWithEmailAndPassword(auth, email, password)

    if (role === "student") {
      await setDoc(doc(db, "students", result.user.uid), {
        email,
        role: "student",
        name: additionalData?.name || "",
        roomNumber: additionalData?.roomNumber || "",
        parentPhone: additionalData?.parentPhone || "",
        parentName: additionalData?.parentName || "",
      })
      router.push("/student/dashboard")
    } else {
      await setDoc(doc(db, "wardens", result.user.uid), {
        email,
        role: "warden",
        name: additionalData?.name || "",
      })
      router.push("/warden/dashboard")
    }
  }

  const signOut = async () => {
    await firebaseSignOut(auth)
    router.push("/")
  }

  return (
    <AuthContext.Provider value={{ user, userData, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
