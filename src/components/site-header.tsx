import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { Icons } from "./icons";
import { MainNav } from "./main-nav";
import { MobileNav } from "./mobile-nav";
import { ModeToggle } from "./mode-toggle";
import { buttonVariants } from "./ui/button";

// `hidden` is on the link itself: on phones an invisble link must
// still be a tab stop. The footer has these links at every size.
const iconLink = cn(
  buttonVariants({ variant: "ghost" }),
  "hidden w-10 px-0 sm:inline-flex"
);

export function SiteHeader() {
  return (
    <header className="z-10 sticky top-0 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center">
        <MainNav />
        <div className="flex flex-1 items-center justify-end space-x-2">
          <Link
            href={siteConfig.links.github}
            target="_blank"
            rel="noreferrer"
            className={iconLink}
          >
            <Icons.github className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">Github (opens in a new tab)</span>
          </Link>
          <Link
            href={siteConfig.links.twitter}
            target="_blank"
            rel="noreferrer"
            className={iconLink}
          >
            <Icons.twitter className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">X (opens in a new tab)</span>
          </Link>
          <ModeToggle />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
