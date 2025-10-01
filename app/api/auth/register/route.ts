import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function POST(request: Request) {
  try {
    const { fullName, email, password } = await request.json()

    if (!fullName || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    })

    if (authError) {
      console.error("Supabase auth error:", authError)
      return NextResponse.json({ error: authError.message }, { status: 400 })
    }

    if (!authData.user) {
      console.error("No user data returned from Supabase")
      return NextResponse.json({ error: "User registration failed" }, { status: 500 })
    }

    // Insert into public.users table
    const { error: profileError } = await supabase.from("users").insert({
      id: authData.user.id,
      full_name: fullName,
    })

    if (profileError) {
      console.error("Supabase profile error:", profileError)
      // If profile creation fails, we should ideally delete the auth user
      // to avoid orphaned auth entries. For simplicity, we'll log the error.
      return NextResponse.json({ error: "Failed to create user profile" }, { status: 500 })
    }

    return NextResponse.json({ message: "User registered successfully" }, { status: 201 })
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}