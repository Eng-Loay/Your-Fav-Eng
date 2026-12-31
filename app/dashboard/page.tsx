"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { useI18n } from "@/lib/i18n"
import { safeStr } from "@/lib/utils"
import { useStore } from "@/lib/store"
import { useApi, api } from "@/hooks/use-api"
import { Button } from "@/components/ui/button"
import { MembershipWalletCard, type MembershipWalletItem } from "@/components/dashboard/membership-wallet-card"
import { downloadMembershipPdf } from "@/lib/membership-download"
import { getActiveMemberships } from "@/lib/membership-utils"

export default function DashboardPage() {
  const { locale, dir } = useI18n()
  const { user, isLoggedIn } = useStore()
  const router = useRouter()
  const isRTL = dir === "rtl"
  const { data: stats } = useApi<any>(() => api.getDashboardStats(), { immediate: isLoggedIn })
  const { data: myGroups } = useApi<any[]>(() => api.getMyGroups(), { immediate: isLoggedIn })
  const { data: enrolledData, loading: coursesLoading, error: coursesError, refetch: refetchCourses } = useApi<any>(() => api.getEnrolledCourses(), { immediate: isLoggedIn })
  const { data: myMemberships } = useApi<any[]>(() => api.getMyMemberships(), { immediate: isLoggedIn })
  const [downloadingMembership, setDownloadingMembership] = useState<string | null>(null)

  useEffect(() => {
    if (!isLoggedIn) router.push("/login")
  }, [isLoggedIn, router])

  const courses = useMemo(() => {
    const list = Array.isArray(enrolledData) ? enrolledData : (enrolledData as { data?: unknown[] } | undefined)?.data
    if (!list || !Array.isArray(list) || list.length === 0) return []
    return list.map((e: Record<string, unknown>) => {
      const course = e.course as Record<string, unknown> | undefined
      const instructor = course?.instructor
      const instructorName = typeof instructor === "string" ? instructor : (instructor as { name?: string })?.name ?? ""
      return {
        id: String(course?.id ?? e.courseId ?? ""),
        thumbnail: (course?.thumbnail as string) ?? "/course-1.png",
        titleAr: (course?.titleAr as string) ?? (course?.title as string) ?? "",
        titleEn: (course?.titleEn as string) ?? (course?.title as string) ?? "",
        instructor: instructorName,
        progress: Math.round(Number(e.progress ?? 0)),
      }
    })
  }, [enrolledData])

  // Only figures the server actually returned.
  const figures = [
    { label: locale === "ar" ? "الدورات" : "Courses", value: stats?.enrolledCourses },
    { label: locale === "ar" ? "دورات مكتملة" : "Completed", value: stats?.completedCourses },
    { label: locale === "ar" ? "ساعات تعلم" : "Hours learned", value: stats?.totalHours },
    { label: locale === "ar" ? "الشهادات" : "Certificates", value: stats?.certificates },
    { label: locale === "ar" ? "نقاطي" : "My points", value: stats?.totalPoints },
  ].filter((f) => f.value !== undefined && f.value !== null)

  // Continue with the course that is started but not finished; otherwise the first one.
  const current = courses.find((c) => c.progress > 0 && c.progress < 100) ?? courses.find((c) => c.progress < 100) ?? courses[0]
  const Forward = isRTL ? ArrowLeft : ArrowRight

  const activeMembership = useMemo((): MembershipWalletItem | null => {
    const active = getActiveMemberships(myMemberships)
    if (active.length === 0) return null
    const m = active[0]
    return {
      id: m.id,
      membershipNo: m.membershipNo,
      pdfUrl: m.pdfUrl,
      status: m.status,
      expiresAt: m.expiresAt,
      package: m.package as MembershipWalletItem["package"],
    }
  }, [myMemberships])

  return (
    <div dir={dir} className="space-y-6">
      <h2 className="text-2xl font-bold text-ink sm:text-3xl">
        {locale === "ar" ? `أهلًا، ${safeStr(user?.name, "طالب")}` : `Hi, ${safeStr(user?.name, "Student")}`}
      </h2>

      {coursesLoading && courses.length === 0 ? (
        <Skeleton className="h-52 w-full rounded-2xl" />
      ) : coursesError && courses.length === 0 ? (
        <section className="rounded-2xl border border-line bg-white p-6 sm:p-8">
          <p className="font-bold text-ink">{locale === "ar" ? "دوراتك لم تُحمَّل" : "Your courses did not load"}</p>
          <p className="mt-1 text-soft">{locale === "ar" ? "تأكد من اتصال الإنترنت ثم حاول مرة أخرى." : "Check your connection, then try again."}</p>
          <Button className="mt-5" onClick={() => refetchCourses()}>{locale === "ar" ? "إعادة المحاولة" : "Try again"}</Button>
        </section>
      ) : current ? (
        <section className="grid overflow-hidden rounded-2xl bg-primary text-white md:grid-cols-[1fr_260px]">
          <div className="p-6 sm:p-8">
            <p className="text-white/85">{locale === "ar" ? "أكمل من حيث توقفت" : "Pick up where you left off"}</p>
            <h3 className="mt-1 text-xl font-bold sm:text-2xl">{safeStr(locale === "ar" ? current.titleAr : current.titleEn)}</h3>
            <div className="mt-5 flex max-w-md items-center gap-3">
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/25">
                <div className="h-full rounded-full bg-sun" style={{ width: `${current.progress}%` }} />
              </div>
              <span className="text-sm font-bold tabular-nums">{current.progress}%</span>
            </div>
            <Link
              href={`/learning/${current.id}`}
              className="mt-6 inline-flex h-[52px] items-center gap-2 rounded-xl bg-sun px-7 font-bold text-navy transition-colors hover:bg-sun-hover"
            >
              {locale === "ar" ? "أكمل الدورة" : "Continue course"}
              <Forward className="h-5 w-5" />
            </Link>
          </div>
          <div className="relative hidden md:block">
            <Image src={current.thumbnail} alt="" fill unoptimized className="object-cover" />
          </div>
        </section>
      ) : (
        <section className="rounded-2xl bg-tint p-6 sm:p-8">
          <h3 className="text-xl font-bold text-ink">{locale === "ar" ? "لم تسجل في أي دورة بعد" : "You have no courses yet"}</h3>
          <p className="mt-2 text-soft">{locale === "ar" ? "اختر دورتك ثم تواصل معنا لتفعيلها." : "Choose a course, then contact us to activate it."}</p>
          <Link href="/courses" className="mt-5 inline-flex h-12 items-center rounded-xl bg-primary px-6 font-bold text-white hover:bg-primary-hover">
            {locale === "ar" ? "تصفح الدورات" : "Browse courses"}
          </Link>
        </section>
      )}

      {activeMembership && (
        <MembershipWalletCard
          membership={activeMembership}
          compact
          downloading={downloadingMembership}
          onDownload={async (membershipId, no) => {
            setDownloadingMembership(no)
            try {
              await downloadMembershipPdf({
                membershipId,
                membershipNo: no,
                memberName: user?.name || user?.email,
              })
            } catch {
              // ignore
            } finally {
              setTimeout(() => setDownloadingMembership(null), 1000)
            }
          }}
        />
      )}

      {figures.length > 0 && (
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3 lg:flex">
          {figures.map((f) => (
            <div key={f.label} className="flex flex-1 flex-col-reverse bg-white px-5 py-4 last:col-span-2 sm:last:col-span-1">
              <dt className="text-sm text-soft">{f.label}</dt>
              <dd className="text-2xl font-extrabold tabular-nums text-ink">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
        {courses.length > 0 && (
          <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-lg font-bold text-ink">{locale === "ar" ? "دوراتي" : "My courses"}</h3>
              <Link href="/dashboard/courses" className="flex h-11 items-center text-sm font-bold text-primary hover:underline">
                {locale === "ar" ? "عرض الكل" : "View all"}
              </Link>
            </div>
            <ul className="divide-y divide-line">
              {courses.slice(0, 6).map((c) => (
                <li key={c.id}>
                  <Link href={`/learning/${c.id}`} className="group flex items-center gap-4 py-4">
                    <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-tint">
                      <Image src={c.thumbnail} alt="" fill unoptimized className="object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold text-ink group-hover:text-primary">{safeStr(locale === "ar" ? c.titleAr : c.titleEn)}</span>
                      <span className="mt-2 flex items-center gap-3">
                        <span className="h-2 flex-1 overflow-hidden rounded-full bg-tint">
                          <span className={`block h-full rounded-full ${c.progress >= 100 ? "bg-emerald-600" : "bg-primary"}`} style={{ width: `${c.progress}%` }} />
                        </span>
                        <span className="text-sm font-bold tabular-nums text-soft">{c.progress}%</span>
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Only shown once a teacher has added the student to a group */}
        {Array.isArray(myGroups) && myGroups.map((g: any) => (
          <section key={g.classId} className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-bold text-ink">
                {locale === "ar" ? `ترتيبك في ${g.classNameAr || g.className}` : `Your rank in ${g.className}`}
              </h3>
              <span className="text-sm font-bold text-primary">
                {locale === "ar" ? `المركز ${g.myRank} من ${g.totalMembers}` : `Rank ${g.myRank} of ${g.totalMembers}`}
              </span>
            </div>
            <ol className="divide-y divide-line">
              {g.leaderboard.map((row: any, idx: number) => (
                <li key={row.userId} className={`flex items-center gap-4 px-4 py-3 ${row.isMe ? "rounded-xl bg-sun font-bold text-navy" : "text-ink"}`}>
                  <span className="w-6 font-bold tabular-nums">{idx + 1}</span>
                  <span className="min-w-0 flex-1 break-words">
                    {row.name}
                    {row.isMe ? (locale === "ar" ? " (أنت)" : " (you)") : ""}
                  </span>
                  <span className="shrink-0 font-bold tabular-nums">{row.points} {locale === "ar" ? "نقطة" : "pts"}</span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  )
}
