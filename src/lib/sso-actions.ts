"use server"

import { AuthError } from "next-auth"
import { redirect } from "next/navigation"
import { signIn, signOut } from "@/auth"

export async function signInWithGoogle() {
  try {
    await signIn("google", { redirectTo: "/" })
  } catch (error) {
    if (error instanceof AuthError) {
      redirect(
        error.type === "AccessDenied" ? "/login?error=AccessDenied" : "/login?error=Configuration"
      )
    }
    throw error
  }
}

export async function signInWithSample() {
  try {
    await signIn("sample", { redirectTo: "/" })
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/login?error=Configuration")
    }
    throw error
  }
}

export async function signOutOperator() {
  await signOut({ redirectTo: "/login" })
}
