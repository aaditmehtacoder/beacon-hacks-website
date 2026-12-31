import Link from "next/link";
import { FAQS } from "@/lib/content";
import { EVENT, mailto } from "@/lib/event";
import { Slab } from "./beacon/slab";

const LINK = "underline decoration-1 underline-offset-4 hover:decoration-[3px]";

/** Native disclosures: keyboard and screen reader support for free, and
    they open and close without JavaScript. */
export function Faq() {
  const discord = EVENT.social.discord;

  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-lamp pt-24 text-black sm:pt-36 [&_:focus-visible]:outline-black">
      <div className="wrap">
        <h2 id="faq-title">
          <span className="sr-only">Questions</span>
          <Slab rows={["QUESTIONS"]} width={820} letter={128} className="max-sm:hidden" />
          <Slab rows={["QUESTIONS"]} width={400} letter={118} className="sm:hidden" />
        </h2>
        <p className="mt-10 max-w-[44rem] pb-14 text-[1.375rem] leading-[1.25] font-medium sm:mt-14 sm:pb-20 sm:text-[1.75rem]">
          If yours isn&rsquo;t here, email{" "}
          <a href={mailto("A question about Beacon Hacks")} className={`${LINK} break-words`}>
            {EVENT.email.team}
          </a>
          {discord ? (
            <>
              {" "}
              or ask in{" "}
              <a href={discord} target="_blank" rel="noopener noreferrer" className={LINK}>
                the Discord<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </>
          ) : null}
          .
        </p>
      </div>

      {FAQS.map((item) => (
        <details key={item.q} className="group border-t-2 border-black open:bg-black open:text-white">
          <summary className="cursor-pointer transition-colors duration-100 hover:bg-black hover:text-lamp group-open:text-lamp [&:focus-visible]:-outline-offset-4 group-open:[&:focus-visible]:outline-lamp">
            <span className="wrap flex items-center justify-between gap-8 py-5 text-[clamp(1.625rem,3vw,2.75rem)] leading-[1.05] font-semibold tracking-[-0.02em] sm:py-6">
              {item.q}
              <svg viewBox="0 0 24 24" className="size-6 shrink-0 sm:size-8" aria-hidden="true">
                <path d="M0 10h24v4H0Z" fill="currentColor" />
                <path d="M10 0h4v24h-4Z" fill="currentColor" className="group-open:hidden" />
              </svg>
            </span>
          </summary>
          <div className="wrap pb-10 text-xl leading-snug font-medium sm:pb-12 sm:text-2xl sm:leading-snug [&_:focus-visible]:outline-lamp">
            <p className="max-w-[46rem]">{item.a}</p>
            {item.link ? (
              <p className="mt-4">
                {item.link.href === "mailto" ? (
                  <a href={mailto("Sponsoring Beacon Hacks", undefined, EVENT.email.sponsors)} className={LINK}>
                    {item.link.label}
                  </a>
                ) : (
                  <Link href={item.link.href} className={LINK}>
                    {item.link.label}
                  </Link>
                )}
              </p>
            ) : null}
          </div>
        </details>
      ))}
    </section>
  );
}
