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
    <header className="border-b border-ink/15 bg-ivory">
      <div className="mx-auto flex max-w-6xl items-end justify-between gap-4 px-5 pb-3 pt-4">
        <Link href="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <Mark className="h-10 w-9" />
          <span>
            <span className="block font-serif text-[1.65rem] leading-none tracking-tight">Kin Deal</span>
            <span className="mt-1 block text-xs text-ink/55">Kinshasa</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-5 pb-1 md:flex">
          {links.map((link) => {
            const current = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={current ? "text-ink underline decoration-gold decoration-1 underline-offset-4" : "text-ink/65 hover:text-ink"}
              >
                {link.label}
              </Link>
            );
          })}
          <InstallButton />
        </nav>
        <button
          type="button"
          className="btn-quiet md:hidden"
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
            transition={{ duration: 0.22 }}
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
