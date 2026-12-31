import { redirect } from "next/navigation"

/** This page only held sample figures; old links now open the about page. */
export default function StatisticsPage() {
  redirect("/about")
}
