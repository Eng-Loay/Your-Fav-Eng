"use client"

import type { ReactNode } from "react"

interface AnimatedPageHeroProps {
  badge?: string
  title: string
  subtitle?: string
  children?: ReactNode
  compact?: boolean
  /** Kept for existing callers; the header is always the brand blue. */
  dark?: boolean
}

/** Page header band. A badge that only repeats the title is left out. */
export function AnimatedPageHero({ badge, title, subtitle, children, compact = false }: AnimatedPageHeroProps) {
  return (
    <section className={`bg-primary text-white ${compact ? "py-10 sm:py-12" : "py-12 sm:py-16"}`}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {badge && badge !== title && (
          <p className="mb-4 inline-block rounded-lg bg-sun px-3 py-1 text-sm font-bold text-navy">{badge}</p>
        )}
        <h1 className="max-w-3xl text-3xl font-bold sm:text-4xl lg:text-5xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">{subtitle}</p>}
        {children}
      </div>
    </section>
  )
}
