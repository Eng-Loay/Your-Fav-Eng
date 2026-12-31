import { Alexandria } from "next/font/google"

/** Covers Arabic and Latin, so both languages share one typeface. */
export const alexandria = Alexandria({
  subsets: ["arabic", "latin"],
  display: "swap",
  variable: "--font-alexandria",
})
