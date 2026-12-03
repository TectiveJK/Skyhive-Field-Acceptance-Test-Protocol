"use client"

import { Button } from "@/components/ui/button"
import { signOutOperator } from "@/lib/sso-actions"

export function SignOutButton({ className }: { className?: string }) {
  return (
    <form action={signOutOperator}>
      <Button type="submit" variant="ghost" className={className}>
        Sign out
      </Button>
    </form>
  )
}
