import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { CompareTable } from "@/components/compare-table";
import { CosmosHero } from "@/components/cosmos/hero";
import { Flow } from "@/components/flow";
import { Card, H2, Page, Pager, Prose, Steps } from "@/components/ui";
import { CREDIT_LOOP, FIVE_DOMAINS } from "@/data/charts";
import { DOMAINS } from "@/data/site";

export default function Home() {
  return (
    <>
      <CosmosHero />
      <Page className="max-w-[1040px] md:pt-20">
        <div className="mx-auto max-w-[920px]">
          <H2 id="the-analogy" idx="01">
            The Analogy
          </H2>
          <Prose>
            <p>
              Picture value as a cosmos. <strong>Perception</strong> is space, where things could exist. <strong>Definition</strong> is energy, the drive that gathers matter into groups. <strong>Creation</strong> is the molecules that form inside them. <strong>Exchange</strong> is the bridges that open channels between groups. The <strong>system</strong> is order: it ranks the energy and reorders it over time.
            </p>
          </Prose>
        </div>

        <section className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {DOMAINS.map((d) => (
            <div key={d.slug} className="flex flex-col rounded-[20px] bg-surface p-5 shadow-[0_0_0_1px_var(--tds-line)]">
              <Link href={`/${d.slug}`} className="group flex-1">
                <div className="t-eyebrow flex items-center gap-2 text-ink-3">
                  <span className="size-2 rounded-full" style={{ background: d.color }} />
                  {d.idx} · {d.domain}
                </div>
                <div className="mt-4 text-[26px] leading-none tracking-[-0.03em]">{d.analogy.name}</div>
                <div className="t-b3 mt-1.5 text-ink-3">{d.analogy.line}</div>
                <div className="mt-4 text-[17px] leading-[1.15] tracking-[-0.01em] group-hover:text-blue">{d.role}</div>
                <p className="t-b2 mt-1.5 text-ink-2">{d.question}</p>
                <span className="t-b2 mt-4 inline-flex items-center gap-1 text-ink-3 group-hover:text-ink">
                  Read <ArrowRight className="size-3.5" />
                </span>
              </Link>
              <a href={d.site.url} target="_blank" rel="noreferrer" className="t-b3 mt-4 flex items-center justify-between gap-2 border-t border-line pt-3 text-ink-3 hover:text-ink">
                {d.site.name}
                <ArrowUpRight className="size-3.5 shrink-0" strokeWidth={1.8} />
              </a>
            </div>
          ))}
        </section>

        <Flow chart={FIVE_DOMAINS} />

        <div className="mx-auto max-w-[920px]">
          <H2 id="the-thesis" idx="02">
            The Thesis
          </H2>
          <Prose>
            <p>
              One concept connects perception, culture, politics, industry, and finance: <strong>value</strong>. Each domain performs one job in relation to value.
            </p>
            <p>
              Value starts in perception. Something has to be sensed and felt before anyone can want it. Culture turns those feelings into shared definitions of value, and industry creates what the definitions call for. Finance exchanges value between groups, and politics orders it into a system of priorities and rules.
            </p>
            <p>
              After the start come two pairs. Culture and industry form value: one defines it and the other creates it. Finance and politics connect and order it: one exchanges value between groups and the other ranks which value comes first. Delivered value is perceived again, and the cycle restarts.
            </p>
          </Prose>

          <Card eyebrow="The start and two pairs" caption="Every domain does one job. Perception opens the space; the pairs meet where created value is exchanged.">
            <Steps
              items={[
                { kick: "THE START", title: "Perceive value", text: "Perception is the space where anything can appear: what the senses take in, and how it feels." },
                { kick: "PAIR ONE", title: "Define and create value", text: "Culture says what people want, the energy that gathers matter. Industry forms it into goods, services, and firms." },
                { kick: "PAIR TWO", title: "Exchange and order value", text: "Finance opens channels that move value between groups and across time. Politics ranks which values come first and writes the rules." },
              ]}
            />
          </Card>

          <H2 id="credit" idx="03">
            Credit Holds It Together
          </H2>
          <Prose>
            <p>
              <strong>Credit</strong> rests on expected future value, and consistent exchange over time creates it. A borrower receives capital today against future repayment; a politician receives support today against future delivery.
            </p>
          </Prose>
          <Flow chart={CREDIT_LOOP} />
          <Link href="/credit" className="t-b2 inline-flex items-center gap-1 text-ink-2 hover:text-ink">
            Read about the common mechanism <ArrowRight className="size-3.5" />
          </Link>

          <H2 id="full-system" idx="04">
            The Full System
          </H2>
          <Prose>
            <p>The five domains answer five questions about value. Each one relies on a different form of trust and fails in a different way.</p>
          </Prose>
          <Card eyebrow="Five domains compared" caption="Perception is the start. Culture and industry form the first pair; finance and politics form the second.">
            <CompareTable />
          </Card>
          <Prose>
            <p>
              The goal is to keep value flowing across the past, the present, and the future. The system is healthy when the value delivered matches the value expected, and it comes under strain when promises exceed what productivity can deliver.
            </p>
            <p>The pairs can also fall out of step. Strain appears when politics ranks values the culture no longer holds, or when finance prices value industry has not created.</p>
          </Prose>
          <Card eyebrow="Three kinds of strain" caption="Each strain is a gap between value expected and value delivered.">
            <Steps
              items={[
                { kick: "01 OVERPROMISE", title: "Promises Outrun Output", text: "Expectations exceed what productivity can deliver, and credit eventually contracts." },
                { kick: "02 POLITICS ↔ CULTURE", title: "Stale Priorities", text: "Politics ranks values the culture no longer holds, and support is withdrawn." },
                { kick: "03 FINANCE ↔ INDUSTRY", title: "Unbacked Prices", text: "Finance prices value that industry has not created, and prices fall back." },
              ]}
            />
          </Card>
          <Pager href="/" />
        </div>
      </Page>
    </>
  );
}
