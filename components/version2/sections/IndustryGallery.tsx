"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRightIcon } from "lucide-react";
import Image from "next/image";
import { industries, industryAnchor, palette3IndustryDetails } from "@/lib/version2-content";
import { industryScreens } from "@/components/version2/clips/screens/industries";
import { useMedia } from "./motion";
import { Spotlight } from "./Spotlight";

/** One photo per industry, in the same order as `industries.items`. Sources: public/industries/CREDITS.md. */
const photos = ["pharma-ai", "manufacturing", "finance-ai", "energy-ai", "healthcare-ai", "retail-ai", "logistics", "telecom", "automotive-ai"];

const count = industries.items.length;
/** How fast the row drifts, in pixels per second. */
const speed = 40;

/**
 * Palette3 industries: a row of photo cards that keeps moving and loops. It
 * waits while the pointer or keyboard is on it, and a card opens the close-up.
 */
export function IndustryGallery() {
  const row = useRef<HTMLUListElement>(null);
  const [opened, setOpened] = useState<number | null>(null);
  const motion = useMedia("(prefers-reduced-motion: no-preference)");
  const hovered = useRef(false);
  const focused = useRef(false);
  /** Set when a click opens the close-up, so focus returning afterwards doesn't hold the row. */
  const openedByPointer = useRef(false);
  /** The row stays still until this time, after someone scrolls it. */
  const holdUntil = useRef(0);
  const running = motion && opened === null;

  /** Width of one full set of cards: scrolling by this looks identical. */
  const loopWidth = (el: HTMLElement) => (el.children[count] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;

  useEffect(() => {
    const el = row.current;
    if (!el || !running) return;
    let frame = 0;
    let previous = performance.now();
    let position = el.scrollLeft;
    let written = el.scrollLeft;
    const tick = (now: number) => {
      const seconds = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      // Someone else scrolled the row (swipe, trackpad, menu link): follow them.
      if (Math.abs(el.scrollLeft - written) > 2) {
        position = el.scrollLeft;
        written = el.scrollLeft;
        holdUntil.current = now + 1500;
      }
      if (!hovered.current && !focused.current && now > holdUntil.current) {
        position = (position + speed * seconds) % loopWidth(el);
        el.scrollLeft = position;
        written = el.scrollLeft;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  return (
    <div className="mt-10">
      <ul
        ref={row}
        aria-label={industries.eyebrow}
        onPointerEnter={(event) => { if (event.pointerType === "mouse") hovered.current = true; }}
        onPointerLeave={() => { hovered.current = false; }}
        onPointerDown={() => { holdUntil.current = performance.now() + 4000; }}
        onFocus={(event) => {
          focused.current = !openedByPointer.current && event.target.matches(":focus-visible");
          openedByPointer.current = false;
        }}
        onBlur={() => { focused.current = false; }}
        // With reduced motion the row stays still, so show a scrollbar instead.
        className={`relative flex gap-5 overflow-x-auto pb-2 ${motion ? "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : "[scrollbar-width:thin]"}`}
      >
        {/* The cards appear twice so the loop has no visible end. */}
        {[...industries.items, ...industries.items].map((item, n) => {
          const i = n % count;
          const copy = n >= count;
          return (
            <li key={n} id={copy ? undefined : industryAnchor(item.title)} aria-hidden={copy || undefined} className="w-64 shrink-0 scroll-mt-24 sm:w-[19rem]">
              <button type="button" tabIndex={copy ? -1 : 0} aria-haspopup="dialog" onClick={(event) => { openedByPointer.current = event.detail > 0; setOpened(i); }} className="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-line bg-panel text-left transition-colors hover:border-lavender/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lavender">
                <span className="relative block aspect-[16/10] w-full overflow-hidden">
                  <Image src={`/industries/${photos[i]}.jpg`} alt="" fill sizes="304px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                </span>
                <span className="flex flex-1 flex-col p-5">
                  <span className="font-heading text-lg font-semibold text-mist">{item.title}</span>
                  <span className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</span>
                  <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-lavender">
                    Explore <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <Spotlight
        label={industries.eyebrow}
        index={opened}
        onChange={setOpened}
        items={industries.items.map((item, i) => ({
          tab: item.title,
          title: item.title,
          lead: item.body,
          points: palette3IndustryDetails[i].provide,
          note: palette3IndustryDetails[i].outcome,
          scene: industryScreens[i],
          contact: { industry: item.title },
        }))}
      />
    </div>
  );
}
