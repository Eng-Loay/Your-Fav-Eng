"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronLeft, ChevronRight, GraduationCap } from "lucide-react"
import { AuthShell } from "@/components/auth/auth-shell"
import { useI18n } from "@/lib/i18n"
import { useStore } from "@/lib/store"
import { getDashboardPath } from "@/lib/utils"

/** Only student registration is open to the public. */
export default function RegisterPage() {
  const { t, locale, dir } = useI18n()
  const { isLoggedIn, user, hydrated } = useStore()
  const router = useRouter()
  const isAr = locale === "ar"
  const Forward = dir === "rtl" ? ChevronLeft : ChevronRight

  useEffect(() => {
    if (hydrated && isLoggedIn && user) router.push(getDashboardPath(user.role))
  }, [hydrated, isLoggedIn, user, router])

  return (
    <AuthShell
      title={isAr ? "اختر نوع الحساب" : "Choose your account type"}
      subtitle={isAr ? "حدد دورك في المنصة للبدء" : "Pick your role to get started"}
    >
      <Link
        href="/register/student"
        className="group flex items-center gap-4 rounded-2xl border-[1.5px] border-primary bg-tint p-5 transition-colors hover:bg-blue-100"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
          <GraduationCap className="h-6 w-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-bold text-ink">{isAr ? "طالب" : "Student"}</span>
          <span className="mt-0.5 block text-sm text-soft">
            {isAr ? "سجّل في الدورة وتابع دروسك وواجباتك" : "Join the course and follow your lessons and homework"}
          </span>
        </span>
        <Forward className="h-5 w-5 shrink-0 text-primary" />
      </Link>
      <p className="mt-7 text-center text-soft">
        {t("auth.register.hasAccount")}{" "}
        <Link href="/login" className="font-bold text-primary hover:underline">{t("auth.register.login")}</Link>
      </p>
    </AuthShell>
  )
}
