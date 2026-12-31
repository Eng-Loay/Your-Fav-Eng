"use client"

import Image from "next/image"
import { usePlatformBranding } from "@/hooks/use-platform-branding"
import { useI18n } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/** The platform name, shown in Arabic when it is still the default one. */
export function useBrandName(): string {
  const { locale } = useI18n()
  const { branding } = usePlatformBranding()
  if (locale === "ar" && branding.platformName === "Eng. Loay Essam") return "المهندس لؤي عصام"
  return branding.platformName
}

/** Logo and platform name. `onDark` puts it on the blue or navy fields. */
export function BrandMark({ onDark = false, className }: { onDark?: boolean; className?: string }) {
  const { branding } = usePlatformBranding()
  const name = useBrandName()
  // The bundled logo file has wide empty margins; an uploaded one may not.
  const bundled = branding.logo === "/le-logo.png"

  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <span className={cn("relative h-10 w-10 shrink-0 overflow-hidden rounded-lg", !bundled && onDark && "bg-white")}>
        <Image
          src={branding.logo}
          alt=""
          fill
          sizes="40px"
          className={cn("object-contain", bundled && "scale-[1.8]", bundled && onDark && "brightness-0 invert")}
        />
      </span>
      <span className={cn("truncate text-base font-bold", onDark ? "text-white" : "text-ink")}>{name}</span>
    </span>
  )
}
