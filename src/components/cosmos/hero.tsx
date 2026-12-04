"use client";

import clsx from "clsx";
import Link from "next/link";
import { useState } from "react";
import { DOMAINS, type Layer } from "@/data/site";
import { Cosmos } from "./lazy";

/** Landing hero: the whole cosmos, with a legend that isolates one layer at a time. */
export function CosmosHero() {
  const [locked, setLocked] = useState<Layer | null>(null);
  const [hover, setHover] = useState<Layer | null>(null);
  const focus = hover ?? locked;
  const active = DOMAINS.find((d) => d.analogy.layer === focus);

  return (
    <section className="relative isolate overflow-hidden bg-[#030409] text-white">
      <Cosmos focus={focus} shift={0.13} camera={[0, 2, 11.6]} className="absolute inset-0 -z-10" />
      <div className="pointer-events-none absolute inset-y-0 left-0 -z-10 w-[min(720px,70%)] bg-gradient-to-r from-[#030409]/85 via-[#030409]/40 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-56 bg-gradient-to-t from-[#030409] to-transparent" />
      <div className="pointer-events-none mx-auto flex min-h-[min(860px,calc(100svh-var(--gnb-h)))] max-w-[1200px] flex-col px-4 pt-14 pb-6 md:px-6 md:pt-20">
        <div className="max-w-[640px]">
          <div className="t-eyebrow text-white/45">Working thesis, December 2026</div>
          <h1 className="mt-4 text-[clamp(48px,9vw,96px)] leading-[0.92] tracking-[-0.045em]">The Value</h1>
          <p className="mt-5 max-w-[520px] text-[clamp(17px,2.2vw,21px)] leading-[1.35] tracking-[-0.01em] text-white/65">
            How perception, culture, politics, industry, and finance are connected through one concept: value. Seen as a cosmos.
          </p>
        </div>

        <div className="mt-auto pt-16">
          <div className="min-h-[64px] max-w-[560px]">
            {active ? (
              <p className="t-b2 text-white/70">
                <span className="text-white">
                  {active.analogy.name} is {active.label.toLowerCase()}.
                </span>{" "}
                {active.analogy.text}
              </p>
            ) : (
              <p className="t-b2 text-white/45">Space, energy, control, molecules, bridges. Pick a layer to isolate it; drag to turn the cosmos.</p>
            )}
          </div>
          <div role="radiogroup" aria-label="Layers" className="no-scrollbar pointer-events-auto -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
            {DOMAINS.map((d) => {
              const on = locked === d.analogy.layer;
              return (
                <button
                  key={d.slug}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setLocked(on ? null : d.analogy.layer)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHover(d.analogy.layer)}
                  onPointerLeave={() => setHover(null)}
                  className={clsx(
                    "group w-[156px] shrink-0 rounded-[14px] p-3 text-left backdrop-blur-md transition-colors md:w-auto",
                    on ? "bg-white/[0.14] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.35)]" : "bg-white/[0.05] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1)] hover:bg-white/[0.09]",
                  )}
                >
                  <span className="t-eyebrow flex items-center gap-1.5 text-white/45">
                    <span className="size-1.5 rounded-full" style={{ background: d.color }} />
                    {d.idx} · {d.label}
                  </span>
                  <span className="mt-1.5 block text-[17px] tracking-[-0.01em]">{d.analogy.name}</span>
                  <span className="t-b3 block text-white/50">{d.analogy.line}</span>
                </button>
              );
            })}
          </div>
          <div className="pointer-events-auto mt-3 flex justify-end">
            {active && (
              <Link href={`/${active.slug}`} className="t-b2 text-white/60 hover:text-white">
                Read {active.role} →
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
