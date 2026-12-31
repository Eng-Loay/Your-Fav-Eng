"use client"

import Link from "next/link"
import { useI18n } from "@/lib/i18n"
import { useStore } from "@/lib/store"

/** Closing band for visitors. Signed-in people already have an account, so it is hidden for them. */
export function CTASection() {
  const { locale } = useI18n()
  const { hydrated, isLoggedIn } = useStore()
  const isAr = locale === "ar"
  if (hydrated && isLoggedIn) return null

  return (
    <section className="bg-sun text-navy">
      <div className="mx-auto flex max-w-6xl flex-col gap-7 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-16">
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">{isAr ? "جاهز تبدأ أول درس؟" : "Ready for your first lesson?"}</h2>
          <p className="mt-2 max-w-xl leading-relaxed">
            {isAr
              ? "أنشئ حسابك، ثم تواصل مع المهندس لؤي لتفعيل الدورة."
              : "Create your account, then contact Eng. Loay to activate the course."}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/register" className="flex h-[52px] items-center justify-center rounded-xl bg-navy px-7 font-bold text-white transition-colors hover:bg-ink">
            {isAr ? "إنشاء حساب" : "Create account"}
          </Link>
          <Link href="/contact" className="flex h-[52px] items-center justify-center rounded-xl border-[1.5px] border-navy px-7 font-bold transition-colors hover:bg-navy/5">
            {isAr ? "تواصل معنا" : "Contact us"}
          </Link>
        </div>
      </div>
    </section>
  )
}
