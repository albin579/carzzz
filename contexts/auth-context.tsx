"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"

interface UserData {
  id: string
  full_name: string
  email: string
}

interface AuthContextType {
  user: UserData | null
  isAuthenticated: boolean
  isLoading: boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session }, error } = await supabase.auth.getSession()

      if (error) {
        console.error("Error getting session:", error)
        setIsLoading(false)
        return
      }

      if (session?.user) {
        const { data: profile } = await supabase
          .from("users")
          .select("id, full_name")
          .eq("id", session.user.id)
          .single()

        setUser({
          id: session.user.id,
          full_name: profile?.full_name || "",
          email: session.user.email || "",
        })
      }
      setIsLoading(false)
    }

    checkSession()

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.user) {
          const fetchProfile = async () => {
            const { data: profile } = await supabase
              .from("users")
              .select("id, full_name")
              .eq("id", session.user.id)
              .single()

            setUser({
              id: session.user.id,
              full_name: profile?.full_name || "",
              email: session.user.email || "",
            })
          }
          fetchProfile()
        } else {
          setUser(null)
        }
      }
    )

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [])

  const logout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuthContext() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuthContext must be used within an AuthProvider")
  }
  return context
}