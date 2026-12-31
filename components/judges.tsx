import Image from "next/image";
import { JUDGES, type Judge } from "@/lib/content";
import { mailto } from "@/lib/event";
import { Slab } from "./beacon/slab";
import { Lit } from "./ui/lit";

/**
 * Only people who have agreed to judge. The portraits hang edge to edge in
 * the dark, tinted by the lamp; the pointer is a light that shows them in
 * their own colours, and on a phone each comes up as it passes the middle
 * of the screen. `focus` keeps the face in frame. A judge with no photo
 * yet shows their initials.
 */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .filter((_, i, a) => i === 0 || i === a.length - 1)
    .join("")
    .toUpperCase();

export function Judges() {
  return (
    <section id="judges" aria-labelledby="judges-title" className="bg-black pt-24 pb-24 text-white sm:pt-36 sm:pb-36 [&_:focus-visible]:outline-lamp">
      <div className="wrap">
        <h2 id="judges-title" className="text-lamp">
          <span className="sr-only">Judges</span>
          <Slab rows={["JUDGES"]} width={820} letter={128} className="max-sm:hidden" />
          <Slab rows={["JUDGES"]} width={400} letter={118} className="sm:hidden" />
        </h2>
        <div className="mt-10 grid gap-x-16 gap-y-4 pb-14 text-[1.375rem] leading-[1.25] font-medium sm:mt-14 sm:pb-20 sm:text-[1.75rem] lg:grid-cols-2">
          <p>They walk the room at demo time and talk with every team. We add more as they confirm.</p>
          <p>
            Want to judge or mentor?{" "}
            <a href={mailto("Judging or mentoring at Beacon Hacks")} className="underline decoration-1 underline-offset-4 hover:text-lamp">
              Email us
            </a>
            .
          </p>
        </div>
      </div>

      <Lit>
        <ul className="grid gap-y-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-y-20">
          {JUDGES.map((judge) => (
            <li key={judge.name}>
              <Portrait judge={judge} />
              <div className="px-(--gut) pt-6 lg:px-6">
                <h3 className="text-[1.75rem] leading-[1.02] font-semibold tracking-[-0.015em]">
                  {judge.linkedin ? (
                    <a href={judge.linkedin} target="_blank" rel="noopener noreferrer" className="decoration-2 underline-offset-4 hover:text-lamp hover:underline">
                      {judge.name}
                      <span className="sr-only"> on LinkedIn (opens in a new tab)</span>
                    </a>
                  ) : (
                    judge.name
                  )}
                </h3>
                <p className="mt-2 text-lg leading-snug font-medium text-lamp">
                  {judge.role}
                  {judge.org ? `, ${judge.org}` : ""}
                </p>
                {judge.bio ? <p className="mt-3 leading-normal text-white/75">{judge.bio}</p> : null}
              </div>
            </li>
          ))}
        </ul>
      </Lit>

      <p className="wrap mt-16 text-white/75">Judges take part as individuals; their employers are not sponsors.</p>
    </section>
  );
}

function Portrait({ judge }: { judge: Judge }) {
  if (!judge.photo)
    return (
      <div aria-hidden="true" className="grid aspect-square place-items-center bg-night-3 text-[5rem] font-semibold text-lamp">
        {initials(judge.name)}
      </div>
    );
  const photo = (alt: string, className: string) => (
    <Image
      src={judge.photo!}
      alt={alt}
      fill
      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
      quality={85}
      className={`scale-[1.03] object-cover ${className}`}
      style={{ objectPosition: judge.focus ?? "50% 30%" }}
    />
  );
  return (
    <div data-lit className="lit relative isolate aspect-square overflow-clip bg-black sm:aspect-[4/5]">
      {photo(`Portrait of ${judge.name}`, "brightness-110 contrast-[1.15] grayscale")}
      <div aria-hidden="true" className="lit-tint absolute inset-0" />
      <div aria-hidden="true" className="lit-true absolute inset-0">
        {photo("", "")}
      </div>
    </div>
  );
}
