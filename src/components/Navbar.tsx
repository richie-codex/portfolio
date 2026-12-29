"use client";

// Green navigation bar holding brand identity, auth controls, and orange hamburger menu with orange hover links
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Project" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

interface NavbarProps {
  brandName: string;
  authSlot: ReactNode;
}

export function Navbar({ brandName, authSlot }: NavbarProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#15803D] text-white shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Personal brand identity linking back to Home */}
        <Link
          href="/"
          className="text-base font-bold tracking-wide text-white transition hover:text-[#F97316] sm:text-lg"
          onClick={() => setMenuOpen(false)}
        >
          {brandName}
        </Link>

        {/* Auth actions + Orange hamburger menu button holding Home, About, Project, Blog, Contact */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:block">{authSlot}</div>

          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md bg-[#F97316] p-2.5 text-white transition duration-200 hover:bg-[#EA580C] focus:outline-none focus:ring-2 focus:ring-white"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Hamburger drawer holding Home, About, Project, Blog, Contact with orange hover highlight */}
      {menuOpen && (
        <div className="animate-menu border-t border-white/15 bg-[#15803D] px-4 pb-5 pt-3">
          <nav
            aria-label="Hamburger navigation"
            className="mx-auto flex max-w-6xl flex-col gap-1.5 sm:px-2"
          >
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-md px-3.5 py-2.5 text-sm font-semibold transition-colors duration-150 hover:bg-[#F97316] hover:text-white ${
                    isActive
                      ? "bg-[#F97316] text-white"
                      : "text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mx-auto mt-4 max-w-6xl border-t border-white/15 pt-3 sm:hidden">
            {authSlot}
          </div>
        </div>
      )}
    </header>
  );
}
