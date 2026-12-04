import type { Metadata } from "next";
import { CosmosFigure } from "@/components/cosmos/figure";
import { Flow } from "@/components/flow";
import { Card, H2, Page, PageHeader, Pager, Prose, SiteCard, Steps, Toc } from "@/components/ui";
import { MOMENT_OF_PERCEPTION } from "@/data/charts";
import { domain } from "@/data/site";

export const metadata: Metadata = { title: "Perception: Value Perception" };

const d = domain("perception");

export default function PerceptionPage() {
  return (
    <Page>
      <PageHeader dot={d.color} eyebrow={`${d.idx} · Perception · The start`} title="Value Perception" lede="Before anything is wanted, made, or traded, it has to be perceived. Perception is the space where value can appear." />
      <CosmosFigure d={d} />
      <Toc
        items={[
          { id: "the-start", label: "Where Value Starts" },
          { id: "two-descriptions", label: "Two Ways to Describe Perception" },
          { id: "one-moment", label: "One Moment of Perception" },
          { id: "into-culture", label: "From Perception to Definition" },
        ]}
      />

      <H2 id="the-start" idx="01">
        Where Value Starts
      </H2>
      <Prose>
        <p>
          <strong>Perception</strong> is how experience reaches us: a sense meets an object, a signal forms, and the mind registers something as pleasant, painful, or neutral. Only what is perceived can be valued.
        </p>
        <p>
          In the cosmos analogy, perception is space. It does not decide what forms, but it sets the room in which anything could exist. Widen what people can perceive, and the space for new value widens with it.
        </p>
      </Prose>

      <H2 id="two-descriptions" idx="02">
        Two Ways to Describe Perception
      </H2>
      <Prose>
        <p>Perception can be described from two sides. Buddhism describes it from the inside, as a trained mind observes it. Neuroscience describes it from the outside, as signals in the body and brain.</p>
      </Prose>
      <Card eyebrow="Psychological and physical perception" caption="Loose parallels, not identities. Each tradition has its own aims and methods.">
        <Steps
          items={[
            { kick: "01 BUDDHISM · FROM THE INSIDE", title: "Psychological Perception", text: "How the mind takes in an object, feels it, and clings to it, and how training in virtue, concentration and understanding undoes that." },
            { kick: "02 NEUROSCIENCE · FROM THE OUTSIDE", title: "Physical Perception", text: "How physical energy becomes experience: receptors, nerve signals and cortex, then attention, prediction, and the value the brain attaches to what it perceives." },
          ]}
        />
      </Card>

      <H2 id="one-moment" idx="03">
        One Moment of Perception
      </H2>
      <Prose>
        <p>
          A single moment of perception runs through the same steps in both vocabularies. Contact becomes a feeling tone, the feeling is recognized as a known kind of thing, and recognition turns into a pull toward or away from it.
        </p>
      </Prose>
      <Flow chart={MOMENT_OF_PERCEPTION} />

      <H2 id="into-culture" idx="04">
        From Perception to Definition
      </H2>
      <Prose>
        <p>
          Wanting is where value begins, and it begins in each individual. Culture gathers those individual wants into shared definitions, the energy that pulls people and things into groups. What a culture values then shapes what its people notice, so perception and definition keep reshaping each other.
        </p>
      </Prose>

      <SiteCard d={d} />
      <Pager href="/perception" />
    </Page>
  );
}
