"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { EVENT, NAV } from "@/lib/event";
import { ApplyButton } from "./apply/apply-button";
import { BeaconMark, DiscordIcon } from "./ui/beacon-mark";
import { OutArrow } from "./ui/button";

/** Sections that light up a nav item while they fill the middle of the screen. */
const SECTION_TO_NAV: Record<string, string> = {
  about: "#about",
  schedule: "#schedule",
  judges: "#judges",
  sponsors: "#sponsors",
  faq: "#faq",
};

type Props = {
  /** On the home page links are in-page anchors; elsewhere they go home first. */
  home?: boolean;
  /** Hide the Apply button where it would point at the page itself. */
  showApply?: boolean;
  /** For a page that opens on a full-screen scene: it runs up under the
      header, which stays clear until the scene has passed. */
  overlay?: boolean;
};

/**
 * The sticky header: links, with Donate, Discord and Apply at the right. The phone menu is a
 * native <details> disclosure, so it opens and closes even before (or
 * without) JavaScript; script only adds the niceties: Escape, a click
 * outside, or following a link closes it.
 */
export function SiteHeader({ home = true, showApply = true, overlay = false }: Props) {
  const menu = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const discord = EVENT.social.discord;
  const href = (anchor: string) => (home ? anchor : `/${anchor}`);
  const clear = overlay && !scrolled && !open;

  const closeMenu = useCallback((returnFocus: boolean) => {
    const details = menu.current;
    if (!details?.open) return;
    details.open = false;
    if (returnFocus) details.querySelector("summary")?.focus();
  }, []);

  /* Clear over the opening scene, solid once the page has moved past it. */
  useEffect(() => {
    const onScroll = () => {
      /* data-scene: how many screens before its end the scene turns bright. */
      const scene = document.querySelector<HTMLElement>("[data-scene]");
      setScrolled(
        scene ? scene.getBoundingClientRect().bottom < Number(scene.dataset.scene) * window.innerHeight : window.scrollY > 8,
      );
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* While the menu is open: Escape, a click outside it, or growing to the
     desktop layout closes it. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu(true);
    };
    const onPointer = (e: PointerEvent) => {
      if (menu.current && !menu.current.contains(e.target as Node)) closeMenu(false);
    };
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => wide.matches && closeMenu(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    wide.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      wide.removeEventListener("change", onWide);
    };
  }, [open, closeMenu]);

  /* Mark the nav item for the section filling the middle of the screen. */
  useEffect(() => {
    if (!home) return;
    const nodes = Object.keys(SECTION_TO_NAV)
      .map((id) => document.getElementById(id))
      .filter((n): n is HTMLElement => n !== null);
    if (!nodes.length) return;

    const inBand = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) inBand.add(entry.target.id);
          else inBand.delete(entry.target.id);
        }
        const first = nodes.find((n) => inBand.has(n.id));
        setActive(first ? SECTION_TO_NAV[first.id] : "");
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [home]);

  return (
    <header className={`sticky top-0 z-50 ${overlay ? "-mb-[var(--header-h)]" : ""}`}>
      <div className={`relative text-moon transition-colors duration-300 [&_:focus-visible]:outline-lamp ${clear ? "" : "bg-black"}`}>
        <div className="wrap flex h-(--header-h) items-center gap-8">
          <Link href={home ? "#top" : "/"} className="flex shrink-0 items-center gap-2.5" aria-label="Beacon Hacks, home">
            <BeaconMark className="size-7 text-lamp" />
            <span className="text-lg leading-none font-semibold">Beacon Hacks</span>
          </Link>

          <nav aria-label="Main" className="hidden gap-7 lg:flex">
            {NAV.map((item) => {
              const current = home && active === item.href;
              return (
                <a
                  key={item.href}
                  href={href(item.href)}
                  aria-current={current ? "true" : undefined}
                  className={`text-base transition-colors duration-150 hover:text-lamp ${current ? "text-lamp" : "text-moon"}`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-7">
            <a
              href={EVENT.hcb.donate}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden text-base transition-colors duration-150 hover:text-lamp sm:block"
            >
              Donate
              <span className="sr-only"> (opens in a new tab)</span>
            </a>

            {discord ? (
              <a
                href={discord}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden text-base transition-colors duration-150 hover:text-lamp sm:block"
              >
                Discord
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}

            {showApply ? <ApplyButton size="sm">Apply</ApplyButton> : null}

            <details ref={menu} className="group -ml-4 lg:hidden" onToggle={(e) => setOpen(e.currentTarget.open)}>
              <summary className="grid size-10 cursor-pointer place-items-center rounded-full text-moon transition-colors hover:bg-moon/10">
                <span className="sr-only">Menu</span>
                <svg viewBox="0 0 16 16" className="size-[1.125rem]" aria-hidden="true" fill="none">
                  <path
                    className="group-open:hidden"
                    d="M2 5h12M2 11h12"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    className="hidden group-open:block"
                    d="M3.5 3.5l9 9M12.5 3.5l-9 9"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </summary>

              <div className="pop absolute inset-x-0 top-full bg-black px-1 pb-5">
                <nav aria-label="Main" className="flex flex-col">
                  {NAV.map((item) => (
                    <a
                      key={item.href}
                      href={href(item.href)}
                      onClick={() => closeMenu(false)}
                      className="rounded-md px-4 py-3 text-[1.375rem] font-medium text-moon transition-colors hover:bg-moon/6 hover:text-lamp"
                    >
                      {item.label}
                    </a>
                  ))}
                  <a
                    href={EVENT.hcb.donate}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => closeMenu(false)}
                    className="group mt-2 flex items-center justify-between rounded-md border border-moon/20 px-4 py-3.5 text-[1.0625rem] font-semibold text-moon transition-colors hover:border-lamp/70 hover:text-lamp"
                  >
                    Donate
                    <OutArrow />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                  {discord ? (
                    <a
                      href={discord}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => closeMenu(false)}
                      className="mt-2 flex items-center gap-3 rounded-md bg-[#5865f2] px-4 py-3.5 text-[1.0625rem] font-semibold text-white transition-colors hover:bg-[#4752c4]"
                    >
                      <DiscordIcon className="size-6" />
                      Join the Discord
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  ) : null}
                </nav>
              </div>
            </details>
          </div>
        </div>
      </div>
    </header>
  );
}
