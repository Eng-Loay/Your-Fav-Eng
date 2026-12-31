"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { m, AnimatePresence } from "framer-motion"
import {
  LayoutDashboard,
  BookOpen,
  Users,
  FileText,
  MessageSquare,
  Settings,
  LogOut,
  Menu,
  Globe,
  Bell,
  Search,
  Clock,
  Mail,
  Phone,
  ShieldAlert,
  MessageCircle,
  DollarSign,
  Star,
  BarChart3,
  Wallet,
  Library,
  ClipboardList,
  GraduationCap,
  Layers,
} from "lucide-react"
import { BrandMark } from "@/components/brand/brand-mark"
import { useI18n } from "@/lib/i18n"
import { useStore } from "@/lib/store"
import { safeStr, getDashboardPath } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useApi, api } from "@/hooks/use-api"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api"

const sidebarItemsBase = [
  { key: "dashboard", labelEn: "Dashboard", labelAr: "لوحة التحكم", path: "/teacher-dashboard", icon: LayoutDashboard },
  { key: "courses", labelEn: "My Courses", labelAr: "دوراتي", path: "/teacher-dashboard/courses", icon: BookOpen },
  { key: "classes", labelEn: "My Classes", labelAr: "صفوفي", path: "/teacher-dashboard/classes", icon: Layers },
  { key: "students", labelEn: "Students", labelAr: "الطلاب", path: "/teacher-dashboard/students", icon: Users },
  { key: "content-bank", labelEn: "Content Bank", labelAr: "بنك المحتوى", path: "/teacher-dashboard/content-bank", icon: Library },
  { key: "question-bank", labelEn: "Question Bank", labelAr: "بنك الأسئلة", path: "/teacher-dashboard/question-bank", icon: ClipboardList },
  { key: "assignments", labelEn: "Assignments", labelAr: "الواجبات", path: "/teacher-dashboard/assignments", icon: FileText },
  { key: "comprehensive-exams", labelEn: "Comprehensive Exams", labelAr: "امتحانات شاملة", path: "/teacher-dashboard/comprehensive-exams", icon: GraduationCap },
  { key: "revenue", labelEn: "Revenue", labelAr: "الإيرادات", path: "/teacher-dashboard/revenue", icon: DollarSign },
  { key: "wallet", labelEn: "Wallet", labelAr: "المحفظة", path: "/teacher-dashboard/wallet", icon: Wallet },
  { key: "reviews", labelEn: "Reviews", labelAr: "التقييمات", path: "/teacher-dashboard/reviews", icon: Star },
  { key: "analytics", labelEn: "Analytics", labelAr: "التحليلات", path: "/teacher-dashboard/analytics", icon: BarChart3 },
  { key: "messages", labelEn: "Messages", labelAr: "الرسائل", path: "/teacher-dashboard/messages", icon: MessageSquare },
  { key: "communities", labelEn: "Communities", labelAr: "الكوميونتي", path: "/teacher-dashboard/communities", icon: MessageCircle },
  { key: "settings", labelEn: "Settings", labelAr: "الإعدادات", path: "/teacher-dashboard/settings", icon: Settings },
]

export default function TeacherDashboardLayout({ children }: { children: React.ReactNode }) {
  const { locale, dir, setLocale } = useI18n()
  const { user, isLoggedIn, hydrated, logout, refreshUser } = useStore()
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [chatEnabled, setChatEnabled] = useState(true)
  const [supportInfo, setSupportInfo] = useState<{ support_email?: string; support_phone?: string; platform_name?: string }>({})
  const isRTL = dir === "rtl"
  const isPendingReview = user?.verified === false

  useEffect(() => {
    fetch(`${API_BASE}/settings/chat-status`)
      .then((r) => r.json())
      .then((json) => setChatEnabled(json?.enabled !== false))
      .catch(() => setChatEnabled(true))
    const onToggle = () => setChatEnabled(localStorage.getItem("lms_chat_enabled") !== "false")
    window.addEventListener("chat-toggle", onToggle)
    return () => window.removeEventListener("chat-toggle", onToggle)
  }, [])

  const sidebarItems = chatEnabled
    ? sidebarItemsBase
    : sidebarItemsBase.filter((i) => i.key !== "messages" && i.key !== "communities")

  useEffect(() => {
    if (!hydrated) return
    if (!isLoggedIn || !user) {
      router.replace("/login?redirect=/teacher-dashboard")
      return
    }
    if (user.role !== "teacher") {
      router.replace(getDashboardPath(user.role))
      return
    }
  }, [hydrated, isLoggedIn, user, router])

  // While pending review, poll for approval so the gate clears on its own — no need to log out and back in.
  useEffect(() => {
    if (!isPendingReview) return
    const interval = setInterval(() => { refreshUser() }, 15000)
    return () => clearInterval(interval)
  }, [isPendingReview, refreshUser])

  useEffect(() => {
    if (isPendingReview) {
      api.request("/settings/support-info").then((res) => {
        if (res.success && res.data) setSupportInfo(res.data as any)
      }).catch(() => {})
    }
  }, [isPendingReview])

  if (!hydrated || !isLoggedIn || !user || user.role !== "teacher") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-mist">
        <div className="animate-pulse text-soft">...</div>
      </div>
    )
  }

  const isActive = (path: string) => {
    if (path === "/teacher-dashboard") return pathname === "/teacher-dashboard"
    return pathname.startsWith(path)
  }

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 pb-6 pt-5">
        <Link href="/" className="block rounded-lg"><BrandMark onDark /></Link>
      </div>

      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {sidebarItems.map((item) => {
          const active = isActive(item.path)
          return (
            <Link
              key={item.key}
              href={item.path}
              onClick={() => setSidebarOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[44px] items-center gap-3 rounded-xl px-4 text-[15px] transition-colors ${
                active ? "bg-white font-bold text-primary" : "font-medium text-white/85 hover:bg-white/10 hover:text-white"
              }`}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {locale === "ar" ? item.labelAr : item.labelEn}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-white/20 px-3 py-3">
        <button
          onClick={handleLogout}
          className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-4 text-[15px] font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-5 w-5" />
          {locale === "ar" ? "تسجيل الخروج" : "Logout"}
        </button>
      </div>
    </div>
  )

  return (
    <div dir={dir} className="min-h-screen bg-mist">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-[280px] lg:flex-col bg-primary z-40">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {sidebarOpen && (
          <>
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-navy/50 z-[55] lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <m.aside
              initial={{ x: isRTL ? 300 : -300 }}
              animate={{ x: 0 }}
              exit={{ x: isRTL ? 300 : -300 }}
              transition={{ type: "spring", damping: 25, stiffness: 250 }}
              className="fixed inset-y-0 w-[280px] bg-primary z-[60] lg:hidden"
              style={{ [isRTL ? "right" : "left"]: 0 }}
            >
              <SidebarContent />
            </m.aside>
          </>
        )}
      </AnimatePresence>

      <div className="lg:ms-[280px]">
        <header className="sticky top-0 z-30 border-b border-line bg-white">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:h-[72px]">
            <div className="flex items-center gap-4">
              <m.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden flex items-center justify-center w-11 h-11 rounded-xl hover:bg-tint transition-colors"
              >
                <Menu className="w-5 h-5 text-ink" />
              </m.button>
              <div className="hidden sm:flex items-center gap-2 bg-tint rounded-xl px-4 py-2.5 w-[320px]">
                <Search className="w-4 h-4 text-soft" />
                <input
                  type="text"
                  placeholder={locale === "ar" ? "بحث في الدورات والطلاب..." : "Search courses, students..."}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-sm text-ink placeholder:text-soft outline-none flex-1"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <m.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="relative flex items-center justify-center w-10 h-10 rounded-xl border border-line/60 bg-mist/60 text-soft hover:border-primary/20 hover:bg-white hover:text-primary transition-all"
              >
                <Bell className="w-[18px] h-[18px]" />
              </m.button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
                className="gap-2 rounded-xl text-soft hover:text-primary hover:bg-primary/5"
              >
                <Globe className="w-4 h-4" />
                {locale === "ar" ? "English" : "العربية"}
              </Button>
              <div className="hidden sm:flex items-center gap-2.5 ms-2 rounded-xl border border-line/60 bg-mist/60 px-3 py-1.5">
                <div className="relative h-8 w-8 overflow-hidden rounded-lg">
                  <Image src={user?.avatar || "/user-avatar.png"} alt="" fill className="object-cover" />
                </div>
                <span className="text-sm font-semibold text-ink max-w-[100px] truncate">{safeStr(user?.name)}</span>
              </div>
            </div>
          </div>
        </header>

        {isPendingReview ? (
          <div className="relative p-5 pb-28 sm:p-6 sm:pb-28 lg:p-8 lg:pb-8">
            <div className="pointer-events-none select-none blur-[6px] opacity-40">
              {children}
            </div>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm lg:ms-[280px]">
              <m.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="w-[calc(100%-2rem)] max-w-lg"
              >
                <div className="relative overflow-hidden rounded-3xl border border-white/80 bg-white p-8 shadow-2xl shadow-black/5">
                  
                  <div className="relative z-10">
                    <div className="flex justify-center mb-6">
                      <m.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                        className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-100 to-amber-50 shadow-lg shadow-amber-500/10"
                      >
                        <Clock className="h-10 w-10 text-amber-600" />
                      </m.div>
                    </div>

                    <h2 className="text-center text-2xl font-extrabold text-slate-900 mb-2">
                      {locale === "ar" ? "حسابك قيد المراجعة" : "Account Under Review"}
                    </h2>
                    <p className="text-center text-sm text-slate-500 leading-relaxed mb-8 max-w-sm mx-auto">
                      {locale === "ar"
                        ? "نقوم بمراجعة حسابك للتأكد من هويتك. سيتم إشعارك فور اعتماد الحساب."
                        : "We're reviewing your account to verify your identity. You'll be notified once approved."}
                    </p>

                    <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-5 mb-6">
                      <div className="flex items-center gap-2 mb-4">
                        <ShieldAlert className="h-4 w-4 text-amber-600" />
                        <span className="text-sm font-bold text-slate-900">
                          {locale === "ar" ? "حالة الحساب" : "Account Status"}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100">
                          <div className="h-3 w-3 rounded-full bg-amber-500 animate-pulse" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-amber-700">
                            {locale === "ar" ? "قيد المراجعة" : "Pending Review"}
                          </p>
                          <p className="text-xs text-slate-400">
                            {locale === "ar" ? "يستغرق عادة 24-48 ساعة" : "Usually takes 24-48 hours"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <p className="text-xs font-bold text-slate-900 mb-2">
                        {locale === "ar" ? "تواصل مع الدعم" : "Contact Support"}
                      </p>
                      {supportInfo.support_email && <a
                        href={`mailto:${supportInfo.support_email}`}
                        className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3.5 transition-all hover:border-blue-200 hover:bg-blue-50/50 group"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 group-hover:bg-blue-200 transition-colors">
                          <Mail className="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">{locale === "ar" ? "البريد الإلكتروني" : "Email"}</p>
                          <p className="text-sm font-semibold text-slate-700">{supportInfo.support_email}</p>
                        </div>
                      </a>}
                      {supportInfo.support_phone && <a
                        href={`tel:${supportInfo.support_phone || ""}`}
                        className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3.5 transition-all hover:border-green-200 hover:bg-green-50/50 group"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 group-hover:bg-green-200 transition-colors">
                          <Phone className="h-4 w-4 text-green-600" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">{locale === "ar" ? "رقم الهاتف" : "Phone"}</p>
                          <p className="text-sm font-semibold text-slate-700" dir="ltr">{supportInfo.support_phone}</p>
                        </div>
                      </a>}
                    </div>

                    <div className="mt-6 flex flex-col sm:flex-row gap-3">
                      <Link href="/" className="flex-1">
                        <Button variant="outline" className="w-full rounded-xl h-11 text-sm font-semibold">
                          {locale === "ar" ? "العودة للصفحة الرئيسية" : "Back to Home"}
                        </Button>
                      </Link>
                      <a href={supportInfo.support_email ? `mailto:${supportInfo.support_email}` : "/contact"} className="flex-1">
                        <Button className="w-full rounded-xl h-11 text-sm font-semibold bg-primary hover:bg-primary-hover gap-2">
                          <MessageCircle className="h-4 w-4" />
                          {locale === "ar" ? "تواصل معنا" : "Contact Us"}
                        </Button>
                      </a>
                    </div>
                  </div>
                </div>
              </m.div>
            </div>
          </div>
        ) : (
          <main className="p-5 pb-28 sm:p-6 sm:pb-28 lg:p-8 lg:pb-8">{children}</main>
        )}
      </div>
    </div>
  )
}
