export function TectiveLogo({
  className,
  size = 40,
}: {
  className?: string
  size?: number
}) {
  return (
    <img
      src="/tective-logo.png"
      alt="Tective"
      width={size}
      height={size}
      className={`shrink-0 ${className ?? ""}`}
    />
  )
}
