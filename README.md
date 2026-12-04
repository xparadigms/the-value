# The Value

The working thesis that ties the value sites together: **perception is where value starts; culture defines value, industry creates it, finance exchanges it, and politics orders it**, with credit as the common mechanism. The site tells it as a 3D cosmos: perception is space, definition is energy, the system is the order that ranks that energy, creation is molecules, and exchange is the bridges between groups. Built in the same design system as [The Value Creation](https://github.com/xparadigms/value-creation) and [The Value Exchange](https://github.com/xparadigms/the-value-exchange) (TDS tokens, Inter Tight and JetBrains Mono, light and dark themes), with a **horizontal** global navigation bar instead of a sidebar.

The site is password-protected (`src/proxy.ts`). The password is `SITE_PASSWORD` on Vercel, falling back to the default in `src/lib/site-auth.ts`.

## Pages

| Route | What it shows |
|---|---|
| `/` | The cosmos hero (pick a layer to isolate it), the analogy, the thesis and the full system: the five domains, the start and two pairs, the credit loop, five domains compared, where strain appears |
| `/perception` | 01. Value Perception (space), linking to [value-perception.heechangkang.org](https://value-perception.heechangkang.org/) |
| `/culture` | 02. Value Definition (energy), linking to [value-definition.heechangkang.org](https://value-definition.heechangkang.org/) |
| `/industry` | 03. Value Creation (molecules), linking to [value-creation.heechangkang.org](https://value-creation.heechangkang.org/) |
| `/finance` | 04. Value Exchange (bridges), linking to [value-exchange.heechangkang.org](https://value-exchange.heechangkang.org/institutions) |
| `/politics` | 05. Value System (order), linking to [politics.heechangkang.org](https://politics.heechangkang.org/) |
| `/credit` | Credit: the common mechanism |
| `/writings`, `/writings/<slug>` | Writings: essays on the thesis. Posts are Markdown in `content/writings/` (front matter: `title`, `date`, `dek`, optional `topic`, `cover`, `featured`, `draft`) |

Domains, the analogy, navigation and the companion sites are data in `src/data/site.ts`; the 3D cosmos is `src/components/cosmos/scene.tsx` (three.js via `@react-three/fiber`, with bloom; procedural, no assets); flow diagrams are data in `src/data/charts.ts`, rendered by `src/components/flow.tsx`.

```bash
npm install
npm run dev
```
