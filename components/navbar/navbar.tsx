"use client"

import { useState, useEffect, type FormEvent } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePlatformBranding } from "@/hooks/use-platform-branding"
import { useRouter, usePathname } from "next/navigation"
import { m, AnimatePresence } from "framer-motion"
import {
  ShoppingCart,
  Menu,
  X,
  LogOut,
  User,
  BookOpen,
  LayoutDashboard,
  ChevronDown,
  ChevronLeft,
  ShoppingBag,
  Tag,
  Globe,
  Users,
  Search,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useI18n } from "@/lib/i18n"
import { useStore } from "@/lib/store"
import { BrandMark } from "@/components/brand/brand-mark"
import { cn, safeStr, getDashboardPath, getMyCoursesPath, getNavDashboardLabelKey, isLearnerRole } from "@/lib/utils"
import { getApiBase, fetchWithTimeout, isBackendMarkedDown } from "@/lib/api"
import { useMarketingSurface } from "@/components/providers/MarketingSurfaceProvider"

const INSTRUCTORS_ENABLED_KEY = "lms_instructors_enabled"

export function Navbar() {
  const { locale, dir, setLocale, t } = useI18n()
  const { user, isLoggedIn, logout, cartCount, hydrated } = useStore()
  const { branding } = usePlatformBranding()
  const router = useRouter()
  const pathname = usePathname()
  const isMds = useMarketingSurface()
  /** The home page opens on the blue field, so its bar is blue too. */
  const onBlue = isMds && pathname === "/"
  const [mdsSearch, setMdsSearch] = useState("")
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [instructorsEnabled, setInstructorsEnabled] = useState(false)
  const [categories, setCategories] = useState<{ id: string; name: string; nameEn?: string; slug: string; children?: { id: string; name: string; nameEn?: string; slug: string }[] }[]>([])
  const [categoriesOpen, setCategoriesOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (isBackendMarkedDown()) return
    fetchWithTimeout(`${getApiBase()}/settings/categories?service=platform`, undefined, 4000)
        .then((r) => r.json())
        .then((json) => {
          if (json.success && Array.isArray(json.data)) setCategories(json.data)
        })
        .catch(() => {})
  }, [])

  useEffect(() => {
    const checkInstructors = () => {
      if (typeof window !== "undefined") {
        const val = localStorage.getItem(INSTRUCTORS_ENABLED_KEY)
        setInstructorsEnabled(val === "true")
      }
    }
    checkInstructors()
    if (isBackendMarkedDown()) {
      const onStorage = () => { checkInstructors() }
      window.addEventListener("instructors-toggle", checkInstructors)
      window.addEventListener("storage", onStorage)
      return () => {
        window.removeEventListener("instructors-toggle", checkInstructors)
        window.removeEventListener("storage", onStorage)
      }
    }
    fetchWithTimeout(`${getApiBase()}/settings/instructors-status`, undefined, 4000)
      .then((r) => r.json())
      .then((instJson) => {
        if (instJson?.success && instJson?.data) {
          const enabled = instJson.data.enabled === true
          setInstructorsEnabled(enabled)
          localStorage.setItem(INSTRUCTORS_ENABLED_KEY, String(enabled))
        }
      }).catch(() => {})
    const onStorage = () => { checkInstructors() }
    window.addEventListener("instructors-toggle", checkInstructors)
    window.addEventListener("storage", onStorage)
    return () => {
      window.removeEventListener("instructors-toggle", checkInstructors)
      window.removeEventListener("storage", onStorage)
    }
  }, [])

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10)
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => { document.body.style.overflow = "" }
  }, [isMobileMenuOpen])

  useEffect(() => {
    if (!isProfileOpen) return
    const close = () => setIsProfileOpen(false)
    document.addEventListener("click", close)
    return () => document.removeEventListener("click", close)
  }, [isProfileOpen])

  useEffect(() => {
    if (!categoriesOpen) return
    const close = () => setCategoriesOpen(false)
    document.addEventListener("click", close)
    return () => document.removeEventListener("click", close)
  }, [categoriesOpen])

  const handleLogout = () => {
    logout()
    setIsProfileOpen(false)
    router.push("/")
  }

  const mdsNavClass = (href: string) => {
    const active =
      href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`)
    return cn(
      "border-b-2 py-2 text-[15px] font-medium transition-colors",
      onBlue
        ? active ? "border-sun font-bold text-white" : "border-transparent text-white/85 hover:text-white"
        : active ? "border-primary font-bold text-primary" : "border-transparent text-soft hover:text-primary"
    )
  }

  const submitMdsSearch = (e: FormEvent) => {
    e.preventDefault()
    const q = mdsSearch.trim()
    router.push(q ? `/courses?search=${encodeURIComponent(q)}` : "/courses")
    setIsMobileMenuOpen(false)
  }

  const mdsMobileLinks = [
    { href: "/", label: t("nav.home") },
    { href: "/about", label: t("nav.aboutUs") },
    { href: "/courses", label: t("nav.courses") },
    { href: "/services", label: t("nav.services") },
    { href: "/news", label: t("nav.news") },
    { href: "/contact", label: t("nav.contact") },
  ]

  const legacyMobileLinks = [
    { href: "/", label: t("nav.home") },
    { href: "/courses", label: t("nav.courses") },
  ]

  return (
    <>
      <m.header
        dir={dir}
        className={cn(
          "sticky top-0 inset-x-0 z-50 transition-all duration-500",
          onBlue ? "bg-primary" : "border-b border-line bg-white",
          isScrolled && "shadow-[0_6px_20px_-12px_rgba(11,30,91,0.45)]"
        )}
      >
        <div
          className={cn(
            isMds ? "mx-auto max-w-6xl px-4 sm:px-6 lg:px-8" : "container mx-auto px-4 sm:px-6 lg:px-8"
          )}
        >
          <nav
            className={cn(
              "flex items-center justify-between",
              isMds ? "h-16 lg:h-[72px]" : "h-[68px] lg:h-[76px]"
            )}
          >
            <Link href="/" className="min-w-0 shrink rounded-lg">
              <BrandMark onDark={onBlue} />
            </Link>

            {isMds ? (
            <div className="hidden lg:flex flex-1 items-center justify-center gap-6 xl:gap-8">
                <Link href="/" className={mdsNavClass("/")}>
                  {t("nav.home")}
                </Link>
                <Link href="/courses" className={mdsNavClass("/courses")}>
                  {t("nav.courses")}
                </Link>
                <Link href="/about" className={mdsNavClass("/about")}>
                  {t("nav.aboutUs")}
                </Link>
                <Link href="/contact" className={mdsNavClass("/contact")}>
                  {t("nav.contact")}
                </Link>
            </div>
            ) : (
            <div className="hidden lg:flex items-center">
              <div className="flex items-center gap-0.5 rounded-2xl border border-gray-100 bg-gray-50/50 p-1">
                <Link href="/" className="group relative px-5 py-2.5 text-sm font-medium text-gray-500 transition-all duration-300 rounded-xl hover:text-medex-red hover:bg-white">
                  {t("nav.home")}
                </Link>
                <Link href="/courses" className="group relative px-5 py-2.5 text-sm font-medium text-gray-500 transition-all duration-300 rounded-xl hover:text-medex-red hover:bg-white">
                  {t("nav.courses")}
                </Link>
                {categories.length > 0 && (
                  <div className="relative" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => setCategoriesOpen(!categoriesOpen)}
                      className={cn(
                        "flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium rounded-xl transition-all duration-300",
                        categoriesOpen ? "text-medex-red bg-white" : "text-gray-500 hover:text-medex-red hover:bg-white"
                      )}
                    >
                      <Tag className="w-3.5 h-3.5" />
                      {t("nav.categories")}
                      <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", categoriesOpen && "rotate-180")} />
                    </button>
                    <AnimatePresence>
                      {categoriesOpen && (
                        <m.div
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.15 }}
                          className="absolute top-full mt-1 start-0 min-w-[260px] rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden z-[100]"
                        >
                          <div className="py-2 max-h-[70vh] overflow-y-auto">
                            {categories.map((cat) => (
                              <div key={cat.id} className="group/cat">
                                {cat.children?.length ? (
                                  <>
                                    <div className="px-4 py-2.5 text-xs font-bold text-medex-red/60 uppercase tracking-wider">
                                      {cat.nameEn || cat.name}
                                    </div>
                                    {cat.children.map((sub) => (
                                      <Link
                                        key={sub.id}
                                        href={`/courses?category=${encodeURIComponent(sub.slug)}`}
                                        onClick={() => setCategoriesOpen(false)}
                                        className="flex items-center gap-2 px-4 py-2.5 ms-4 text-sm font-medium text-gray-500 hover:bg-tint hover:text-medex-red transition-colors"
                                      >
                                        <ChevronLeft className="w-3 h-3 text-gray-300" />
                                        {sub.nameEn || sub.name}
                                      </Link>
                                    ))}
                                  </>
                                ) : (
                                  <Link
                                    href={`/courses?category=${encodeURIComponent(cat.slug)}`}
                                    onClick={() => setCategoriesOpen(false)}
                                    className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-500 hover:bg-tint hover:text-medex-red transition-colors"
                                  >
                                    <Tag className="w-3.5 h-3.5 text-gray-300" />
                                    {cat.nameEn || cat.name}
                                  </Link>
                                )}
                              </div>
                            ))}
                          </div>
                        </m.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
                <Link href="/store" className="group relative px-5 py-2.5 text-sm font-medium text-gray-500 transition-all duration-300 rounded-xl hover:text-medex-red hover:bg-white">
                  {t("nav.store")}
                </Link>
                {instructorsEnabled && (
                  <Link href="/instructors" className="group relative px-5 py-2.5 text-sm font-medium text-gray-500 transition-all duration-300 rounded-xl hover:text-medex-red hover:bg-white">
                    {t("nav.instructors")}
                  </Link>
                )}
                <Link href="/community" className="group relative px-5 py-2.5 text-sm font-medium text-gray-500 transition-all duration-300 rounded-xl hover:text-medex-red hover:bg-white flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  {t("nav.community")}
                </Link>
              </div>
            </div>
            )}

            <div className="hidden lg:flex items-center gap-1.5 xl:gap-2">
              {isMds && (
                <form onSubmit={submitMdsSearch} className="relative hidden 2xl:block">
                  <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mds-on-surface-variant" />
                  <input
                    value={mdsSearch}
                    onChange={(e) => setMdsSearch(e.target.value)}
                    placeholder={t("marketing.searchPlaceholder")}
                    className="w-56 rounded-md border-none bg-mds-surface-container-highest/30 py-2 ps-10 pe-4 text-sm text-mds-on-background outline-none transition-all focus:ring-2 focus:ring-mds-primary lg:w-64 dark:bg-slate-800/50"
                  />
                </form>
              )}
              <m.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
                className={cn("flex h-11 w-11 items-center justify-center rounded-xl transition-colors", onBlue ? "text-white hover:bg-white/10" : "text-soft hover:bg-tint hover:text-primary")}
                aria-label={locale === "ar" ? "English" : "العربية"}
                title={locale === "ar" ? "English" : "العربية"}
              >
                <Globe className="w-[18px] h-[18px]" />
              </m.button>
              <Link href="/cart" className={cn(isMds && "hidden")}>
                <m.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative flex items-center justify-center w-10 h-10 rounded-xl border border-gray-200 bg-gray-50 text-gray-500 transition-all hover:border-medex-red/30 hover:bg-tint hover:text-medex-red"
                >
                  <ShoppingCart className="w-[18px] h-[18px]" />
                  {mounted && cartCount > 0 && (
                    <m.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-1.5 -end-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-medex-red text-[10px] font-bold text-white shadow-lg"
                    >
                      {cartCount}
                    </m.span>
                  )}
                </m.div>
              </Link>

              <div className="flex items-center gap-2 ms-1">
                {isLoggedIn && user ? (
                  <div className="relative" onClick={(e) => e.stopPropagation()}>
                    <m.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setIsProfileOpen(!isProfileOpen)}
                      className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 transition-all hover:border-medex-red/30 hover:bg-tint"
                    >
                      <div className="relative h-8 w-8 overflow-hidden rounded-lg ring-2 ring-medex-red/20">
                        <Image src={user.avatar} alt={safeStr(user.name)} fill className="object-cover" />
                      </div>
                      <span className="text-sm font-semibold text-medex-dark max-w-[100px] truncate">{safeStr(user.name)}</span>
                      <ChevronDown className={cn("w-3.5 h-3.5 text-gray-400 transition-transform", isProfileOpen && "rotate-180")} />
                    </m.button>

                    <AnimatePresence>
                      {isProfileOpen && (
                        <m.div
                          initial={{ opacity: 0, y: 8, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.95 }}
                          transition={{ duration: 0.15 }}
                          className="absolute top-full end-0 mt-2 w-56 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl"
                        >
                          <div className="border-b border-gray-100 px-4 py-3">
                            <p className="text-sm font-bold text-medex-dark truncate">{safeStr(user.name)}</p>
                            <p className="text-xs text-gray-400 truncate">{user.email}</p>
                          </div>
                          <div className="py-1.5">
                            <Link
                              href={hydrated ? getDashboardPath(user?.role) : "/dashboard"}
                              onClick={() => setIsProfileOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-tint hover:text-medex-red transition-colors"
                            >
                              {isLearnerRole(user?.role) ? (
                                <BookOpen className="w-4 h-4" />
                              ) : (
                                <LayoutDashboard className="w-4 h-4" />
                              )}
                              {t(getNavDashboardLabelKey(user?.role))}
                            </Link>
                            <Link
                              href={hydrated ? getMyCoursesPath(user?.role) : "/dashboard/courses"}
                              onClick={() => setIsProfileOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-tint hover:text-medex-red transition-colors"
                            >
                              <User className="w-4 h-4" />
                              {t("nav.myCourses")}
                            </Link>
                          </div>
                          <div className="border-t border-gray-100 py-1.5">
                            <button
                              onClick={handleLogout}
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
                            >
                              <LogOut className="w-4 h-4" />
                              {t("nav.logout")}
                            </button>
                          </div>
                        </m.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className={cn("flex h-11 items-center rounded-xl px-4 text-[15px] font-semibold transition-colors", onBlue ? "text-white hover:bg-white/10" : "text-ink hover:bg-tint")}
                    >
                      {t("nav.login")}
                    </Link>
                    <Link
                      href="/register"
                      className={cn("flex h-11 items-center rounded-xl px-5 text-[15px] font-bold transition-colors", onBlue ? "bg-white text-primary hover:bg-tint" : "bg-primary text-white hover:bg-primary-hover")}
                    >
                      {t("nav.register")}
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 lg:hidden">
              <button
                onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
                className={cn("flex h-11 w-11 items-center justify-center rounded-xl transition-colors", onBlue ? "text-white hover:bg-white/10" : "text-soft hover:bg-tint hover:text-primary")}
                aria-label={locale === "ar" ? "English" : "العربية"}
                title={locale === "ar" ? "English" : "العربية"}
              >
                <Globe className="w-5 h-5" />
              </button>
              <Link href="/cart" className={cn(isMds && "hidden")}>
                <div className="relative flex items-center justify-center w-10 h-10 rounded-xl text-gray-500 hover:text-medex-red hover:bg-tint transition-colors">
                  <ShoppingCart className="w-5 h-5" />
                  {mounted && cartCount > 0 && (
                    <span className="absolute -top-0.5 -end-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-medex-red text-[9px] font-bold text-white">{cartCount}</span>
                  )}
                </div>
              </Link>
              {isLoggedIn && user && (
                <Link href={hydrated ? getDashboardPath(user.role) : "/dashboard"}>
                  <div className="relative h-9 w-9 overflow-hidden rounded-xl ring-2 ring-medex-red/20">
                    <Image src={user.avatar} alt={safeStr(user.name)} fill className="object-cover" />
                  </div>
                </Link>
              )}
              <m.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={cn("flex h-11 w-11 items-center justify-center rounded-xl transition-colors", onBlue ? "text-white hover:bg-white/10" : "text-ink hover:bg-tint")}
                aria-label="Toggle menu"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <m.div key={isMobileMenuOpen ? "close" : "open"} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                    {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                  </m.div>
                </AnimatePresence>
              </m.button>
            </div>
          </nav>
        </div>
      </m.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <m.div dir={dir} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="fixed inset-0 z-[60] lg:hidden">
            <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
            <m.div
              initial={{ x: dir === "rtl" ? 320 : -320, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: dir === "rtl" ? 320 : -320, opacity: 0 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className={cn(
                "absolute top-0 bottom-0 w-[min(320px,85vw)] bg-white flex flex-col shadow-2xl border-gray-100",
                dir === "rtl" ? "right-0 border-l" : "left-0 border-r"
              )}
            >
              <div className="flex items-center justify-between gap-3 px-4 sm:px-6 h-16 sm:h-20 border-b border-gray-100">
                <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="min-w-0">
                  <BrandMark />
                </Link>
                <m.button whileTap={{ scale: 0.9 }} onClick={() => setIsMobileMenuOpen(false)} className="p-2 rounded-xl text-gray-400 hover:bg-gray-100 transition-colors">
                  <X className="w-5 h-5" />
                </m.button>
              </div>

              {isLoggedIn && user && (
                <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                  <div className="relative h-11 w-11 overflow-hidden rounded-xl ring-2 ring-medex-red/20">
                    <Image src={user.avatar} alt={safeStr(user.name)} fill className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-medex-dark truncate">{safeStr(user.name)}</p>
                    <p className="text-xs text-gray-400 truncate">{user.email}</p>
                  </div>
                </div>
              )}

              <div className="flex-1 overflow-y-auto px-4 py-6">
                {isMds && (
                  <form onSubmit={submitMdsSearch} className="relative mb-4">
                    <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      value={mdsSearch}
                      onChange={(e) => setMdsSearch(e.target.value)}
                      placeholder={t("marketing.searchPlaceholder")}
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 ps-10 pe-4 text-sm outline-none focus:ring-2 focus:ring-mds-primary/30"
                    />
                  </form>
                )}
                <div className="space-y-1">
                  {(isMds ? mdsMobileLinks : legacyMobileLinks).map((link, i) => (
                    <m.div key={link.href} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.04 }}>
                      <Link
                        href={link.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={cn(
                          "flex items-center gap-3 px-4 py-3.5 text-[15px] font-semibold rounded-xl transition-all",
                          pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href))
                            ? "bg-tint text-mds-primary"
                            : "text-medex-dark hover:bg-tint hover:text-medex-red"
                        )}
                      >
                        {link.label}
                      </Link>
                    </m.div>
                  ))}
                  {!isMds && categories.length > 0 && (
                    <m.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.14 }}>
                      <div className="px-4 py-2 text-xs font-bold text-medex-red/50 uppercase tracking-wider">
                        {t("nav.categories")}
                      </div>
                      {categories.map((cat) => (
                        <div key={cat.id} className="space-y-0.5">
                          {cat.children?.length ? (
                            <>
                              <div className="px-4 py-1.5 text-xs font-semibold text-gray-400">
                                {cat.nameEn || cat.name}
                              </div>
                              {cat.children.map((sub) => (
                                <Link
                                  key={sub.id}
                                  href={`/courses?category=${encodeURIComponent(sub.slug)}`}
                                  onClick={() => setIsMobileMenuOpen(false)}
                                  className="flex items-center gap-2 px-6 py-2.5 text-[14px] font-medium text-gray-500 rounded-xl hover:bg-tint hover:text-medex-red transition-all"
                                >
                                  <ChevronLeft className="w-3 h-3" />
                                  {sub.nameEn || sub.name}
                                </Link>
                              ))}
                            </>
                          ) : (
                            <Link
                              href={`/courses?category=${encodeURIComponent(cat.slug)}`}
                              onClick={() => setIsMobileMenuOpen(false)}
                              className="flex items-center gap-3 px-4 py-3 text-[14px] font-medium text-medex-dark rounded-xl hover:bg-tint hover:text-medex-red transition-all"
                            >
                              <Tag className="w-4 h-4 text-gray-300" />
                              {cat.nameEn || cat.name}
                            </Link>
                          )}
                        </div>
                      ))}
                    </m.div>
                  )}
                  {!isMds && (
                  <m.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.16 }}>
                    <Link href="/store" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3.5 text-[15px] font-semibold text-medex-dark rounded-xl hover:bg-tint hover:text-medex-red transition-all">
                      {t("nav.store")}
                    </Link>
                  </m.div>
                  )}
                  {!isMds && instructorsEnabled && (
                    <m.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.18 }}>
                      <Link href="/instructors" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3.5 text-[15px] font-semibold text-medex-dark rounded-xl hover:bg-tint hover:text-medex-red transition-all">
                        {t("nav.instructors")}
                      </Link>
                    </m.div>
                  )}
                  {!isMds && (
                  <m.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.19 }}>
                    <Link href="/community" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3.5 text-[15px] font-semibold text-medex-dark rounded-xl hover:bg-tint hover:text-medex-red transition-all">
                      <Users className="w-5 h-5 text-gray-400" />
                      {t("nav.community")}
                    </Link>
                  </m.div>
                  )}
                  
                  {!isMds && (
                  <m.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                    <Link href="/cart" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3.5 text-[15px] font-semibold text-medex-dark rounded-xl hover:bg-tint hover:text-medex-red transition-all">
                      <ShoppingCart className="w-5 h-5 text-gray-400" />
                      {t("nav.cart")}
                      {mounted && cartCount > 0 && <span className="ms-auto flex h-6 w-6 items-center justify-center rounded-full bg-medex-red text-xs font-bold text-white">{cartCount}</span>}
                    </Link>
                  </m.div>
                  )}
                  {isLoggedIn && (
                    <m.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}>
                      <Link href={hydrated ? getDashboardPath(user?.role) : "/dashboard"} onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3.5 text-[15px] font-semibold text-medex-dark rounded-xl hover:bg-tint hover:text-medex-red transition-all">
                        {isLearnerRole(user?.role) ? (
                          <BookOpen className="w-5 h-5 text-gray-400" />
                        ) : (
                          <LayoutDashboard className="w-5 h-5 text-gray-400" />
                        )}
                        {t(getNavDashboardLabelKey(user?.role))}
                      </Link>
                    </m.div>
                  )}
                </div>
              </div>

              <div className="px-4 pb-28 pt-4 space-y-2.5 border-t border-gray-100">
                {isLoggedIn ? (
                  <Button onClick={() => { handleLogout(); setIsMobileMenuOpen(false) }} variant="outline" className="w-full justify-center h-12 rounded-xl border border-red-200 text-red-500 hover:bg-red-50 bg-transparent font-semibold gap-2">
                    <LogOut className="w-4 h-4" />
                    {t("nav.logout")}
                  </Button>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="block">
                      <Button variant="outline" className="w-full justify-center h-12 rounded-xl border border-gray-200 text-medex-dark hover:bg-gray-50 bg-transparent font-semibold transition-all">
                        {t("nav.login")}
                      </Button>
                    </Link>
                    <Link href="/register" onClick={() => setIsMobileMenuOpen(false)} className="block">
                      <Button className="w-full justify-center h-12 rounded-xl bg-medex-red text-white shadow-lg shadow-primary/20 font-semibold gap-2 hover:bg-medex-red-dark">
                        {t("nav.register")}
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  )
}
