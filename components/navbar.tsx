"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ThemeToggle } from "@/components/theme-toggle"
import { openProductShowcasePopup } from "@/components/product-showcase-popup"
import {
  ArrowRight,
  ArrowUpRight,
  Brain,
  ChevronDown,
  Cloud,
  Code2,
  Globe,
  Menu,
  Receipt,
  ShoppingCart,
  Smartphone,
  Users,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { mergeSiteSectionsConfig } from "@/lib/site-sections"
import { useCmsData } from "@/lib/use-cms"
import logo from "@/public/logo.png"

const serviceMenuItems = [
  { href: "/services#ai", label: "AI Services", description: "Agents, LLMs & automation", icon: Brain },
  { href: "/services#software-development", label: "Software Development", description: "Custom enterprise & SaaS", icon: Code2 },
  { href: "/services#app-development", label: "App Development", description: "iOS, Android & Flutter", icon: Smartphone },
  { href: "/services#cloud-services", label: "Cloud Services", description: "AWS, GCP & DevOps", icon: Cloud },
  { href: "/services#web", label: "Web Platforms", description: "Next.js, APIs & CMS", icon: Globe },
  { href: "/services#ecommerce", label: "E-commerce", description: "Stores & seller tools", icon: ShoppingCart },
]

const baseProductMenuItems = [
  { key: "nexapos" as const, href: "/products", label: "NexaPOS", description: "Smart Point of Sale System", icon: Receipt },
  { key: "nexahrms" as const, href: "/products/nexahrms", label: "NexaHRMS", description: "Human Resource & Workforce Management", icon: Users },
]

export function Navbar() {
  const pathname = usePathname()
  const { data } = useCmsData()
  const headerCfg = mergeSiteSectionsConfig(data.siteSections).header
  const [isOpen, setIsOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<"services" | "products" | null>(null)
  const [isScrolled, setIsScrolled] = useState(false)

  const productMenuItems = baseProductMenuItems.filter((item) =>
    item.key === "nexapos" ? headerCfg.showNexaPos !== false : headerCfg.showNexaHrms !== false,
  )

  const navItems: Array<{
    href: string
    label: string
    dropdownKey?: "services" | "products"
  }> = [
    ...(headerCfg.showHome !== false ? [{ href: "/", label: headerCfg.homeLabel || "Home" }] : []),
    ...(headerCfg.showAbout !== false ? [{ href: "/about", label: headerCfg.aboutLabel || "About" }] : []),
    ...(headerCfg.showServices !== false
      ? [{ href: "/services", label: headerCfg.servicesLabel || "Services", dropdownKey: "services" as const }]
      : []),
    ...(headerCfg.showProducts !== false
      ? [
          {
            href: "/products",
            label: headerCfg.productsLabel || "Products",
            ...(productMenuItems.length > 0 || headerCfg.showExploreProductsPopup !== false
              ? { dropdownKey: "products" as const }
              : {}),
          },
        ]
      : []),
    ...(headerCfg.showPortfolio !== false
      ? [{ href: "/portfolio", label: headerCfg.portfolioLabel || "Portfolio" }]
      : []),
    ...(headerCfg.showCareers !== false
      ? [{ href: "/careers", label: headerCfg.careersLabel || "Careers" }]
      : []),
  ]

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Close menus on route change
  useEffect(() => {
    setIsOpen(false)
    setOpenDropdown(null)
  }, [pathname])

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/"
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  const linkClass = (active: boolean) =>
    cn(
      "relative inline-flex items-center gap-1 px-4 py-2 text-[15px] font-medium transition-colors duration-200",
      active
        ? "text-teal-700 dark:text-cyan-400"
        : "text-slate-800 hover:text-teal-700 dark:text-slate-200 dark:hover:text-teal-300",
    )

  const gradientBtn =
    "bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 hover:from-brand-950 hover:via-teal-800 hover:to-cyan-700 text-white"

  const circleBtn =
    "relative z-10 flex items-center justify-center rounded-full border border-white/60 bg-white/40 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:border-white/15 dark:bg-white/10 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]"

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-5 pt-3 sm:pt-4">
      {/* Liquid glass pill */}
      <nav
        className={cn(
          "relative mx-auto flex h-[60px] sm:h-[64px] max-w-[1800px] items-center justify-between rounded-full px-3 sm:px-4",
          "border backdrop-blur-2xl backdrop-saturate-200 transition-all duration-300",
          isScrolled
            ? "bg-white/55 border-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-1px_0_rgba(255,255,255,0.25),0_10px_40px_rgba(13,148,136,0.18)] dark:bg-white/[0.07] dark:border-white/20 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.25),inset_0_-1px_0_rgba(255,255,255,0.05),0_10px_40px_rgba(0,0,0,0.45)]"
            : "bg-white/35 border-white/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),inset_0_-1px_0_rgba(255,255,255,0.2),0_8px_32px_rgba(13,148,136,0.12)] dark:bg-white/[0.05] dark:border-white/15 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.2),inset_0_-1px_0_rgba(255,255,255,0.05),0_8px_32px_rgba(0,0,0,0.35)]",
        )}
      >
        {/* Glass sheen (top highlight) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-b from-white/50 via-white/10 to-transparent dark:from-white/15 dark:via-white/[0.03]"
        />
        {/* Soft color tint, gives the liquid look */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-r from-teal-500/10 via-transparent to-cyan-500/10"
        />

        {/* Logo */}
        <Link href="/" className="group relative z-10 flex shrink-0 items-center gap-2.5 pl-1">
          <img
            src={logo.src}
            alt="Nexapath Technologies Logo"
            width={40}
            height={40}
            decoding="async"
            className="h-10 w-10 rounded-full object-cover ring-1 ring-cyan-400/40 shadow-[0_0_16px_rgba(20,184,166,0.3)] transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_0_22px_rgba(6,182,212,0.5)] dark:ring-cyan-400/35"
          />
          <span className="hidden sm:flex flex-col leading-tight font-bold">
            <span className="bg-gradient-to-r from-brand-950 via-teal-700 to-cyan-600 bg-clip-text text-lg tracking-tight text-transparent dark:from-white dark:via-teal-200 dark:to-cyan-400">
              Nexapath
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-teal-700 dark:text-teal-300/85">
              Technologies
            </span>
          </span>
        </Link>

        {/* Centered links (desktop) */}
        <div className="absolute left-1/2 z-10 hidden -translate-x-1/2 items-center lg:flex">
          {navItems.map((item) => {
            const active = isActive(item.href)

            if (item.dropdownKey) {
              const dropdownKey = item.dropdownKey
              const isDropdownOpen = openDropdown === dropdownKey
              const isProducts = dropdownKey === "products"
              const itemsList = isProducts ? productMenuItems : serviceMenuItems

              return (
                <div
                  key={item.href}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(dropdownKey)}
                  onMouseLeave={() => setOpenDropdown((curr) => (curr === dropdownKey ? null : curr))}
                >
                  <Link href={item.href} className={linkClass(active)}>
                    {item.label}
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform duration-200",
                        isDropdownOpen && "rotate-180",
                      )}
                    />
                  </Link>

                  {/* Dropdown */}
                  {isDropdownOpen && (
                    <div
                      className={cn(
                        "absolute left-1/2 top-full z-50 -translate-x-1/2 pt-5",
                        isProducts ? "w-[26rem]" : "w-[34rem]",
                      )}
                    >
                      <div className="rounded-3xl border border-white/70 bg-white/85 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_20px_60px_rgba(13,148,136,0.2)] backdrop-blur-2xl backdrop-saturate-200 dark:border-white/15 dark:bg-brand-950/85 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_20px_60px_rgba(0,0,0,0.5)]">
                        <div className={cn("grid gap-1.5", isProducts ? "grid-cols-1" : "grid-cols-2")}>
                          {itemsList.map((menuItem) => (
                            <Link
                              key={menuItem.href}
                              href={menuItem.href}
                              onClick={() => setOpenDropdown(null)}
                              className="group/srv flex items-start gap-3 rounded-2xl p-2.5 transition-colors hover:bg-teal-50/90 dark:hover:bg-white/[0.07]"
                            >
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-600 to-cyan-500 text-white shadow-sm transition-transform duration-200 group-hover/srv:scale-110">
                                <menuItem.icon className="h-4 w-4" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-brand-950 transition-colors group-hover/srv:text-teal-700 dark:text-white dark:group-hover/srv:text-cyan-300">
                                  {menuItem.label}
                                </p>
                                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                  {menuItem.description}
                                </p>
                              </div>
                            </Link>
                          ))}
                        </div>

                        <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-100 px-2 pt-2.5 dark:border-white/10">
                          {isProducts ? (
                            headerCfg.showExploreProductsPopup !== false ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenDropdown(null)
                                  openProductShowcasePopup("Navbar Explore Our Products")
                                }}
                                className="inline-flex items-center text-xs font-bold text-teal-700 transition-colors hover:text-cyan-600 dark:text-cyan-300"
                              >
                                Explore Our Products
                              </button>
                            ) : (
                              <span className="text-xs text-slate-500 dark:text-slate-400">
                                Software by Nexapath Technologies
                              </span>
                            )
                          ) : (
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              End-to-end engineering from discovery to scale
                            </span>
                          )}
                          <Link
                            href={isProducts ? "/products#new-pos-features" : "/services"}
                            onClick={() => setOpenDropdown(null)}
                            className="inline-flex items-center text-xs font-bold text-teal-700 transition-colors hover:text-cyan-600 dark:text-teal-300"
                          >
                            {isProducts ? "New POS Features" : "All Services"}
                            <ArrowRight className="ml-1 h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            }

            return (
              <Link key={item.href} href={item.href} className={linkClass(active)}>
                {item.label}
              </Link>
            )
          })}
        </div>

        {/* Right controls (desktop) */}
        <div className="relative z-10 hidden shrink-0 items-center gap-2.5 lg:flex">
          <div className={cn(circleBtn, "h-11 w-11")}>
            <ThemeToggle />
          </div>
          {headerCfg.showContactButton !== false && (
            <Link
              href="/contact"
              className={cn(
                "group inline-flex h-11 items-center gap-1.5 rounded-full px-6 text-[15px] font-semibold shadow-md shadow-teal-600/25 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/30",
                gradientBtn,
              )}
            >
              {headerCfg.contactLabel || "Contact"}
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>

        {/* Mobile controls */}
        <div className="relative z-10 flex items-center gap-2 lg:hidden">
          <div className={cn(circleBtn, "h-10 w-10")}>
            <ThemeToggle />
          </div>
          <button
            type="button"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            onClick={() => setIsOpen(!isOpen)}
            className={cn(circleBtn, "h-10 w-10 text-brand-950 dark:text-white")}
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile & tablet drawer */}
      {isOpen && (
        <div className="mx-auto mt-2 max-h-[calc(100vh-6rem)] max-w-[1800px] overflow-y-auto rounded-3xl border border-white/70 bg-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_20px_60px_rgba(13,148,136,0.2)] backdrop-blur-2xl backdrop-saturate-200 animate-hero-enter dark:border-white/15 dark:bg-brand-950/80 lg:hidden">
          <div className="space-y-1 p-4">
            {navItems.map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-2xl px-4 py-3 text-[15px] font-medium transition-colors",
                    active
                      ? "bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-cyan-400"
                      : "text-slate-800 hover:bg-teal-50 dark:text-slate-200 dark:hover:bg-white/10",
                  )}
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-4 w-4 opacity-50" />
                </Link>
              )
            })}

            {/* Products submenu */}
            {headerCfg.showProducts !== false &&
              (productMenuItems.length > 0 || headerCfg.showExploreProductsPopup !== false) && (
              <div className="mt-3 border-t border-slate-100 pt-3 dark:border-white/10">
                <p className="mb-2 px-2 text-[11px] font-bold uppercase tracking-widest text-teal-700 dark:text-teal-300">
                  Our Products
                </p>
                {productMenuItems.length > 0 && (
                  <div className="grid grid-cols-1 gap-1.5 px-1">
                    {productMenuItems.map((prod) => (
                      <Link
                        key={prod.href}
                        href={prod.href}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-3 rounded-2xl border border-teal-200/70 bg-teal-50/80 px-3 py-2.5 text-xs transition-colors hover:border-cyan-300 dark:border-teal-400/20 dark:bg-white/5"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-600 to-cyan-500 text-white">
                          <prod.icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-brand-950 dark:text-white">{prod.label}</p>
                          <p className="truncate text-[11px] text-slate-600 dark:text-slate-300">
                            {prod.description}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
                {headerCfg.showExploreProductsPopup !== false && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false)
                      openProductShowcasePopup("Mobile Menu Explore Our Products")
                    }}
                    className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-full border border-teal-300/80 bg-white/90 px-4 py-2 text-xs font-bold text-teal-800 transition-colors hover:bg-teal-50 dark:border-cyan-400/25 dark:bg-brand-900/60 dark:text-cyan-300"
                  >
                    Explore Our Products (Quick Demo)
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}

            {/* Quick services */}
            {headerCfg.showServices !== false && (
              <div className="mt-3 border-t border-slate-100 pt-3 dark:border-white/10">
                <p className="mb-2 px-2 text-[11px] font-bold uppercase tracking-widest text-teal-700 dark:text-teal-300">
                  Core Services
                </p>
                <div className="flex flex-wrap gap-1.5 px-1">
                  {serviceMenuItems.map((srv) => (
                    <Link
                      key={srv.href}
                      href={srv.href}
                      onClick={() => setIsOpen(false)}
                      className="rounded-full border border-teal-200/70 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 transition-colors hover:border-cyan-300 hover:text-cyan-700 dark:border-teal-400/20 dark:bg-white/5 dark:text-teal-200"
                    >
                      {srv.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {headerCfg.showContactButton !== false && (
              <div className="pt-3">
                <Link
                  href="/contact"
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex h-12 w-full items-center justify-center gap-1.5 rounded-full font-semibold shadow-md",
                    gradientBtn,
                  )}
                >
                  {headerCfg.contactLabel || "Contact"}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}