/** IAGRCP admin dashboard — blue palette aligned with the logo */
export const ADMIN_BRAND = {
  primary: "#1345D6",
  primaryDark: "#0B2F8C",
  primaryLight: "#3D74F2",
  surface: "#F6F8FD",
  muted: "#EDF2FF",
} as const

/** Stat card accents — same family, slight variation */
export const ADMIN_STAT_STYLES = [
  { bg: "bg-primary/10", iconClass: "text-primary", gradient: "from-primary to-primary" },
  { bg: "bg-tint", iconClass: "text-primary", gradient: "from-primary to-primary" },
  { bg: "bg-primary/10", iconClass: "text-primary", gradient: "from-primary to-primary" },
  { bg: "bg-sun-soft", iconClass: "text-navy", gradient: "from-primary to-primary/90" },
] as const

export function adminStatStyle(index: number) {
  return ADMIN_STAT_STYLES[index % ADMIN_STAT_STYLES.length]
}
