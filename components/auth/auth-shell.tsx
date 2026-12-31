"use client"

import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { Globe } from "lucide-react"
import { BrandMark } from "@/components/brand/brand-mark"
import { useI18n } from "@/lib/i18n"

/** Shared frame for sign in, sign up and password reset. */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  const { locale, dir, setLocale } = useI18n()
  const isAr = locale === "ar"

  return (
    <div dir={dir} className="min-h-screen bg-white lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="bg-primary text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex h-[72px] items-center px-5 sm:px-10">
          <Link href="/" className="rounded-lg"><BrandMark onDark /></Link>
        </div>
        <div className="hidden flex-1 flex-col justify-end px-10 pt-6 lg:flex">
          <p className="max-w-md text-3xl font-bold leading-[1.5] xl:text-4xl xl:leading-[1.45]">
            {isAr ? "درس، ثم واجب، ثم لعبة مباشرة مع زملائك." : "A lesson, then homework, then a live game with your class."}
          </p>
          <div className="relative mt-10 min-h-0 flex-1 overflow-hidden rounded-t-3xl">
            <Image src="/brand/hero/loay-essam.jpg" alt="" fill priority sizes="45vw" className="object-cover object-[50%_18%]" />
          </div>
        </div>
      </div>

      <main className="flex flex-col px-5 pb-28 sm:px-10 lg:min-h-screen lg:pb-10">
        <div className="flex h-[72px] items-center justify-end">
          <button
            type="button"
            onClick={() => setLocale(isAr ? "en" : "ar")}
            className="flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-soft transition-colors hover:bg-tint hover:text-primary"
          >
            <Globe className="h-4 w-4" />
            {isAr ? "English" : "العربية"}
          </button>
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
          <h1 className="text-3xl font-bold text-ink">{title}</h1>
          {subtitle && <p className="mt-2 leading-relaxed text-soft">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  )
}

/** Email / phone switch used on sign in and sign up. */
export function AuthMethodToggle({ value, onChange }: { value: "email" | "phone"; onChange: (v: "email" | "phone") => void }) {
  const { locale } = useI18n()
  const isAr = locale === "ar"
  const options = [
    { key: "email" as const, label: isAr ? "البريد الإلكتروني" : "Email" },
    { key: "phone" as const, label: isAr ? "رقم الهاتف" : "Phone" },
  ]
  return (
    <div className="grid grid-cols-2 gap-1 rounded-xl bg-tint p-1">
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          aria-pressed={value === o.key}
          onClick={() => onChange(o.key)}
          className={`h-11 rounded-lg text-sm font-semibold transition-colors ${
            value === o.key ? "bg-white text-primary shadow-sm" : "text-soft hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function AuthError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
      {children}
    </p>
  )
}
