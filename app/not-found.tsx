import type { Metadata } from "next";
import { Lost } from "@/components/lost";
import { LinkButton } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

/** Every URL the site does not have. */
export default function NotFound() {
  return (
    <>
      <SiteHeader home={false} overlay />
      <main id="main" tabIndex={-1} className="night relative flex min-h-[36rem] flex-1 flex-col justify-end focus:outline-none">
        <Lost />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-linear-to-t from-black via-black/55 to-transparent" />
        <div className="wrap relative flex flex-col gap-6 pb-7 sm:pb-10 md:flex-row md:items-end md:justify-between">
          <h1 className="text-[1.375rem] leading-[1.25] font-medium tracking-normal sm:text-[1.75rem]">
            <span className="sr-only">404: </span>This page doesn&rsquo;t exist, or it has moved.
          </h1>
          <LinkButton href="/" size="lg" className="w-fit">
            Back home
          </LinkButton>
        </div>
      </main>
    </>
  );
}
