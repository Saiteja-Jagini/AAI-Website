# Repository context

Reviewed 2026-12-04 at `281b747`, then updated for the working-tree Palette1 redesign. There are 28 commits reachable from HEAD (2026-10-29 through 2026-12-03). Dependencies are installed; lint, typecheck and production build passed. Desktop (1440px) and mobile (390px) visual reviews and interaction checks were performed. The npm lockfile was repaired after npm ci found missing @emnapi entries.

## Main integration ? 2026-12-10

Merged main at `194a205` into `version_teja`, retaining Palette1?s HeroStory, IntroPrinciples, ApproachShowcase, OfferRows and FAQ, plus its typography, equatorial animation and bounded glass cursor. Palette3 uses the incoming OfferShowcase and omits the FAQ. Both company designs share the expanded Footer from main. The older inventory below is a historical snapshot; verify source before editing.

## What the website does

ArdbergAI's public marketing and enquiry website presents AI and software engineering services, a life-sciences origin story, a three-stage delivery approach, three engagement models (platform development, end-to-end partnership and embedded engineers), and nine industries. It offers multiple visual designs of the same business story.

The industries are Pharmaceuticals, Advanced Manufacturing, Financial Services, Energy & Utilities, Healthcare, Retail & Consumer Goods, Logistics & Supply Chain, Telecommunications, and Automotive & Mobility.

The interactive visuals are browser canvas/SVG demonstrations. They do not run the advertised AI workflows. No API routes, database, authentication, CMS integration, server actions or AI provider integration were found in the application source. Contact actions prepare mail in the visitor's email application; they do not submit leads to a server. `hello@ardbergai.com` is explicitly marked as a placeholder in the content file.

## Routes and actual composition

| URL | Current behavior |
| --- | --- |
| `/` | `HomeSections orbit nanobots`: Palette3 sections with nano styling and square-particle hero |
| `/palette/violet`, `/palette/signal`, `/palette/navy` | Same redesigned company homepage with route-specific nano colors |
| `/palette4` | Main branch original Palette1: `NanoHome hero="ab"`, nano header/footer and AB particle field. Current Palette1 stays at `/`. |
| `/palette2` | `NanoHome` with default sphere hero and editable theme picker |
| `/palette3` | `HomeSections orbit`: original Graphite palette with interactive sections |
| `/palette3/violet`, `/palette3/signal`, `/palette3/navy` | Same Palette3 sections with alternate colors and fonts |
| `/version-2` | Permanent redirect to `/` |

Both dynamic palette routes validate the slug, generate static params for violet/signal/navy, and reject graphite and unknown values with `notFound()`. Both have loading boundary files.

`app/layout.tsx` defines metadata, Google font variables and a Suspense-wrapped `ThemeFrame`. `ThemeFrame` reads the pathname and supplies the corresponding page wrapper, header and footer. Palette1 and Palette3 mount `ContactDialog` and `ContactChat`. Palette1 uses `.nano-company` tokens from `components/nano/company.css`, including in portalled dialogs and mobile navigation.

Retained NanoHome / Palette2 section order: AB/sphere hero (`about`), introductory life-sciences story (`intro`), `ApproachScene`, three offers, `IndustryPicker`, and email contact section. `SwarmCanvas` supplies the background formations.

Palette3 section order: `HeroCore`, `IntroShowcase`, `ApproachJourney`, `OfferRows`, `Industries` rendering `IndustryOrbit`, `Faq`, `Finale`, and `PageRail`. Palette1 replaces IntroShowcase and ApproachJourney with two `CompanyStory` instances and omits PageRail. The non-orbit branch of `HomeSections` remains in source but no current page calls it.

## Component inventory

Names below correspond to files unless several exports are explicitly listed. Presence in source does not imply the whole component is currently rendered.

### Shared site (`components/site`)

| File | Responsibility |
| --- | --- |
| ThemeFrame.tsx | Route-aware visual shell and contact UI mounting |
| HomeSections.tsx | Palette3 composition and retained non-orbit composition |
| Header.tsx | Shared navigation, design selection and mobile navigation |
| Footer.tsx | Shared footer |
| Logo.tsx | Image-based logo and wordmark |
| ContactDialog.tsx | Multi-step enquiry form, preview, email draft and clipboard fallback |
| ContactChat.tsx | Fixed question sequence, summary, email draft, copy and restart |

The dialog intercepts eligible `#contact` and contact-email links, except links inside `data-contact-panel`. CTA data attributes can prefill industry, help and challenge. Both enquiry interfaces collect industry, service, challenge, name, email and optional company. `open-contact-chat` opens the chat. Form state is held in React memory.

### Nano design (`components/nano`)

| File | Responsibility |
| --- | --- |
| NanoHome.tsx | Palette2 composition; retained AB option is no longer routed |
| NanoChrome.tsx | `NanoHeader` and `NanoFooter`, section links and design menu |
| AbFieldHero.tsx | AB hero copy, canvas, actions and control |
| AbFieldCanvas.tsx | AB particle-field rendering |
| AbFieldControl.tsx | Dispatches `ab-field-toggle` to disperse/reform particles |
| SwarmCanvas.tsx | Mounts and destroys the full-page `Swarm` renderer |
| swarm.ts | Particle simulation and section-dependent formations |
| ApproachScene.tsx | Nano approach narrative and animation stages |
| IndustryPicker.tsx | Nine industry tabs, hash selection and motion-aware automatic progression |
| industry-masks.ts | Industry shapes for particle formations |
| ThemePicker.tsx | Color inputs and Lab/Sage/Clay/Midnight/Terminal/Ocean presets |
| nano.css, AbFieldHero.css | Nano layout, tokens and hero styles |

The theme editor appears on Palette2 and all Palette1 routes. Palette2 retains localStorage key `nano-theme` and `.nano-world` variables. Palette1 uses `company-theme-<slug>` storage, RGB/hex inputs, and scoped `.nano-company` overrides that also reach portalled dialogs; reset restores route defaults. Both dispatch `nano-theme` so canvas colors refresh. The swarm uses `data-swarm` and anchor attributes to locate formations.

### Version2 sections (`components/version2/sections`)

| Files | Responsibility / current use |
| --- | --- |
| HeroCore.tsx, intelligence-core.ts | Active Palette1/Palette3 network hero and canvas engine |
| IntroShowcase.tsx | Active Palette1/Palette3 introduction with animated scenes |
| ApproachJourney.tsx | Active Palette1/Palette3 delivery journey |
| OfferRows.tsx | Active Palette1/Palette3 service rows and detail dialogs |
| Industries.tsx, IndustryOrbit.tsx | Active Palette1/Palette3 industry section and selectable orbit |
| Faq.tsx | Active FAQ section |
| Finale.tsx, word-scene.ts | Active closing CTA and particle headline |
| PageRail.tsx | Active scroll-aware section navigation |
| Spotlight.tsx | Shared detail dialog with previous/next items and animated `Clip` |
| About.tsx | Retained non-orbit hero |
| Intro.tsx | Retained introduction; its `Lit` helper is used by IntroShowcase |
| Approach.tsx, ClusterToClarity.tsx | Retained non-orbit approach and illustration |
| Offer.tsx | Retained non-orbit offer section |
| IndustryExplorer.tsx | Retained non-orbit stacked industry cards |
| LetsBuild.tsx | Retained non-orbit closing CTA |
| ApproachAssembly.tsx | Alternative approach visualization, not mounted by current page composition |
| OfferShowcase.tsx | Alternative service presentation, not mounted by current page composition |
| IndustryIndex.tsx, IndustryMorph.tsx, IndustryMosaic.tsx | Alternative industry presentations, not mounted by current page composition |
| Sketcher.tsx | Project sketch interaction present in source, not mounted by current page composition |
| industry-shapes.ts, industry-art.tsx | Shape and illustration assets for alternative industry components |
| motion.ts | Media-query, visibility and pointer-effect helpers |

Section-specific CSS files accompany About, ApproachAssembly, ApproachJourney, ClusterToClarity, Faq, HeroCore, IndustryMosaic, IndustryOrbit, IntroShowcase, OfferShowcase and Sketcher. `Cards.css` contains shared card styling.

### Clips, wrappers and primitives

`components/version2/clips/Clip.tsx` plays programmatic scenes; `kit.tsx` provides their shared primitives/types. `about.tsx`, `approach.tsx`, `industries.tsx` and `offer.tsx` contain scene collections. `intro-art.tsx` provides introduction art and `finance-screen.tsx` the finance demonstration. `screens/parts.tsx` defines screen drawing primitives; `screens/services.tsx` exports offer, approach and about screen collections; `screens/industries.tsx` exports the nine industry demonstrations. These are illustrative UI scenes, not live business systems.

`components/version2/site/Container.tsx` and `Section.tsx` supply layout wrappers (`Section` also exports `Eyebrow`). `components/ui/button.tsx` and `sheet.tsx` supply shadcn/Base UI primitives.

## Content, styling and development

- `lib/version2-content.ts`: shared business copy, navigation groups, industry anchors, detailed cards, FAQ and contact prompts. Numerous TODOs mark claims/copy requiring confirmation. Some interface labels also live directly in components.
- `lib/palettes.ts`: route slugs, names, swatches and separate Palette1/Palette3 theme metadata. The slug `graphite` identifies the light Lab default in Palette1 but the original dark theme in Palette3.
- `lib/contact.ts`: enquiry types, options, event name, email and clipboard serialization.
- `lib/utils.ts`: class-name composition utility.
- `app/globals.css`: shared Tailwind styles and Palette3 theme tokens; nano styling has its own stylesheet.
- `public/logo.png`: brand image; nano chrome uses it as a CSS stencil. `app/favicon.ico` is the favicon.

Declared stack: Next.js 16.4.6, React/React DOM 19.3.0, TypeScript 5, Tailwind 4, Base UI, shadcn (base-nova), Lucide and react-colorful. TypeScript is strict, with `@/*` pointing to the repository root. ESLint uses Next core-web-vitals and TypeScript rules.

`next.config.ts` enables `cacheComponents`, `partialPrefetching`, experimental `agentUpgrade: "security"`, and the Tailwind Turbopack CSS loader. Preserve version-specific behavior: AGENTS.md requires reading the installed `node_modules/next/dist/docs/` before writing code. That directory was absent during initial analysis; the server/client and CSS guides were read after installing dependencies for the redesign.

Documented commands: `npm install`, `npm run dev`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm start`. Both npm and pnpm lockfiles are tracked; package.json declares no packageManager field. No test script or test suite was found. Lint, typecheck and production build passed after installation. Google Font downloads needed network access for the build.

Current fonts in layout: Instrument Sans, Instrument Serif, IBM Plex Sans, DM Sans, Manrope, JetBrains Mono, Schibsted Grotesk and Geist Mono. README now describes the current design routes and edit locations.

## Git evolution

This summary uses local reachable history and changed-file statistics; it does not claim to cover unavailable remote branches.

| Date | Commit(s) | Change |
| --- | --- | --- |
| Oct 29 | dd112b7, fa5b39f | Initial README, then Next application scaffold, content, sections, UI primitives and placeholder branding |
| Nov 2 | 6838af1, 3a68eaf | Expanded original sections, prototype route, blog component, branding and animations |
| Nov 2 | 7659ea3, a2bcec9 | Version2 work and merge, including temporary blogs/careers pages and site search |
| Nov 2 | 116afa7 | Reverted the version-2 merge |
| Nov 2 | 016ad66 | Reintroduced version2 under a separate route and component directory |
| Nov 3 | f6947fd | Consolidated version2, introduced palette routes/ThemeFrame/HomeSections, removed original sections and prototype route, redirected version-2 |
| Nov 4 | 3e92edb | Updated fonts and palette descriptions; removed PalettePreview |
| Nov 25 | cfdcf48 | Added nano design/Palette2, Palette3, theme editor, contact form/chat, orbit industries, service showcase and animation engines |
| Nov 25 | deaaac3 | Introduced ApproachSteps and revised approach content/contact layout |
| Dec 1 | 7648fe7 | Made AB particle NanoHome the main/Palette1 design |
| Dec 1 | 2173edb | Introduced HeroCore/intelligence-core, Spotlight and clip scenes; removed HeroFlow and older field engines |
| Dec 2 | 3c62778 | Added journey, intro showcase, offer rows, industry alternatives, Sketcher, FAQ, Finale, rail and screen demos; removed ApproachSteps |
| Dec 3 | 69f95ec | Simplified Finale/word-scene and revised industry composition |
| Dec 3 | 281b747 | Latest commit: README capitalization |

Additional README title-only commits: 77c16d2, 93d9dbd, 136e848, 47014a8, 52a2a4a, 9dddd0b. Other integration merges: 3bc41bc, 7780eb9, 7899d3b, ed2cfff, b5ac2fd.

Historical names are not reliable descriptions of current behavior. For example, Sketcher was added but is currently unmounted; ApproachSteps was later removed; blogs/careers/prototype pages are absent from the current route tree. Follow imports and route composition before modifying a feature.

## Keeping this context useful

### Visual review and Palette1 update (2026-12-04)

Follow-up: viewed e2b.dev's “Where E2B fits” section for its wide media/text layout and scroll-driven steps. Palette1 now uses fluid containers with small responsive gutters. `CompanyStory.tsx` displays inline animated SVG clips beside introductory and approach descriptions; desktop steps follow scrolling with fade/translate transitions. Narrow/short screens and reduced motion show all three pairs in document order. Extra proof bullets, approach output lines/discovery dialogs, proof progress lines and PageRail's dots/top bar are absent from Palette1. Palette3 retains its original composition.

Follow-up checks passed: all six desktop scroll steps, RGB 240/80/40 resulting in #f05028, saved color restoration after reload, Midnight colors in the contact portal, reset, six inline clips with reduced motion, no horizontal overflow at 390px and 320px, lint and production build/TypeScript. Browser console showed no errors. An existing clipped study-record label was fitted inside the illustration.

The pre-change designs were viewed at 1440x1000 and 390x844. Palette3 provided fuller service descriptions and mobile navigation. Palette2 showed particles behind text and a horizontally overflowing mobile header. The replacement Palette1 reuses Palette3's composition and interactions with nano colors/fonts/surfaces; its square particles are bounded to the hero visual column. The old AB homepage is no longer mounted by any route. Palette2's existing layout remains a separate comparison design.

The replacement was checked on desktop and mobile, with no horizontal page overflow at the tested sizes. Mobile menu, contact dialog, service Spotlight, navy theme, industry section and reduced-motion closing headline were visually inspected. Violet, signal, Palette2 and Palette3 returned HTTP 200 with one h1 and the expected theme colors. No browser console errors were reported for the inspected new homepage/navy pages. Lint, TypeScript and production build passed; Google Fonts required network access. Contact email delivery was not tested, and no message was sent. This review is not a full accessibility or performance audit.

Update this document when routes, section composition, contact behavior or dependencies change. For business copy start in `lib/version2-content.ts`; for Palette1/Palette3 start in `HomeSections`; for Palette2 start in `NanoHome`; for shell/theme selection start in `ThemeFrame`. Check all relevant palette routes when changing shared components. Preserve existing work and the generated Next.js rules in AGENTS.md.

### Palette1 hero scroll sequence (2026-12-08)

`HeroCore` now routes its `nanobots` variant to `HeroStory.tsx` / `HeroStory.css`. Palette1's introduction and existing CTAs lead into three individual large-format scenes inside a native sticky viewport. Vertical scroll controls reversible horizontal translations with reading pauses and no chapter autoplay. The existing canvas changes scatter/globe/stack stage with the active chapter; Palette3 retains its original hero and three-card controls. No dependencies were added. Reduced motion presents all four panels vertically. Inactive animated panels are inert and hidden from accessibility APIs. ResizeObserver updates layout and header offset; scroll work is requestAnimationFrame-batched and cleaned up on unmount.

### Introducing ArdbergAI scroll sequence (2026-12-08)

Palette1 now mounts `components/nano/IntroPrinciples.tsx` and its scoped stylesheet for the introductory section. The existing heading, supporting copy and three principle titles/descriptions are preserved. A sticky two-column accordion pairs the expanded principle with its original `introScenes` SVG; on tall mobile screens the visual sits above the steps. Scroll progress directly drives expansion, visual cross-fades, and the SVG timeline in both directions. Short screens use a flowing sequence with scroll-driven visuals; reduced motion shows complete static scenes. Step buttons scroll to the corresponding principle. No new dependencies, shared Clip changes, or Our Approach changes were required. The original SVG drawings mount after hydration to avoid platform-specific floating-point attribute mismatches.

### Our Approach showcases (2026-12-08)

Palette1 now mounts `components/nano/ApproachShowcase.tsx` / `ApproachShowcase.css` instead of the approach branch of CompanyStory. The unchanged section heading, lead and three step descriptions appear in large vertical showcases with the original `approachScreens` SVG scenes. On sufficiently tall desktop screens, each showcase sticks below the header while the incoming panel covers it; underlying surfaces shrink slightly and dim using scroll progress. Mobile/tablet and short screens use normal single-column flow, matching the reference's responsive behavior. Existing SVG timelines advance on entry and reverse with scrolling; reduced motion uses complete static frames and disables sticky layering. Shared animation assets and unrelated sections remain unchanged.

## Motion polish

Palette1 uses shared frame-rate-independent scroll easing in HeroStory, IntroPrinciples and ApproachShowcase. ApproachShowcase now holds all three cards inside one sticky stage, with reading distance on the outer track instead of visible card gaps. ThemeCord uses an SVG spring cord and a View Transition circular reveal from the bead, with a reduced-motion/unsupported-browser fallback. Finale enables the liquid lens and optional logo reveal only for Palette1; `logoReveal` on GlassCursor independently disables that experiment. No animation dependency was added.

## Section transfer and phrase motion (2026-12-11)

On `version_teja`, Palette1's "Three ways to build with us" now uses the existing `OfferShowcase` cards that Palette3 uses. Its industries section uses the moving `IndustryGallery` and the nine images and credits from main, while retaining the current Palette1 heading treatment and contact callout. Palette3's own section composition and other main-branch changes were not transferred. `ReactiveText` now bends the highlighted hero and industries phrases into a spring-driven arc on pointer hover, returning them to a straight line on exit; touch and reduced-motion environments remain static.

Palette1's second hero chapter keeps its sphere shape and disperses only dots near the pointer in varied directions, without opening a circular gap. The third chapter renders four evenly filled plate layers as separate round dots, with its mesh and label connector lines removed. Palette3 retains its existing particle shapes and links.
