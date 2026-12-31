"use client"

import Image from "next/image"
import Link from "next/link"
import { useI18n } from "@/lib/i18n"
import { useStore } from "@/lib/store"
import { getDashboardPath } from "@/lib/utils"

export function MarketingPrecisionHero() {
  const { locale } = useI18n()
  const { isLoggedIn, user, hydrated } = useStore()
  const isAr = locale === "ar"
  const signedIn = hydrated && isLoggedIn && user

  return (
    <section className="bg-primary text-white" aria-labelledby="home-heading">
      <div className="mx-auto grid max-w-6xl lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:px-8">
        <div className="self-center px-4 pb-10 pt-8 sm:px-6 lg:px-0 lg:py-20">
          <h1 id="home-heading" className="text-[2rem] font-extrabold !leading-[1.4] sm:text-5xl xl:text-[3.25rem]">
            {isAr ? "البرمجة والذكاء الاصطناعي للصف الثاني الثانوي" : "Programming and AI for second-year secondary"}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85">
            {isAr
              ? "دورة البكالوريا مع المهندس لؤي عصام: شرح الدرس، ثم الواجب، ثم لعبة مباشرة مع زملائك."
              : "The baccalaureate course with Eng. Loay Essam: the lesson, then homework, then a live game with your class."}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/courses"
              className="flex h-[52px] items-center justify-center rounded-xl bg-sun px-7 font-bold text-navy transition-colors hover:bg-sun-hover"
            >
              {isAr ? "شاهد محتوى الدورة" : "See the course"}
            </Link>
            <Link
              href={signedIn ? getDashboardPath(user.role) : "/register"}
              className="flex h-[52px] items-center justify-center rounded-xl border-[1.5px] border-white/70 px-7 font-bold transition-colors hover:bg-white/10"
            >
              {signedIn ? (isAr ? "اذهب إلى لوحتك" : "Go to your dashboard") : isAr ? "إنشاء حساب" : "Create account"}
            </Link>
          </div>
        </div>
        <div className="relative h-80 overflow-hidden sm:h-[420px] lg:mt-10 lg:h-auto lg:min-h-[520px] lg:rounded-t-3xl">
          <Image
            src="/brand/hero/loay-essam.jpg"
            alt={isAr ? "المهندس لؤي عصام" : "Eng. Loay Essam"}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="object-cover object-[50%_18%]"
          />
        </div>
      </div>
    </section>
  )
}
