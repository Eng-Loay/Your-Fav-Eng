"use client"

import Link from "next/link"
import { useI18n } from "@/lib/i18n"
import { useApi, api } from "@/hooks/use-api"
import { usePlatformCurrency } from "@/hooks/use-platform-currency"
import { Skeleton } from "@/components/ui/skeleton"

/** The order every lesson follows, from explanation to the live game. */
export function LessonSteps() {
  const { locale } = useI18n()
  const steps =
    locale === "ar"
      ? [
          { title: "الدرس", text: "تفتح شرح الدرس وملفاته من الموبايل أو الكمبيوتر." },
          { title: "الواجب", text: "تحل الواجب وتسلّمه من صفحة الواجبات." },
          { title: "اللعبة المباشرة", text: "أسئلة سريعة مع المجموعة، والنقاط تدخل في ترتيبك." },
        ]
      : [
          { title: "Lesson", text: "Open the explanation and its files on your phone or computer." },
          { title: "Homework", text: "Solve it and hand it in from the assignments page." },
          { title: "Live game", text: "Quick questions with your class. Points count towards your rank." },
        ]

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <h2 className="text-2xl font-bold text-ink sm:text-3xl">
        {locale === "ar" ? "كل درس يمر بثلاث خطوات" : "Every lesson has three steps"}
      </h2>
      <ol className="mt-7 grid overflow-hidden rounded-2xl md:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.title} className={`p-6 sm:p-7 ${i === 2 ? "bg-sun" : i === 1 ? "bg-blue-100" : "bg-tint"}`}>
            <h3 className="text-lg font-bold text-navy">{step.title}</h3>
            <p className={`mt-2 leading-relaxed ${i === 2 ? "text-navy" : "text-soft"}`}>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

type HomeCourse = {
  id: string
  title?: string
  titleAr?: string
  description?: string
  descriptionAr?: string
  price?: number
  discountPrice?: number | null
  lessonsCount?: number
}

/** Published courses, straight from the API. Hidden when there are none. */
export function HomeCourses() {
  const { locale } = useI18n()
  const isAr = locale === "ar"
  const { formatCurrency } = usePlatformCurrency()
  const { data, loading } = useApi<HomeCourse[]>(() => api.getCourses({}))
  const courses = Array.isArray(data) ? data.slice(0, 4) : []
  if (!loading && courses.length === 0) return null

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
      <h2 className="text-2xl font-bold text-ink sm:text-3xl">{isAr ? "الدورات" : "Courses"}</h2>
      <ul className="mt-5 divide-y divide-line border-y border-line">
        {loading && courses.length === 0
          ? [0, 1].map((i) => (
              <li key={i} className="py-7">
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="mt-3 h-4 w-1/2" />
              </li>
            ))
          : courses.map((c) => {
              const price = Number(c.discountPrice ?? c.price ?? 0)
              return (
                <li key={c.id} className="flex flex-col gap-5 py-7 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0 max-w-2xl">
                    <h3 className="text-lg font-bold text-ink">{(isAr ? c.titleAr : c.title) || c.title}</h3>
                    <p className="mt-1.5 leading-relaxed text-soft">{(isAr ? c.descriptionAr : c.description) || c.description}</p>
                    {!!c.lessonsCount && (
                      <p className="mt-2 text-sm font-semibold text-primary">
                        {isAr ? `عدد الدروس والواجبات والألعاب: ${c.lessonsCount}` : `${c.lessonsCount} lessons, homework and games`}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center justify-between gap-6 md:justify-end">
                    <span className="text-2xl font-extrabold text-ink">
                      {price > 0 ? formatCurrency(price) : isAr ? "مجانًا" : "Free"}
                    </span>
                    <Link
                      href={`/courses/${c.id}`}
                      className="flex h-12 items-center rounded-xl bg-primary px-6 font-bold text-white transition-colors hover:bg-primary-hover"
                    >
                      {isAr ? "التفاصيل" : "View details"}
                    </Link>
                  </div>
                </li>
              )
            })}
      </ul>
    </section>
  )
}
