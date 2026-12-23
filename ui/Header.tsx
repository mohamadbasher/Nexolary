"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { LOCALE_COOKIE, LOCALE_NAMES, href, switchLocalePath, type Locale } from "@/lib/i18n";
import { DEMOS_VISIBLE } from "@/lib/features";
import { carryQuery } from "@/lib/market-client";
import type { Dict } from "@/content/types";
import type { IndustrySlug, ServiceSlug } from "@/content/catalog";
import { Logo } from "./Logo";
import {
  INDUSTRY_ICONS, IconArrow, IconCheck, IconChevronDown, IconClose, IconGlobe, IconMenu, SERVICE_ICONS,
} from "./icons";

type Item<S extends string> = { slug: S; title: string; desc: string };
/** Menu content, built on the server from the dictionary (titles and one-line descriptions). */
export type MegaMenu = {
  groups: { title: string; items: Item<ServiceSlug>[] }[];
  industries: Item<IndustrySlug>[];
};
type Props = { locale: Locale; nav: Dict["nav"]; cta: Dict["cta"]; menu: MegaMenu };
type MenuId = "services" | "industries";

/** Language order in the switcher (native names, no flags). */
const LANG_ORDER: Locale[] = ["he", "ar", "en"];
/** Desktop services menu: three columns, two numbered groups each (01–02, 03–04, 05–06). */
const SERVICE_COLUMNS = [[0, 1], [2, 3], [4, 5]];
const OPEN_DELAY = 70;
const SWITCH_DELAY = 90;
const CLOSE_DELAY = 220;

export default function Header({ locale, nav, cta, menu }: Props) {
  const pathname = usePathname() || `/${locale}`;
  const router = useRouter();
  const uid = useId();
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const triggerRefs = useRef<Partial<Record<MenuId, HTMLButtonElement | null>>>({});
  const panelRefs = useRef<Partial<Record<MenuId, HTMLDivElement | null>>>({});
  const langBtn = useRef<HTMLButtonElement>(null);
  const langMenu = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState<MenuId | null>(null);
  const [langOpen, setLangOpen] = useState(false);
  const [acc, setAcc] = useState<MenuId | null>(null);
  const openRef = useRef<MenuId | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const openedAt = useRef(0);
  const focusFirst = useRef(false);

  const home = href(locale);
  const under = (p: string) => pathname === href(locale, p) || pathname.startsWith(href(locale, p) + "/");
  const isHome = pathname === home || pathname === home + "/" || pathname === "/";
  const exact = (p: string) => pathname === href(locale, p);

  /* ---------- Sticky glass: one attribute, toggled past 24px (no React re-render on scroll) ---------- */
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const s = window.scrollY > 24 ? "true" : "false";
      if (el.dataset.scrolled !== s) el.dataset.scrolled = s;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  /* ---------- Sliding highlight: follows the pointer, rests on the open menu or the current section ---------- */
  const moveGlider = useCallback((el: HTMLElement | null) => {
    const n = navRef.current;
    if (!n) return;
    if (!el) { n.style.setProperty("--g-o", "0"); return; }
    n.style.setProperty("--g-x", `${el.offsetLeft}px`);
    n.style.setProperty("--g-w", `${el.offsetWidth}px`);
    n.style.setProperty("--g-o", "1");
  }, []);
  const restGlider = useCallback(() => {
    const id = openRef.current;
    moveGlider(id ? triggerRefs.current[id] ?? null : navRef.current?.querySelector<HTMLElement>(".nav-item[data-current]") ?? null);
  }, [moveGlider]);
  useLayoutEffect(() => {
    restGlider();
    window.addEventListener("resize", restGlider);
    document.fonts?.ready.then(restGlider);
    return () => window.removeEventListener("resize", restGlider);
  }, [pathname, restGlider]);

  useEffect(() => {
    openRef.current = open;
    if (!navRef.current?.matches(":hover")) restGlider();
    if (open && focusFirst.current) {
      focusFirst.current = false;
      panelRefs.current[open]?.querySelector<HTMLElement>("a")?.focus();
    }
  }, [open, restGlider]);

  /* ---------- Mega menus: hover intent + click, one open at a time ---------- */
  const clearTimer = () => { if (timer.current !== undefined) { window.clearTimeout(timer.current); timer.current = undefined; } };
  useEffect(() => clearTimer, []);
  const show = (id: MenuId | null) => { setLangOpen(false); setOpen(id); };

  const hoverOpen = (id: MenuId) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimer();
    if (openRef.current === id) return;
    timer.current = window.setTimeout(() => { openedAt.current = performance.now(); show(id); }, openRef.current ? SWITCH_DELAY : OPEN_DELAY);
  };
  const hoverClose = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimer();
    timer.current = window.setTimeout(() => setOpen(null), CLOSE_DELAY);
  };
  /** `at` is the click event's timeStamp (same clock as performance.now()). */
  const toggle = (id: MenuId, at: number) => {
    clearTimer();
    if (open === id) {
      // A click right after the hover opened it should not slam it shut.
      if (at - openedAt.current > 450) setOpen(null);
    } else {
      openedAt.current = 0;
      show(id);
    }
  };
  const onMenuKey = (id: MenuId) => (e: React.KeyboardEvent) => {
    const links = [...(panelRefs.current[id]?.querySelectorAll<HTMLElement>("a") ?? [])];
    const i = links.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (open !== id) { focusFirst.current = true; show(id); return; }
      links[i < 0 ? 0 : Math.min(i + 1, links.length - 1)]?.focus();
    } else if (e.key === "ArrowUp" && i >= 0) {
      e.preventDefault();
      if (i === 0) triggerRefs.current[id]?.focus(); else links[i - 1]?.focus();
    } else if (e.key === "Home" && i >= 0) { e.preventDefault(); links[0]?.focus(); }
    else if (e.key === "End" && i >= 0) { e.preventDefault(); links[links.length - 1]?.focus(); }
  };
  const onMenuBlur = (id: MenuId) => (e: React.FocusEvent<HTMLElement>) => {
    const to = e.relatedTarget as Node | null;
    if (to && !e.currentTarget.contains(to)) setOpen((o) => (o === id ? null : o));
  };

  // Escape and outside clicks close whichever dropdown is open.
  useEffect(() => {
    if (!open && !langOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (open) { const id = open; setOpen(null); if (navRef.current?.contains(document.activeElement)) triggerRefs.current[id]?.focus(); }
      if (langOpen) { setLangOpen(false); langBtn.current?.focus(); }
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (open && !navRef.current?.contains(t)) setOpen(null);
      if (langOpen && !langMenu.current?.contains(t) && !langBtn.current?.contains(t)) setLangOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [open, langOpen]);

  useEffect(() => {
    if (langOpen) langMenu.current?.querySelector<HTMLElement>('[aria-current="true"]')?.focus();
  }, [langOpen]);

  // Close everything on navigation: adjust state during render when the path changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(null);
    setLangOpen(false);
    setAcc(null);
  }
  useEffect(() => { drawerRef.current?.close(); }, [pathname]);

  /* ---------- Language ---------- */
  const onLangClick = (l: Locale) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    // Carry only allowlisted context ids (service/demo/industry) — never form contents.
    e.currentTarget.href = e.currentTarget.href.split("?")[0] + carryQuery(window.location.search) + window.location.hash;
    setLangOpen(false);
  };
  const langList = (
    <ul className="lang-list">
      {LANG_ORDER.map((l) => (
        <li key={l}>
          <a className="lang-opt" href={switchLocalePath(pathname, l)} hrefLang={l} lang={l}
            aria-current={l === locale ? "true" : undefined} onClick={onLangClick(l)}>
            <span>{LOCALE_NAMES[l]}</span>
            {l === locale && <IconCheck size={17} className="tick" />}
          </a>
        </li>
      ))}
    </ul>
  );

  /* ---------- Menu pieces ---------- */
  const close = () => setOpen(null);
  const megaLink = (path: string, title: string, desc: string, Icon: (p: { size?: number }) => React.ReactNode) => (
    <Link href={href(locale, path)} className="mega-link" aria-current={exact(path) ? "page" : undefined} onClick={close}>
      <span className="mi" aria-hidden="true"><Icon size={19} /></span>
      <span className="mt"><span className="t">{title}</span><span className="d">{desc}</span></span>
    </Link>
  );
  const servicesPanel = (
    <div className="mega-inner">
      <div className="mega-cols">
        {SERVICE_COLUMNS.map((col) => (
          <div className="mega-col" key={col[0]}>
            {col.map((gi) => {
              const g = menu.groups[gi];
              const gid = `${uid}-g${gi}`;
              return (
                <div className="mega-group" key={gi}>
                  <p className="mega-gh" id={gid}><span className="num">0{gi + 1}</span>{g.title}</p>
                  <ul aria-labelledby={gid}>
                    {g.items.map((s) => <li key={s.slug}>{megaLink(`/services/${s.slug}`, s.title, s.desc, SERVICE_ICONS[s.slug])}</li>)}
                  </ul>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="mega-foot">
        <Link href={href(locale, "/services")} className="mega-more" onClick={close}>{cta.allServices} <IconArrow className="arrow" size={16} /></Link>
        <Link href={href(locale, "/contact")} className="mega-more alt" onClick={close}>{cta.discuss} <IconArrow className="arrow" size={16} /></Link>
      </div>
    </div>
  );
  const industriesPanel = (
    <div className="mega-inner">
      <ul className="mega-ind">
        {menu.industries.map((i) => <li key={i.slug}>{megaLink(`/industries/${i.slug}`, i.title, i.desc, INDUSTRY_ICONS[i.slug])}</li>)}
        <li>
          <Link href={href(locale, "/industries")} className="mega-link mega-all" aria-current={exact("/industries") ? "page" : undefined} onClick={close}>
            <span className="mi" aria-hidden="true"><IconArrow size={19} className="arrow" /></span>
            <span className="mt"><span className="t">{cta.allIndustries}</span></span>
          </Link>
        </li>
      </ul>
    </div>
  );
  /** clickOpensPage: a mouse click goes to the section page (the hover already opens the menu). Touch and keyboard still toggle the menu; its footer links to the same page. */
  const megas: { id: MenuId; label: string; path: string; panel: React.ReactNode; wide: boolean; clickOpensPage: boolean }[] = [
    { id: "services", label: nav.services, path: "/services", panel: servicesPanel, wide: true, clickOpensPage: true },
    { id: "industries", label: nav.industries, path: "/industries", panel: industriesPanel, wide: false, clickOpensPage: true },
  ];
  const plain = (path: string, label: string, current: boolean, hidden = false) => hidden ? null : (
    <li>
      <Link href={href(locale, path)} className="nav-item" aria-current={current ? "page" : undefined} data-current={current || undefined}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") { clearTimer(); if (openRef.current) setOpen(null); } moveGlider(e.currentTarget); }}
        onFocus={(e) => moveGlider(e.currentTarget)}>
        {label}
      </Link>
    </li>
  );

  return (
    <header ref={headerRef} className={`site-header${open ? " menu-open" : ""}`}>
      <div className="bar">
        <Link href={home} className="brand" aria-label={nav.home}>
          <Logo height={40} priority />
        </Link>

        <nav className="nav-links" aria-label={nav.menu} ref={navRef} onMouseLeave={restGlider}>
          <span className="nav-glider" aria-hidden="true" />
          <ul className="nav-list">
            {plain("", nav.homeLink, isHome)}
            {megas.map((m) => {
              const pid = `${uid}-${m.id}`;
              const current = under(m.path);
              return (
                <li key={m.id} className="has-mega" onKeyDown={onMenuKey(m.id)} onBlur={onMenuBlur(m.id)}>
                  <button
                    ref={(el) => { triggerRefs.current[m.id] = el; }}
                    type="button" className="nav-item nav-trigger" aria-expanded={open === m.id} aria-controls={pid}
                    data-current={current || undefined}
                    onPointerEnter={(e) => { hoverOpen(m.id)(e); moveGlider(e.currentTarget); }}
                    onPointerLeave={hoverClose}
                    onFocus={(e) => moveGlider(e.currentTarget)}
                    onClick={(e) => {
                      if (m.clickOpensPage && (e.nativeEvent as PointerEvent).pointerType === "mouse") { clearTimer(); setOpen(null); router.push(href(locale, m.path)); return; }
                      toggle(m.id, e.timeStamp);
                    }}
                  >
                    {m.label}
                    <IconChevronDown size={15} className="chev" />
                  </button>
                  <div
                    ref={(el) => { panelRefs.current[m.id] = el; }}
                    id={pid} className={`mega${m.wide ? " mega-wide" : ""}`} data-open={open === m.id}
                    onPointerEnter={(e) => { if (e.pointerType === "mouse") clearTimer(); }}
                    onPointerLeave={hoverClose}
                  >
                    {m.panel}
                  </div>
                </li>
              );
            })}
            {plain("/demos", nav.demos, under("/demos"), !DEMOS_VISIBLE)}
            {plain("/about", nav.about, under("/about"))}
            {plain("/process", nav.process, under("/process"))}
          </ul>
        </nav>

        <div className="nav-actions">
          <div className="lang">
            <button
              ref={langBtn} type="button" className="lang-btn" aria-expanded={langOpen} aria-controls={`${uid}-lang`}
              aria-label={`${nav.language}: ${LOCALE_NAMES[locale]}`}
              onClick={() => { setOpen(null); setLangOpen((v) => !v); }}
            >
              <IconGlobe size={17} className="globe" />
              <span className="lang-name">{LOCALE_NAMES[locale]}</span>
              <IconChevronDown size={14} className="chev" />
            </button>
            <div ref={langMenu} id={`${uid}-lang`} className="lang-menu" data-open={langOpen} role="group" aria-label={nav.language}>
              {langList}
            </div>
          </div>
          <Link href={href(locale, "/contact")} className="btn btn-mint btn-sm nav-cta">{cta.discuss} <IconArrow className="arrow" size={16} /></Link>
          <button type="button" className="icon-btn menu-btn" aria-label={nav.menu} aria-haspopup="dialog" onClick={() => drawerRef.current?.showModal()}>
            <IconMenu />
          </button>
        </div>
      </div>

      <dialog ref={drawerRef} className="drawer" aria-label={nav.menu} onClick={(e) => { if (e.target === drawerRef.current) drawerRef.current?.close(); }}>
        <div className="drawer-inner">
          <div className="drawer-head">
            <Link href={home} className="brand" aria-label={nav.home} onClick={() => drawerRef.current?.close()}><Logo height={36} /></Link>
            <button type="button" className="icon-btn" aria-label={nav.close} onClick={() => drawerRef.current?.close()}><IconClose /></button>
          </div>
          <nav aria-label={nav.menu}>
            <ul className="drawer-list">
              <li><Link href={home} className="drawer-link" aria-current={isHome ? "page" : undefined} onClick={() => drawerRef.current?.close()}>{nav.homeLink}</Link></li>
              {megas.map((m) => {
                const aid = `${uid}-acc-${m.id}`;
                const isOpen = acc === m.id;
                return (
                  <li key={m.id} className="acc">
                    <button type="button" className="drawer-link acc-btn" aria-expanded={isOpen} aria-controls={aid}
                      data-current={under(m.path) || undefined} onClick={() => setAcc(isOpen ? null : m.id)}>
                      {m.label}
                      <IconChevronDown size={18} className="chev" />
                    </button>
                    <div id={aid} className="acc-panel" data-open={isOpen} inert={!isOpen}>
                      <div className="acc-clip">
                        <div className="acc-body">
                          <Link href={href(locale, m.path)} className="acc-all" onClick={() => drawerRef.current?.close()}>
                            {m.id === "services" ? cta.allServices : cta.allIndustries} <IconArrow className="arrow" size={16} />
                          </Link>
                          {m.id === "services"
                            ? menu.groups.map((g, gi) => (
                              <div key={gi} className="acc-group">
                                <p className="acc-gh" id={`${aid}-${gi}`}><span className="num">0{gi + 1}</span>{g.title}</p>
                                <ul aria-labelledby={`${aid}-${gi}`}>
                                  {g.items.map((s) => {
                                    const Icon = SERVICE_ICONS[s.slug];
                                    return (
                                      <li key={s.slug}>
                                        <Link href={href(locale, `/services/${s.slug}`)} className="acc-link" aria-current={exact(`/services/${s.slug}`) ? "page" : undefined} onClick={() => drawerRef.current?.close()}>
                                          <span className="mi" aria-hidden="true"><Icon size={17} /></span>{s.title}
                                        </Link>
                                      </li>
                                    );
                                  })}
                                </ul>
                              </div>
                            ))
                            : (
                              <ul>
                                {menu.industries.map((i) => {
                                  const Icon = INDUSTRY_ICONS[i.slug];
                                  return (
                                    <li key={i.slug}>
                                      <Link href={href(locale, `/industries/${i.slug}`)} className="acc-link" aria-current={exact(`/industries/${i.slug}`) ? "page" : undefined} onClick={() => drawerRef.current?.close()}>
                                        <span className="mi" aria-hidden="true"><Icon size={17} /></span>{i.title}
                                      </Link>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
              {[...(DEMOS_VISIBLE ? [["/demos", nav.demos]] : []), ["/about", nav.about], ["/process", nav.process], ["/contact", nav.contact]].map(([p, label]) => (
                <li key={p}><Link href={href(locale, p)} className="drawer-link" aria-current={under(p) ? "page" : undefined} onClick={() => drawerRef.current?.close()}>{label}</Link></li>
              ))}
            </ul>
          </nav>
          <div className="drawer-foot">
            <div className="drawer-lang" role="group" aria-label={nav.language}>
              <p className="drawer-lang-h"><IconGlobe size={15} /> {nav.language}</p>
              {langList}
            </div>
            <Link href={href(locale, "/contact")} className="btn btn-mint btn-block" onClick={() => drawerRef.current?.close()}>{cta.discuss}</Link>
          </div>
        </div>
      </dialog>
    </header>
  );
}
