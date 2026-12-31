import { EVENT } from "@/lib/event";
import { ApplyButton } from "../apply/apply-button";
import { Floor } from "./floor";
import { HeroStage } from "./hero-stage";
import { Slab } from "./slab";

const DAY = EVENT.date.label.replace(/, \d{4}$/, "");

/** The wall of letters, and the way through it. */
export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title">
      <HeroStage>
        <h1 id="hero-title" className="sr-only">
          Beacon Hacks
        </h1>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-12">
          <p className="max-w-[31rem] text-[1.375rem] leading-[1.25] font-medium sm:text-[1.75rem]">
            A free one-day hackathon for Bay Area high schoolers. {DAY}, in {EVENT.venue.city}.
          </p>
          <div className="flex shrink-0 items-center gap-6">
            <a href="/waiver" className="order-2 text-lg underline decoration-1 underline-offset-4 hover:text-lamp md:order-1">
              Sign the waiver
            </a>
            <ApplyButton size="lg" className="order-1 md:order-2">
              Apply
            </ApplyButton>
          </div>
        </div>
      </HeroStage>
    </section>
  );
}

const CITY = EVENT.venue.city.toUpperCase();
const WIDE = { rows: ["ONE SATURDAY", `IN ${CITY}`], width: 820, letter: 128 };
const TALL = { rows: ["ONE", "SATURDAY", `IN ${CITY}`], width: 400, letter: 118 };

/** Out the other side, in the light: what the day is. */
export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative overflow-hidden bg-lamp text-black [&_:focus-visible]:outline-black">
      <h2 id="about-title" className="sr-only">
        One Saturday in {EVENT.venue.city}
      </h2>
      <div className="wrap pt-24 pb-28 sm:pt-32 sm:pb-40">
        <Floor wall={WIDE} className="hidden sm:block">
          <Slab {...WIDE} />
        </Floor>
        <Floor wall={TALL} className="sm:hidden">
          <Slab {...TALL} />
        </Floor>
        <div className="relative mt-14 grid gap-x-16 gap-y-6 text-[1.5rem] leading-[1.25] font-medium sm:mt-24 sm:text-[2rem] lg:grid-cols-2">
          <p>
            Come with a team of up to four, or find one when you get there. Make an app, a game, a website or something
            with hardware, then show it to the judges.
          </p>
          <p>Never written code? That&rsquo;s fine. One of the three tracks is only for first-timers.</p>
        </div>
      </div>
    </section>
  );
}
