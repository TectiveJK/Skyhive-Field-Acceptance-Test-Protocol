import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { FieldApp } from "@/components/field-app"
import { isTectiveEmail } from "@/lib/sso"

export const dynamic = "force-dynamic"

export default async function Page() {
  const session = await auth()
  const email = session?.user?.email
  if (!email || !isTectiveEmail(email)) redirect("/login")

  return (
    <FieldApp
      operator={{
        name: session.user?.name?.trim() || email,
        email,
        sample: Boolean(session.user?.sample),
      }}
    />
  )
}
