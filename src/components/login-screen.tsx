import { ALLOWED_EMAIL_DOMAIN } from "@/lib/sso"
import { GoogleSignInButton, SampleSignInButton } from "@/components/google-sign-in-button"
import { TectiveLogo } from "@/components/tective-logo"

export function LoginScreen({
  error,
  google,
  sample,
}: {
  error?: string
  google: boolean
  sample: boolean
}) {
  const denied = error === "AccessDenied"
  const misconfigured = error === "Configuration" || (!google && !sample)

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <header className="bg-navy px-5 pb-12 pt-[max(1.5rem,env(safe-area-inset-top))] text-white">
        <div className="mx-auto max-w-md">
          <div className="flex items-center gap-3">
            <TectiveLogo size={52} />
            <p className="text-xs font-semibold tracking-[0.22em] text-white/60 uppercase">
              Tective · Quality
            </p>
          </div>
          <h1 className="mt-3 font-heading text-3xl leading-tight font-semibold tracking-tight">
            Sign in to SkyHive field acceptance
          </h1>
          <p className="mt-3 text-base text-white/75">
            Only Tective Google accounts ending in @{ALLOWED_EMAIL_DOMAIN} can open this
            checklist.
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md flex-1 px-5 py-8">
        {denied ? (
          <div className="mb-6 rounded-2xl border border-fail/30 bg-fail-soft px-4 py-3 text-sm text-fail">
            That sign-in is not a @{ALLOWED_EMAIL_DOMAIN} address. Use your Tective Google
            account.
          </div>
        ) : null}

        {misconfigured && !sample ? (
          <div className="mb-6 rounded-2xl border border-blocked/30 bg-blocked-soft px-4 py-3 text-sm text-blocked">
            Google SSO is not configured on this host yet. Add Google credentials in Cursor app
            secrets, then republish.
          </div>
        ) : null}

        {sample ? (
          <div className="mb-6 rounded-2xl border border-navy/15 bg-white px-4 py-3 text-sm text-navy/80">
            This local copy has no Google SSO secrets, so it uses a sample @
            {ALLOWED_EMAIL_DOMAIN} operator. The published app requires a real Tective Google
            sign-in.
          </div>
        ) : null}

        <div className="space-y-3">
          {google ? <GoogleSignInButton /> : null}
          {sample ? <SampleSignInButton /> : null}
        </div>

        <p className="mt-8 text-sm leading-relaxed text-muted-foreground">
          Personal Gmail or any address outside @{ALLOWED_EMAIL_DOMAIN} is refused. Field
          records stay in this iPad’s browser after you sign in.
        </p>
      </main>
    </div>
  )
}
