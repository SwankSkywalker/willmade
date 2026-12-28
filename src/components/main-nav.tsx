"use client";

import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { NAV_LINKS, isCurrent } from "@/lib/nav";

export function MainNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="flex items-center space-x-4 lg:space-x-6">
      <Link href="/" className="mr-6 flex items-center space-x-2">
        <span className="font-bold italic">{siteConfig.name}</span>
        <span className="sr-only">, home</span>
      </Link>
      {NAV_LINKS.map(({ href, label }) => {
        const current = isCurrent(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={current ? "page" : undefined}
            className={cn(
              "hidden py-2 text-sm font-semibold italic transition-colors hover:text-primary sm:inline-block",
              current ? "text-foreground" : "text-foreground/60"
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
