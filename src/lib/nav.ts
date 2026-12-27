/** One list for both menus, so they can't drift apart. */
export const NAV_LINKS = [
  { href: "/words", label: "Words" },
  { href: "/garden", label: "Garden" },
  { href: "/radio", label: "Radio" },
] as const;

/** True for page itself and anything under it, e.g. a single post. */
export function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
