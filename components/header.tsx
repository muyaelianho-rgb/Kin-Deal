"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { InstallButton } from "@/components/install-button";
import { Mark } from "@/components/mark";

const links = [
  { href: "/annonces", label: "Annonces" },
  { href: "/visites", label: "Visites" },
  { href: "/gestion", label: "Gestion" },
  { href: "/publier", label: "Publier" },
  { href: "/compte", label: "Compte" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-ivory/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <Mark className="h-9 w-8" />
          <span className="text-lg tracking-tight">Kin Deal</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative ${pathname.startsWith(link.href) ? "text-ink" : "text-ink/60 hover:text-ink"}`}
            >
              {link.label}
              {pathname.startsWith(link.href) ? (
                <motion.span
                  layoutId="nav-line"
                  className="absolute -bottom-1 left-0 h-px w-full bg-gold"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              ) : null}
            </Link>
          ))}
          <InstallButton />
        </nav>
        <button
          type="button"
          className="rounded-full border border-line px-3 py-1.5 text-sm md:hidden"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Fermer" : "Menu"}
        </button>
      </div>
      <AnimatePresence>
        {open ? (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-line md:hidden"
          >
            <div className="flex flex-col gap-3 px-5 py-4">
              {links.map((link) => (
                <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="text-lg">
                  {link.label}
                </Link>
              ))}
              <InstallButton />
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
