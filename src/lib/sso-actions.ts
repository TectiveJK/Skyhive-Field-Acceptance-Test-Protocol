"use server"

import { signIn, signOut } from "@/auth"

export async function signInWithGoogle() {
  await signIn("google", { redirectTo: "/" })
}

export async function signInWithMicrosoft() {
  await signIn("microsoft-entra-id", { redirectTo: "/" })
}

export async function signInWithSample() {
  await signIn("sample", { redirectTo: "/" })
}

export async function signOutOperator() {
  await signOut({ redirectTo: "/login" })
}
