"use client"

import { useState, useEffect, Suspense } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Eye, EyeOff } from "lucide-react"
import { AuthError, AuthMethodToggle, AuthShell } from "@/components/auth/auth-shell"
import { useI18n } from "@/lib/i18n"
import { useStore } from "@/lib/store"
import type { UserRole } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"

function LoginPageInner() {
  const { t, locale } = useI18n()
  const { login, isLoggedIn, user } = useStore()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [authMethod, setAuthMethod] = useState<"email" | "phone">("email")
  const [identifier, setIdentifier] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  const getDashboardPath = (role?: UserRole) => {
    switch (role) {
      case "admin": return "/admin"
      case "teacher": return "/teacher-dashboard"
      case "parent": return "/parent-dashboard"
      default: return "/dashboard"
    }
  }

  useEffect(() => {
    if (isLoggedIn && user) {
      const redirectTo = searchParams.get("redirect")
      const allowedRedirects = ["/admin", "/teacher-dashboard", "/parent-dashboard", "/dashboard"]
      if (redirectTo && allowedRedirects.some((p) => redirectTo.startsWith(p))) {
        const valid =
          (user.role === "admin" && redirectTo.startsWith("/admin")) ||
          (user.role === "teacher" && redirectTo.startsWith("/teacher-dashboard")) ||
          (user.role === "parent" && redirectTo.startsWith("/parent-dashboard")) ||
          (user.role === "student" && redirectTo.startsWith("/dashboard"))
        if (valid) {
          router.push(redirectTo)
          return
        }
      }
      router.push(getDashboardPath(user.role))
    }
  }, [isLoggedIn, user, router, searchParams])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    const loginId = authMethod === "email" ? email : identifier
    if (!loginId) {
      setError(
        authMethod === "email"
          ? (locale === "ar" ? "البريد الإلكتروني مطلوب" : "Email is required")
          : (locale === "ar" ? "رقم الهاتف مطلوب" : "Phone number is required")
      )
      return
    }
    setSubmitting(true)
    const success = await login(loginId, password)
    setSubmitting(false)
    if (!success) {
      setError(locale === "ar" ? "بيانات الدخول غير صحيحة" : "Invalid credentials")
    }
  }

  return (
    <AuthShell title={t("auth.login.title")} subtitle={t("auth.login.subtitle")}>
      <form className="space-y-5" onSubmit={handleLogin}>
        <AuthMethodToggle value={authMethod} onChange={setAuthMethod} />
        {authMethod === "email" ? (
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-semibold text-ink">{t("auth.login.email")}</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" dir="ltr" className="h-12 rounded-xl border-line bg-white text-base" />
          </div>
        ) : (
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-sm font-semibold text-ink">{locale === "ar" ? "رقم الهاتف" : "Phone number"}</Label>
            <Input id="phone" type="tel" value={identifier} onChange={(e) => setIdentifier(e.target.value)} autoComplete="tel" placeholder="01xxxxxxxxx" dir="ltr" className="h-12 rounded-xl border-line bg-white text-base" />
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="password" className="text-sm font-semibold text-ink">{t("auth.login.password")}</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className="h-12 rounded-xl border-line bg-white text-base pe-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? (locale === "ar" ? "إخفاء كلمة المرور" : "Hide password") : locale === "ar" ? "إظهار كلمة المرور" : "Show password"}
              className="absolute end-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-soft hover:text-ink"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Checkbox id="remember" checked={remember} onCheckedChange={(checked) => setRemember(checked === true)} />
            <Label htmlFor="remember" className="cursor-pointer text-sm font-normal text-soft">{t("auth.login.remember")}</Label>
          </div>
          <Link href="/forgot-password" className="text-sm font-semibold text-primary hover:underline">{t("auth.login.forgot")}</Link>
        </div>
        {error && <AuthError>{error}</AuthError>}
        <Button type="submit" disabled={submitting} className="h-[52px] w-full rounded-xl text-base font-bold">
          {submitting ? (locale === "ar" ? "جارٍ الدخول..." : "Signing in...") : t("auth.login.button")}
        </Button>
      </form>
      <p className="mt-7 text-center text-soft">
        {t("auth.login.noAccount")}{" "}
        <Link href="/register" className="font-bold text-primary hover:underline">{t("auth.login.register")}</Link>
      </p>
    </AuthShell>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-pulse text-gray-400">...</div></div>}>
      <LoginPageInner />
    </Suspense>
  )
}
