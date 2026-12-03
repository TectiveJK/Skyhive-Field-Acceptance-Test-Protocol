import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { LoginScreen } from "@/components/login-screen"
import {
  googleSsoConfigured,
  microsoftSsoConfigured,
  sampleSsoEnabled,
} from "@/lib/sso"

export const dynamic = "force-dynamic"

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const session = await auth()
  if (session?.user?.email) redirect("/")

  const { error } = await searchParams

  return (
    <LoginScreen
      error={error}
      google={googleSsoConfigured()}
      microsoft={microsoftSsoConfigured()}
      sample={sampleSsoEnabled()}
    />
  )
}
