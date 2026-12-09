"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Container } from "@/components/layout/container";
import { navLinks } from "@/components/layout/nav-links";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  const base = href.split("#")[0];
  if (base === "/") return pathname === "/";
  return pathname.startsWith(base);
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:shadow"
      >
        Skip to content
      </a>
      <Container className="flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navLinks.map((link) => {
              // Tool category links share one page, so only highlight on exact matches.
              const active = !link.href.includes("#") && isActive(pathname, link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-muted hover:text-slate-900",
                      active && "bg-secondary text-secondary-foreground",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger className="inline-flex size-10 items-center justify-center rounded-md border lg:hidden" aria-label="Open menu">
            <Menu className="size-5" aria-hidden />
          </DialogTrigger>
          <DialogContent side="right" className="p-0">
            <div className="border-b p-5">
              <DialogTitle className="text-base font-semibold">Menu</DialogTitle>
              <DialogDescription className="sr-only">Site navigation</DialogDescription>
            </div>
            <nav aria-label="Mobile">
              <ul className="flex flex-col p-3">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="block rounded-md px-3 py-3 text-base font-medium text-slate-800 hover:bg-muted"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </DialogContent>
        </Dialog>
      </Container>
    </header>
  );
}
