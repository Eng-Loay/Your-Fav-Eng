"use client"

import { useState } from "react"
import Link from "next/link"
import { api } from "@/hooks/use-api"
import { AuthError, AuthShell } from "@/components/auth/auth-shell"
import { useI18n } from "@/lib/i18n"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function ForgotPasswordPage() {
  const { t, locale } = useI18n()
  const [email, setEmail] = useState("")
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setSending(true)
    setError(null)
    try {
      const res = await api.forgotPassword(email.trim())
      if (res.success) {
        setSent(true)
      } else {
        setError(res.message || (locale === "ar" ? "حدث خطأ" : "Something went wrong"))
      }
    } catch {
      setError(locale === "ar" ? "خطأ في الشبكة" : "Network error")
    } finally {
      setSending(false)
    }
  }

  const back = (
    <Link href="/login" className="mt-7 block text-center font-bold text-primary hover:underline">
      {t("auth.forgot.backToLogin")}
    </Link>
  )

  if (sent) {
    return (
      <AuthShell title={t("auth.forgot.sent")} subtitle={email}>
        <Button variant="outline" className="h-[52px] w-full rounded-xl text-base font-bold" onClick={() => setSent(false)}>
          {t("auth.forgot.button")}
        </Button>
        {back}
      </AuthShell>
    )
  }

  return (
    <AuthShell title={t("auth.forgot.title")} subtitle={t("auth.forgot.subtitle")}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm font-semibold text-ink">{t("auth.forgot.email")}</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" autoComplete="email" required className="h-12 rounded-xl border-line bg-white text-base" />
        </div>
        {error && <AuthError>{error}</AuthError>}
        <Button type="submit" disabled={sending} className="h-[52px] w-full rounded-xl text-base font-bold">
          {sending ? (locale === "ar" ? "جارٍ الإرسال..." : "Sending...") : t("auth.forgot.button")}
        </Button>
      </form>
      {back}
    </AuthShell>
  )
}
