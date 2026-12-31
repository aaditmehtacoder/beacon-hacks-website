import { Fragment } from "react";
import { PARTNERS, PRIZES_AND_PERKS, type Perk } from "@/lib/content";

/**
 * Who gives, and no more: what each one gives goes to participants before
 * the day. The names link to each company; their logos are with the
 * sponsors.
 */
export function Prizes() {
  const from = (kind: Perk["kind"]) => PRIZES_AND_PERKS.filter((p) => p.kind === kind);
  return (
    <section id="prizes" aria-labelledby="prizes-title" className="bg-lamp py-28 text-black sm:py-40 [&_:focus-visible]:outline-black">
      <h2 id="prizes-title" className="sr-only">
        Prizes and perks
      </h2>
      <div className="wrap flex flex-col gap-[0.7em] text-[clamp(2.125rem,5vw,4.5rem)] leading-[1.04] font-semibold tracking-[-0.02em]">
        <p>
          Winners get prizes from <Names perks={from("prize")} />.
        </p>
        <p>
          Everyone who builds gets something from <Names perks={from("perk")} />.
        </p>
      </div>
      <p className="wrap mt-10 text-xl font-medium sm:mt-14 sm:text-2xl">Participants get the details before the day.</p>
    </section>
  );
}

function Names({ perks }: { perks: Perk[] }) {
  return perks.map((perk, i) => {
    const site = PARTNERS.find((p) => p.id === perk.partner)?.website;
    const name = (
      <>
        {perk.from}
        {perk.status === "pending" ? " (being finalized)" : ""}
      </>
    );
    return (
      <Fragment key={perk.from}>
        {i === 0 ? "" : i === perks.length - 1 ? " and " : ", "}
        {site ? (
          <a
            href={site}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-[0.05em] underline-offset-[0.12em] transition-colors duration-100 hover:bg-black hover:text-lamp hover:no-underline"
          >
            {name}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          name
        )}
      </Fragment>
    );
  });
}
