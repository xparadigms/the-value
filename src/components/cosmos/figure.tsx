import type { Domain, Layer } from "@/data/site";
import { Cosmos } from "./lazy";

type Vec3 = [number, number, number];
/** Where the camera sits for each layer: wide for space, close in for molecules, high above for control. */
const FRAMES: Record<Layer, { camera: Vec3; target: Vec3 }> = {
  space: { camera: [0, 2.6, 16], target: [0, 0, 0] },
  energy: { camera: [-0.6, 1.3, 7.6], target: [-1.1, -0.1, 0.3] },
  molecules: { camera: [-1.7, 1.1, 3.4], target: [-3.2, 0.4, -0.7] },
  system: { camera: [0, 7, 9.5], target: [0, -2.2, 0] },
  bridges: { camera: [0.6, 1.4, 8.6], target: [0.3, 0.2, 0] },
};

/** One layer of the cosmos, isolated, as a figure on a domain page. */
export function CosmosFigure({ d }: { d: Domain }) {
  return (
    <figure className="my-10 overflow-hidden rounded-[24px] bg-[#030409] text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)]">
      <div className="relative">
        <Cosmos focus={d.analogy.layer} {...FRAMES[d.analogy.layer]} className="aspect-[4/3] w-full sm:aspect-[16/9]" />
        <div className="pointer-events-none absolute top-0 left-0 p-4 md:p-6">
          <div className="t-eyebrow flex items-center gap-2 text-white/45">
            <span className="size-1.5 rounded-full" style={{ background: d.color }} />
            The analogy · {d.analogy.name}
          </div>
          <div className="mt-2 text-[clamp(22px,3vw,30px)] leading-tight tracking-[-0.02em]">{d.analogy.line}</div>
        </div>
      </div>
      <figcaption className="t-b2 border-t border-white/10 px-4 py-4 text-white/60 md:px-6">{d.analogy.text}</figcaption>
    </figure>
  );
}
