"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "@/components/brand/Logo";
import { useShop } from "@/components/providers/ShopProvider";
import {
  SearchIcon,
  UserIcon,
  HeartIcon,
  BagIcon,
  CloseIcon,
  MenuIcon,
  ChevronDownIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";
import type { CategoryNode } from "@/lib/catalog";

type NavProps = {
  trees: CategoryNode[];
  announcement: string;
  whatsapp: string;
  loggedIn: boolean;
};

const staticLinks = [
  { href: "/heritage-edit", label: "The Heritage Edit" },
  { href: "/about", label: "About Mehr" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ trees, announcement, whatsapp, loggedIn }: NavProps) {
  const { count, setBagOpen, setSearchOpen, wishlist } = useShop();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const sarees = trees.find((t) => t.slug === "sarees");
  const home = trees.find((t) => t.slug === "home-furnishings");

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="relative z-50">
      <div className="bg-forest text-ivory/85">
        <div className="mx-auto max-w-site px-4 md:px-8">
          <div className="flex h-9 items-center justify-center text-center">
            <p className="text-[9.5px] md:text-[10px] uppercase tracking-[0.22em] truncate">
              {announcement}
            </p>
          </div>
        </div>
      </div>

      <div
        className={`sticky top-0 z-40 border-b transition-all duration-500 ${
          scrolled
            ? "border-line/80 bg-ivory/95 backdrop-blur-md"
            : "border-transparent bg-ivory"
        }`}
      >
        <div className="relative mx-auto flex max-w-site items-center justify-between px-4 py-3 md:px-8 md:py-4">
          <div className="flex items-center gap-2 md:hidden">
            <button
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="p-1.5 -ml-1.5"
            >
              <MenuIcon size={20} />
            </button>
          </div>

          <div className="hidden flex-1 items-center gap-7 md:flex">
            <nav aria-label="Main" className="flex items-center gap-7">
              <Link
                href="/"
                className="link-underline text-[10.5px] uppercase tracking-[0.2em] py-2"
                data-active={pathname === "/"}
              >
                Home
              </Link>
              {[sarees, home].map(
                (tree) =>
                  tree && (
                    <div
                      key={tree.slug}
                      className="relative"
                      onMouseEnter={() => setOpenMenu(tree.slug)}
                      onMouseLeave={() => setOpenMenu(null)}
                    >
                      <Link
                        href={`/${tree.slug}`}
                        className="flex items-center gap-1.5 py-2 text-[10.5px] uppercase tracking-[0.2em] link-underline"
                        data-active={isActive(`/${tree.slug}`)}
                        aria-expanded={openMenu === tree.slug}
                      >
                        {tree.name}
                        <ChevronDownIcon
                          size={12}
                          className={`transition-transform duration-300 ${
                            openMenu === tree.slug ? "rotate-180" : ""
                          }`}
                        />
                      </Link>
                    </div>
                  ),
              )}
              {staticLinks.slice(0, 2).map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="link-underline py-2 text-[10.5px] uppercase tracking-[0.2em]"
                  data-active={isActive(l.href)}
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="absolute left-1/2 -translate-x-1/2">
            <Logo />
          </div>

          <div className="flex items-center justify-end gap-3 md:flex-1 md:gap-5">
            <Link href="/contact" className="hidden text-[10.5px] uppercase tracking-[0.2em] link-underline md:inline">
              Contact
            </Link>
            <button
              aria-label="Search"
              onClick={() => setSearchOpen(true)}
              className="p-1 transition-colors hover:text-burgundy"
            >
              <SearchIcon size={19} />
            </button>
            <Link
              href={loggedIn ? "/account" : "/login"}
              aria-label="Account"
              className="hidden p-1 transition-colors hover:text-burgundy sm:block"
            >
              <UserIcon size={19} />
            </Link>
            <Link
              href="/wishlist"
              aria-label={`Wishlist (${wishlist.length})`}
              className="relative hidden p-1 transition-colors hover:text-burgundy sm:block"
            >
              <HeartIcon size={19} />
              {wishlist.length > 0 && (
                <span className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] text-ivory">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <button
              aria-label={`Shopping bag (${count})`}
              onClick={() => setBagOpen(true)}
              className="relative p-1 transition-colors hover:text-burgundy"
            >
              <BagIcon size={19} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-burgundy px-1 text-[9px] text-ivory"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {openMenu && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={() => setOpenMenu(openMenu)}
              onMouseLeave={() => setOpenMenu(null)}
              className="absolute left-0 right-0 top-full hidden border-b border-line bg-ivory shadow-[0_30px_60px_-40px_rgba(41,39,36,0.4)] md:block"
            >
              <MegaMenu tree={openMenu === "sarees" ? sarees : home} onClose={() => setOpenMenu(null)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <MobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        trees={trees}
        loggedIn={loggedIn}
        whatsapp={whatsapp}
      />
    </header>
  );
}

function MegaMenu({ tree, onClose }: { tree?: CategoryNode; onClose: () => void }) {
  if (!tree) return null;
  const image = tree.children[0]?.cardImage || tree.cardImage;
  return (
    <div className="mx-auto grid max-w-site grid-cols-12 gap-10 px-8 py-10">
      <div className="col-span-3">
        <p className="eyebrow text-gold">{tree.tagline}</p>
        <p className="mt-4 font-serif text-2xl leading-snug text-ink">{tree.name}</p>
        <p className="mt-3 text-[12.5px] leading-relaxed text-muted">{tree.intro}</p>
        <Link
          href={`/${tree.slug}`}
          onClick={onClose}
          className="mt-5 inline-block border-b border-ink pb-1 text-[10px] uppercase tracking-[0.22em]"
        >
          View all {tree.name}
        </Link>
      </div>
      <div className="col-span-5 grid grid-cols-2 gap-x-8 gap-y-2 content-start">
        {tree.children.map((child) => (
          <Link
            key={child.slug}
            href={`/${child.slug}`}
            onClick={onClose}
            className="group flex items-baseline justify-between border-b border-line/60 py-2.5 text-[12.5px] text-ink/85 transition-colors hover:text-burgundy"
          >
            <span>{child.name}</span>
            <span className="text-[9px] uppercase tracking-[0.18em] text-muted opacity-0 transition-opacity group-hover:opacity-100">
              Shop
            </span>
          </Link>
        ))}
      </div>
      <div className="col-span-4">
        <Link
          href={`/${tree.slug}`}
          onClick={onClose}
          className="group relative block aspect-[4/3] overflow-hidden img-zoom"
          data-cursor="view"
        >
          <Image
            src={image}
            alt={tree.name}
            fill
            sizes="(max-width: 1024px) 40vw, 30vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 text-ivory">
            <p className="eyebrow opacity-80">Featured</p>
            <p className="mt-1 font-serif text-xl">{tree.name}</p>
          </div>
        </Link>
      </div>
    </div>
  );
}

function MobileMenu({
  open,
  onClose,
  trees,
  loggedIn,
  whatsapp,
}: {
  open: boolean;
  onClose: () => void;
  trees: CategoryNode[];
  loggedIn: boolean;
  whatsapp: string;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] bg-ivory md:hidden"
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-4">
            <Logo size="sm" />
            <button onClick={onClose} aria-label="Close menu" className="p-2 -mr-2">
              <CloseIcon size={22} />
            </button>
          </div>
          <nav className="h-[calc(100vh-8rem)] overflow-y-auto px-5 py-6" aria-label="Mobile">
            <Link href="/" onClick={onClose} className="block border-b border-line py-4 font-serif text-2xl">
              Home
            </Link>
            {trees.map((tree) => (
              <div key={tree.slug} className="border-b border-line">
                <div className="flex items-center justify-between py-4">
                  <Link href={`/${tree.slug}`} onClick={onClose} className="font-serif text-2xl">
                    {tree.name}
                  </Link>
                  <button
                    aria-label={`Show ${tree.name} categories`}
                    onClick={() => setExpanded(expanded === tree.slug ? null : tree.slug)}
                    className="p-2"
                  >
                    <ChevronDownIcon
                      size={18}
                      className={`transition-transform ${expanded === tree.slug ? "rotate-180" : ""}`}
                    />
                  </button>
                </div>
                <AnimatePresence initial={false}>
                  {expanded === tree.slug && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <ul className="pb-4 pl-1">
                        {tree.children.map((c) => (
                          <li key={c.slug}>
                            <Link
                              href={`/${c.slug}`}
                              onClick={onClose}
                              className="block py-2.5 text-[13px] text-muted"
                            >
                              {c.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
            {staticLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={onClose}
                className="block border-b border-line py-4 font-serif text-2xl"
              >
                {l.label}
              </Link>
            ))}
            <Link href={loggedIn ? "/account" : "/login"} onClick={onClose} className="block border-b border-line py-4 font-serif text-2xl">
              {loggedIn ? "My Account" : "Sign In"}
            </Link>
            <Link href="/wishlist" onClick={onClose} className="block border-b border-line py-4 font-serif text-2xl">
              Wishlist
            </Link>
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex items-center justify-center gap-2 border border-forest py-3.5 text-[10px] uppercase tracking-[0.24em] text-forest"
            >
              <WhatsAppIcon size={16} /> Order on WhatsApp
            </a>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
