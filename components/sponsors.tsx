import type { ReactNode } from "react";
import { FISCAL_SPONSOR, PACKAGES, PARTNERS, VENUE_SPONSOR, type Package, type Partner } from "@/lib/content";
import { EVENT, mailto } from "@/lib/event";
import { Slab } from "./beacon/slab";
import { PartnerLogo } from "./ui/partner-logo";

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

/* A higher tier gets a taller row and a larger logo. */
const SIZE: Record<Package["id"], { cell: string; area: number }> = {
  presenting: { cell: "sm:min-h-72 basis-full", area: 30000 },
  partner: { cell: "min-h-52 sm:min-h-64 basis-full sm:basis-[45%]", area: 19000 },
  community: { cell: "min-h-40 sm:min-h-52 basis-[40%] lg:basis-[28%]", area: 10500 },
  supporter: { cell: "min-h-36 sm:min-h-44 basis-[40%] lg:basis-[20%]", area: 7200 },
};

/**
 * One wall of logos, ruled like the plates of a building: the hall and the
 * fiscal sponsor, a row for each cash tier from the top, then everyone who
 * gives in kind. The last place in each cash tier is lit, and says what the
 * tier costs and what comes with it. No tier is exclusive.
 */
export function Sponsors() {
  return (
    <section id="sponsors" aria-labelledby="sponsors-title" className="bg-white text-black [&_:focus-visible]:outline-black">
      <div className="wrap pt-24 pb-14 sm:pt-36 sm:pb-20">
        <h2 id="sponsors-title">
          <span className="sr-only">Sponsors</span>
          <Slab rows={["SPONSORS"]} width={820} letter={128} className="max-sm:hidden" />
          <Slab rows={["SPONSORS"]} width={400} letter={118} className="sm:hidden" />
        </h2>
        <p className="mt-10 max-w-[44rem] text-[1.375rem] leading-[1.25] font-medium sm:mt-14 sm:text-[1.75rem]">
          Beacon Hacks costs nothing to attend because these companies and groups cover the day. To join them,{" "}
          <a href={mailto("Sponsoring Beacon Hacks", undefined, EVENT.email.sponsors)} className="underline decoration-1 underline-offset-4 hover:decoration-[3px]">
            email us
          </a>
          .
        </p>
      </div>

      <div className="overflow-hidden border-b-2 border-black">
        <Row>
          {VENUE_SPONSOR ? (
            <Plate href={VENUE_SPONSOR.website} name={VENUE_SPONSOR.name} label="Venue" className="min-h-60 basis-full lg:min-h-72 lg:basis-[55%]">
              <PartnerLogo logo={VENUE_SPONSOR.logo} area={27000} />
              <p className="mt-5 text-lg font-medium">{VENUE_SPONSOR.status === "pending" ? "Being finalized" : VENUE_SPONSOR.address}</p>
            </Plate>
          ) : null}
          <Plate href={FISCAL_SPONSOR.website} name={FISCAL_SPONSOR.name} label="Fiscal sponsor" className="min-h-60 basis-full lg:min-h-72 lg:basis-[35%]">
            <PartnerLogo logo={FISCAL_SPONSOR.logo} area={15000} />
            <p className="mt-5 max-w-[24rem] text-center text-lg leading-snug font-medium">{FISCAL_SPONSOR.line}</p>
          </Plate>
        </Row>

        {[...PACKAGES].reverse().map((pkg) => (
          <Row key={pkg.id}>
            {PARTNERS.filter((p) => p.tier === pkg.id).map((partner, i) => (
              <Logo key={partner.id} partner={partner} area={SIZE[pkg.id].area} label={i === 0 ? pkg.name : undefined} className={SIZE[pkg.id].cell} />
            ))}
            <Open pkg={pkg} className={SIZE[pkg.id].cell} />
          </Row>
        ))}

        <Row>
          {PARTNERS.filter((p) => !p.tier).map((partner, i) => (
            <Logo key={partner.id} partner={partner} area={5600} label={i === 0 ? "In kind" : undefined} className="min-h-32 basis-[40%] sm:min-h-40 sm:basis-[28%] lg:basis-[14%]" />
          ))}
        </Row>
      </div>
    </section>
  );
}

/* Rules are the plates' own edges, pulled over each other so that none
   doubles up however the row wraps. */
function Row({ children }: { children: ReactNode }) {
  return <ul className="-mr-0.5 -mb-0.5 flex flex-wrap border-t-2 border-black">{children}</ul>;
}
const PLATE = "relative flex h-full flex-col items-center justify-center px-5 py-12 sm:px-8";
const CELL = "grow border-r-2 border-b-2 border-black";

function Plate({ href, name, label, className, children }: { href: string; name: string; label?: string; className: string; children: ReactNode }) {
  return (
    <li className={`${CELL} flex flex-col ${className}`}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${PLATE} grow outline-0 outline-black transition-[outline-width] duration-100 hover:outline-[6px] hover:-outline-offset-[6px]`}
      >
        {label ? <span className="absolute top-3.5 left-5 text-lg sm:left-6 font-semibold">{label}</span> : null}
        {children}
        <span className="sr-only">{name} (opens in a new tab)</span>
      </a>
    </li>
  );
}

function Logo({ partner, area, label, className }: { partner: Partner; area: number; label?: string; className: string }) {
  return (
    <Plate href={partner.website} name={partner.name} label={label} className={className}>
      {partner.logo ? (
        <PartnerLogo logo={partner.logo} scale={partner.logoScale} area={area} />
      ) : (
        <span aria-hidden="true" className="text-center text-2xl leading-none font-semibold">
          {partner.name}
        </span>
      )}
    </Plate>
  );
}

/** The place still open in a tier: an email about it, already started. */
function Open({ pkg, className }: { pkg: Package; className: string }) {
  const subject = `Beacon Hacks sponsorship: ${pkg.name} (${usd(pkg.priceUsd)})`;
  const body = `Hi Beacon Hacks team,\n\nWe are interested in the ${pkg.name} package (${usd(pkg.priceUsd)}).\n\nCompany:\nContact name:\n`;
  const big = pkg.id === "presenting" || pkg.id === "partner";
  return (
    <li className={`${CELL} flex flex-col ${className}`}>
      <a
        href={mailto(subject, body, EVENT.email.sponsors)}
        className="flex grow flex-col justify-between gap-6 bg-lamp px-5 py-4 transition-colors duration-100 hover:bg-black hover:text-lamp sm:px-6 lg:py-5"
      >
        <span className={`leading-none font-semibold tracking-[-0.02em] ${big ? "text-[clamp(2rem,4vw,3.5rem)]" : "text-[1.625rem] sm:text-3xl"}`}>
          {pkg.name}, {usd(pkg.priceUsd)}
        </span>
        <span className={`leading-snug font-medium ${big ? "text-lg sm:text-xl" : "text-base sm:text-lg"}`}>
          {pkg.benefits.map((benefit) => (
            <span key={benefit} className="block">
              {benefit}
            </span>
          ))}
        </span>
        <span className="sr-only">Email us about the {pkg.name} tier</span>
      </a>
    </li>
  );
}
