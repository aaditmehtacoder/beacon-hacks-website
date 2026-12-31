import Link from "next/link";
import { EVENT, mailto } from "@/lib/event";
import { NotifyInline } from "./notify/notify-inline";

const LINK = "transition-colors duration-100 hover:text-lamp";

/** The end of every page. On the home page it starts with the updates
    list, for everyone who is not applying. */
export function SiteFooter({ home = false }: { home?: boolean }) {
  const discord = EVENT.social.discord;
  const at = (anchor: string) => (home ? anchor : `/${anchor}`);

  const links: { label: string; href: string; away?: boolean }[] = [
    { label: "About", href: at("#about") },
    { label: "Schedule", href: at("#schedule") },
    { label: "Tracks", href: at("#tracks") },
    { label: "Prizes", href: at("#prizes") },
    { label: "Judges", href: at("#judges") },
    { label: "Sponsors", href: at("#sponsors") },
    { label: "Questions", href: at("#faq") },
    { label: "Waiver", href: "/waiver" },
    { label: "Code of conduct", href: "/code-of-conduct" },
    { label: "Apply", href: EVENT.applications.url, away: true },
    ...(discord ? [{ label: "Discord", href: discord, away: true }] : []),
    { label: "Donate", href: EVENT.hcb.donate, away: true },
  ];

  return (
    <footer className="night">
      {home ? (
        <div id="updates" className="wrap scroll-mt-28 py-16 sm:py-24">
          <NotifyInline />
        </div>
      ) : null}

      <div className="wrap">
        <div className="grid gap-x-16 gap-y-12 border-t-2 border-white/30 py-12 text-lg leading-snug font-medium lg:grid-cols-2">
          <address className="not-italic">
            <p>
              {EVENT.date.label}
              {EVENT.date.confirmed ? "" : " (target date)"}
            </p>
            <p>{EVENT.venue.place ?? EVENT.venue.label}</p>
            {EVENT.venue.address ? <p>{EVENT.venue.address}</p> : null}
            <p className="mt-5">
              <a href={mailto("A question about Beacon Hacks")} className={`break-words ${LINK}`}>
                {EVENT.email.team}
              </a>
            </p>
          </address>

          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-8 gap-y-2.5 sm:grid-flow-col sm:grid-cols-3 sm:grid-rows-4">
              {links.map(({ label, href, away }) => (
                <li key={label}>
                  {away ? (
                    <a href={href} target="_blank" rel="noopener noreferrer" className={LINK}>
                      {label}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : href.startsWith("#") ? (
                    <a href={href} className={LINK}>
                      {label}
                    </a>
                  ) : (
                    <Link href={href} className={LINK}>
                      {label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="pb-10 text-moon-3">
          © 2026 Beacon Hacks. Run by high school students, for high school students. Fiscally sponsored by HCB.
        </p>
      </div>
    </footer>
  );
}
