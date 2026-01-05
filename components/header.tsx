"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { Link } from "@/i18n/navigation";
import { Menu, X, LayoutDashboard, User } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { LanguageSwitcher } from "./language-switcher";
import { SearchBar } from "./search-bar";
import { AuthButton } from "./auth-button";
import { UserRole, hasRole } from "@/lib/auth/roles";

// Navigation structure matching VCS website
const navigationStructure = {
  dieVcs: {
    title: "ÜBER DIE VCS",
    items: [
      { href: "/vorstand", label: "Vorstand" },
      { href: "/ehemalige-vorstaende", label: "Ehemalige Vorstände" },
      { href: "/safety", label: "Safety-Verantwortliche" },
      { href: "/rechtssammlung", label: "Rechtssammlung" },
      { href: "/verhaltenskodex", label: "Verhaltenskodex" },
      { href: "/wiki", label: "VCS-Wiki" },
    ],
  },
  events: {
    title: "EVENTS",
    items: [
      { href: "/events", label: "Eventkalender" },
      { href: "/helfen", label: "Helfen" },
    ],
  },
  hochschulpolitik: {
    title: "HOCHSCHULPOLITIK",
    items: [
      { href: "/semestersprechende", label: "Semestersprechende" },
      { href: "/hopo", label: "HoPo-Delegierte und Gremien" },
      { href: "/hopoko", label: "HoPoKo" },
    ],
  },
  exsikkator: {
    title: "EXSIKKATOR",
    items: [
      { href: "/exsikkator", label: "Aktuelle Ausgaben" },
      { href: "/exsikkator/archiv", label: "Archiv" },
      { href: "/reko", label: "ReKo" },
    ],
  },
  bamk: {
    title: "BAMK",
    items: [
      { href: "/pruefungssammlung", label: "Prüfungssammlung" },
      { href: "/pruefungsvorbereitung", label: "Prüfungsvorbereitungskurs" },
      { href: "/forschungsgruppen", label: "Forschungsgruppen Info Event" },
      { href: "/wahlfach", label: "Wahlfach Info Event" },
      { href: "/buecherboerse", label: "Bücherbörse" },
      { href: "/pruefungsprotokoll", label: "Prüfungsprotokolltemplate" },
      { href: "/marco-ponts", label: "Marco Ponts Teaching Award" },
      { href: "/bamko", label: "BAMKo" },
    ],
  },
  karriere: {
    title: "KARRIERE",
    items: [
      { href: "/chemconnect", label: "Chemconnect" },
      { href: "/sirop", label: "SiROP" },
      { href: "/chemtogether", label: "Chemtogether" },
    ],
  },
  erstiEcke: {
    title: "ERSTI-ECKE",
    items: [
      { href: "/studium", label: "Das Studium" },
      { href: "/administratives", label: "Administratives" },
      { href: "/wohnen", label: "Wohnen" },
      { href: "/ersti-wochenende", label: "Ersti-Wochenende" },
      { href: "/schnupperstudium", label: "Schnupperstudium" },
    ],
  },
};

export function Header() {
  const t = useTranslations("navigation");
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const role = (session?.user?.role as UserRole) ?? "guest";
  const canAccessDashboard = hasRole(role, "editor");

  const mainNavLinks = [
    { href: "/die-vcs", label: "Die VCS" },
    { href: "/events", label: "Events" },
    { href: "/kommissionen", label: "Kommissionen" },
    { href: "/pruefungssammlung", label: "Prüfungssammlung" },
  ];

  return (
    <>
      <header className="header">
        <div className="header-container">
          {/* Left: Logo */}
          <Link href="/" className="header-logo">
            <span className="logo-text">VCS</span>
          </Link>

          {/* Center: Main Nav Items + Burger */}
          <div className={`header-center ${searchOpen ? 'search-active' : ''}`}>
            <nav className="header-nav desktop-nav">
              {mainNavLinks.map((link) => (
                <Link key={link.href} href={link.href} className="nav-link">
                  {link.label}
                </Link>
              ))}
            </nav>

            <button
              className="menu-toggle"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={t("menu")}
              title={t("menu")}
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Right: Icons */}
          <div className="header-controls">
            <SearchBar isOpen={searchOpen} onOpenChange={setSearchOpen} />
            <LanguageSwitcher />
            <ThemeToggle />
            {session && (
              <Link href="/profile" className="header-icon-btn" title={t("profile")}>
                <User size={20} />
              </Link>
            )}
            {session && canAccessDashboard && (
              <Link href="/dashboard" className="header-icon-btn" title={t("dashboard")}>
                <LayoutDashboard size={20} />
              </Link>
            )}
            <AuthButton />
          </div>
        </div>
      </header>

      {/* Mega Menu */}
      <div className={`mega-menu ${menuOpen ? 'open' : ''}`}>
        <div className="mega-menu-container">
            <div className="mega-menu-grid">
              {/* Column 1 */}
              <div className="mega-menu-column">
                <div className="mega-menu-card">
                  <h3 className="mega-menu-title">{navigationStructure.dieVcs.title}</h3>
                  <nav className="mega-menu-nav">
                    {navigationStructure.dieVcs.items.map((item) => (
                      <Link 
                        key={item.href} 
                        href={item.href} 
                        className="mega-menu-link"
                        onClick={() => setMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </nav>
                </div>
                <div className="mega-menu-card">
                  <h3 className="mega-menu-title">{navigationStructure.events.title}</h3>
                  <nav className="mega-menu-nav">
                    {navigationStructure.events.items.map((item) => (
                      <Link 
                        key={item.href} 
                        href={item.href} 
                        className="mega-menu-link"
                        onClick={() => setMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </nav>
                </div>
              </div>

              {/* Column 2 */}
              <div className="mega-menu-column">
                <div className="mega-menu-card">
                  <h3 className="mega-menu-title">{navigationStructure.hochschulpolitik.title}</h3>
                  <nav className="mega-menu-nav">
                    {navigationStructure.hochschulpolitik.items.map((item) => (
                      <Link 
                        key={item.href} 
                        href={item.href} 
                        className="mega-menu-link"
                        onClick={() => setMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </nav>
                </div>
                <div className="mega-menu-card">
                  <h3 className="mega-menu-title">{navigationStructure.exsikkator.title}</h3>
                  <nav className="mega-menu-nav">
                    {navigationStructure.exsikkator.items.map((item) => (
                      <Link 
                        key={item.href} 
                        href={item.href} 
                        className="mega-menu-link"
                        onClick={() => setMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </nav>
                </div>
              </div>

              {/* Column 3 */}
              <div className="mega-menu-column">
                <div className="mega-menu-card">
                  <h3 className="mega-menu-title">{navigationStructure.bamk.title}</h3>
                  <nav className="mega-menu-nav">
                    {navigationStructure.bamk.items.map((item) => (
                      <Link 
                        key={item.href} 
                        href={item.href} 
                        className="mega-menu-link"
                        onClick={() => setMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </nav>
                </div>
              </div>

              {/* Column 4 */}
              <div className="mega-menu-column">
                <div className="mega-menu-card">
                  <h3 className="mega-menu-title">{navigationStructure.karriere.title}</h3>
                  <nav className="mega-menu-nav">
                    {navigationStructure.karriere.items.map((item) => (
                      <Link 
                        key={item.href} 
                        href={item.href} 
                        className="mega-menu-link"
                        onClick={() => setMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </nav>
                </div>
                <div className="mega-menu-card">
                  <h3 className="mega-menu-title">{navigationStructure.erstiEcke.title}</h3>
                  <nav className="mega-menu-nav">
                    {navigationStructure.erstiEcke.items.map((item) => (
                      <Link 
                        key={item.href} 
                        href={item.href} 
                        className="mega-menu-link"
                        onClick={() => setMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </nav>
                </div>
              </div>
            </div>
          </div>
        </div>
    </>
  );
}
