"use client";

import { useState } from "react"
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { siteConfig } from "@/config/site";
import { NAV_LINKS, isCurrent } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "./ui/sheet";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
          <Button variant="outline" className="w-10 px-0 sm:hidden">
              <Menu className="h-5 w-5" aria-hidden="true" />
              <span className="sr-only">Open menu</span>
          </Button>
      </SheetTrigger>
      {/* The title names the dialog; there is no extra description to point to. */}
      <SheetContent side="left" aria-describedby={undefinded}>
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <nav aria-label="Mobile" className="flex flex-col gap-1">
          <Link href="/" onClick={close} className="py-2 font-bold italic">
            {siteConfig.name}
            <span className="sr-only">, home</span>
          </Link>
          {NAV_LINKS.map(({ href, label }) => {
            const current = isCurrent(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                onClick={close}
                aria-current={current ? "page" : undefinded}
                className={cn("py-2", current && "font-semibold")}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
