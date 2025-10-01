"use client"

import { useState, useEffect } from 'react'

// Import Supabase client with error handling
let supabase: any = null
try {
  const { supabase: supabaseClient } = require('@/lib/supabase')
  supabase = supabaseClient
} catch (error) {
  console.warn('Supabase not configured yet:', error)
}

interface UserData {
  id: string
  full_name: string
  email: string
  isAuthenticated: boolean
  timestamp: string
}

export function useAuth() {
  const [user, setUser] = useState<UserData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for user data in localStorage first
    const userData = localStorage.getItem('userData')
    
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData)
        console.log('Found user data:', parsedUser) // Debug log
        setUser(parsedUser)
        
        // For now, just use localStorage without Supabase verification
        setIsLoading(false)
      } catch (error) {
        console.error('Error parsing user data:', error)
        localStorage.removeItem('userData')
        setIsLoading(false)
      }
    } else {
      // No localStorage data
      console.log('No user data found in localStorage') // Debug log
      setIsLoading(false)
    }
  }, [])

  const verifySupabaseAuth = async () => {
    if (!supabase) {
      // Supabase not configured, just use localStorage
      setIsLoading(false)
      return
    }

    try {
      const { data: { user: supabaseUser }, error } = await supabase.auth.getUser()
      
      if (error || !supabaseUser) {
        // User is not authenticated in Supabase, clear localStorage
        localStorage.removeItem('userData')
        setUser(null)
      }
      // If user is authenticated, keep the localStorage data
    } catch (error) {
      console.error('Error verifying Supabase auth:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const checkSupabaseSession = async () => {
    if (!supabase) {
      // Supabase not configured, just check localStorage
      setIsLoading(false)
      return
    }

    try {
      const { data: { user: supabaseUser }, error } = await supabase.auth.getUser()
      
      if (supabaseUser && !error) {
        // User is authenticated in Supabase, get profile
        const { data: profile, error: profileError } = await supabase
          .from('users')
          .select('*')
          .eq('id', supabaseUser.id)
          .single()

        if (profile && !profileError) {
          const userData: UserData = {
            id: supabaseUser.id,
            full_name: profile.full_name,
            email: supabaseUser.email || '',
            isAuthenticated: true,
            timestamp: new Date().toISOString(),
          }
          
          // Store in localStorage for consistency
          localStorage.setItem('userData', JSON.stringify(userData))
          setUser(userData)
        }
      }
    } catch (error) {
      console.error('Error checking Supabase session:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    try {
      // Sign out from Supabase if available
      if (supabase) {
        await supabase.auth.signOut()
      }
    } catch (error) {
      console.error('Error signing out from Supabase:', error)
    } finally {
      // Clear localStorage and redirect regardless of Supabase signout result
      localStorage.removeItem('userData')
      setUser(null)
      // Redirect to registration root
      window.location.href = 'http://localhost:3000'
    }
  }

  return {
    user,
    isAuthenticated: !!user?.isAuthenticated,
    isLoading,
    logout
  }
}
