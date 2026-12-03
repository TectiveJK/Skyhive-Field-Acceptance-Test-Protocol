import { Button } from "@/components/ui/button"
import { ALLOWED_EMAIL_DOMAIN } from "@/lib/sso"
import {
  signInWithGoogle,
  signInWithMicrosoft,
  signInWithSample,
} from "@/lib/sso-actions"

export function LoginScreen({
  error,
  google,
  microsoft,
  sample,
}: {
  error?: string
  google: boolean
  microsoft: boolean
  sample: boolean
}) {
  const denied = error === "AccessDenied"
  const misconfigured = error === "Configuration" || (!google && !microsoft && !sample)

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <header className="bg-navy px-5 pb-12 pt-[max(1.5rem,env(safe-area-inset-top))] text-white">
        <div className="mx-auto max-w-md">
          <p className="text-xs font-semibold tracking-[0.22em] text-white/60 uppercase">
            Tective · Quality
          </p>
          <h1 className="mt-3 font-heading text-3xl leading-tight font-semibold tracking-tight">
            Sign in to SkyHive field acceptance
          </h1>
          <p className="mt-3 text-base text-white/75">
            Only Tective accounts ending in @{ALLOWED_EMAIL_DOMAIN} can open this checklist.
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md flex-1 px-5 py-8">
        {denied ? (
          <div className="mb-6 rounded-2xl border border-fail/30 bg-fail-soft px-4 py-3 text-sm text-fail">
            That sign-in is not a @{ALLOWED_EMAIL_DOMAIN} address. Use your Tective Google or
            Microsoft account.
          </div>
        ) : null}

        {misconfigured && !sample ? (
          <div className="mb-6 rounded-2xl border border-blocked/30 bg-blocked-soft px-4 py-3 text-sm text-blocked">
            SSO is not configured on this host yet. Add Google or Microsoft credentials in Cursor
            app secrets, then republish.
          </div>
        ) : null}

        {sample ? (
          <div className="mb-6 rounded-2xl border border-navy/15 bg-white px-4 py-3 text-sm text-navy/80">
            This local copy has no SSO secrets, so it uses a sample @{ALLOWED_EMAIL_DOMAIN}{" "}
            operator. The published app requires a real Tective Google or Microsoft sign-in.
          </div>
        ) : null}

        <div className="space-y-3">
          {google ? (
            <form action={signInWithGoogle}>
              <Button
                type="submit"
                className="h-14 w-full rounded-2xl bg-white text-base text-navy ring-1 ring-navy/15 hover:bg-white/90"
              >
                <GoogleMark />
                Continue with Google
              </Button>
            </form>
          ) : null}

          {microsoft ? (
            <form action={signInWithMicrosoft}>
              <Button
                type="submit"
                className="h-14 w-full rounded-2xl bg-white text-base text-navy ring-1 ring-navy/15 hover:bg-white/90"
              >
                <MicrosoftMark />
                Continue with Microsoft
              </Button>
            </form>
          ) : null}

          {sample ? (
            <form action={signInWithSample}>
              <Button
                type="submit"
                className="h-14 w-full rounded-2xl bg-navy text-base text-white hover:bg-navy/90"
              >
                Continue as sample operator
              </Button>
            </form>
          ) : null}
        </div>

        <p className="mt-8 text-sm leading-relaxed text-muted-foreground">
          Personal Gmail, Outlook, or any address outside @{ALLOWED_EMAIL_DOMAIN} is refused.
          Field records stay in this iPad’s browser after you sign in.
        </p>
      </main>
    </div>
  )
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.82-.07-1.64-.23-2.43H12v4.6h6.46a5.52 5.52 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.55-5.17 3.55-8.8Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.93l-3.88-3c-1.08.73-2.47 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.27v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.27A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.27V6.64H1.27A12 12 0 0 0 0 12c0 1.94.46 3.78 1.27 5.36l4-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.14 15.24 0 12 0 7.31 0 3.26 2.69 1.27 6.64l4 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  )
}

function MicrosoftMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path fill="#F25022" d="M2 2h9.5v9.5H2z" />
      <path fill="#7FBA00" d="M12.5 2H22v9.5h-9.5z" />
      <path fill="#00A4EF" d="M2 12.5h9.5V22H2z" />
      <path fill="#FFB900" d="M12.5 12.5H22V22h-9.5z" />
    </svg>
  )
}
