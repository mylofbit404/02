# DESIGN-SYSTEM.md

Design system for the ship-welder portfolio. Format follows **awesome-design-md** (Stitch DESIGN.md + extended sections). Source order used. (Replaceable; edit tokens in `public/styles/styles.css`.)

## Visual Theme & Atmosphere (Design Read)
Personal ship-welder portfolio. Kind: **personal service**. Mode: **Experience + Read**. Mood: grounded, precise, calm, trustworthy, industrial. Audience: shipyard / marine repair / structural steel. Palette source: shipyard steel + welding-arc orange + paper-steel neutrals, hand-tuned for WCAG AA in BOTH light and dark. NOT AI-default blue/purple; **no violet/lavender**. Identity motif: fine hairline rules + a short accent "weld seam" mark + monospaced technical labels for credentials/processes + sharp small radius. No shader, no WebGL, no glass, no gradient slop (lightweight + PageSpeed + personal kind).

### Dials (antislop; declared)
- **ENERGY = 2 (Balanced)**: calm, crafted, industrial; restrained; not sterile.
- **RHYTHM = 2 (Consistent with breaks)**: stable grid, varied section composition, generous breaks, no repeated identical cards.
- **MOTION = 2 (Balanced, conservative)**: hero entrance once + hover micro-interactions + focus; reduced-motion kills all; no parallax/scroll-jack/infinite loop/scroll-fade-everywhere/shader; transform+opacity only; no `transition:all`; one authored moment per page max.

## Color Palette & Roles
Tokens are CSS custom properties. Values + measured WCAG contrast in `Docs/ACCESSIBILITY.md`. 

### Light (`[data-theme="light"]`, `:root`)
| Role | Token | Value | Use |
|------|-------|-------|-----|
| Background | `--bg` | `#f4f5f3` | page bg |
| Background soft | `--bg-soft` | `#eceee9` | bands, insets |
| Surface | `--surface` | `#ffffff` | cards |
| Ink | `--ink` | `#1a1d21` | headings, body, primary button bg |
| Ink muted | `--ink-muted` | `#545b63` | secondary text, interactive borders, `danger`-safe |
| Hairline | `--hairline` | `#d4d8d2` | decorative 1px rules |
| Hairline strong | `--hairline-strong` | `#a7ada5` | decorative strong rules (not the only boundary cue) |
| Accent | `--accent` | `#b34700` | welding orange; hover, seam, focus |
| Accent text | `--accent-text` | `#8f3800` | accent on light text |
| Accent contrast | `--accent-contrast` | `#ffffff` | text on accent |
| Steel | `--steel` | `#1f5c8b` | links, info |
| Danger | `--danger` | `#a4001f` | errors |
| Focus | `--focus` | `#b34700` | `:focus-visible` ring |
| Selection | `--selection-bg`/`--selection-fg` | `#b34700`/`#fff` | `::selection` |

### Dark (`[data-theme="dark"]` + `@media (prefers-color-scheme: dark)` fallback)
| Role | Token | Value |
|------|-------|-------|
| Background | `--bg` | `#14171a` |
| Background soft | `--bg-soft` | `#1c2024` |
| Surface | `--surface` | `#1c2024` |
| Ink | `--ink` | `#e7e9ea` |
| Ink muted | `--ink-muted` | `#a6adb4` |
| Hairline | `--hairline` | `#2c3137` |
| Hairline strong | `--hairline-strong` | `#4a5058` |
| Accent | `--accent` | `#ff8a3d` |
| Accent text | `--accent-text` | `#ff9a55` |
| Accent contrast | `--accent-contrast` | `#14171a` |
| Steel | `--steel` | `#7fb3e0` |
| Danger | `--danger` | `#ff6b81` |
| Focus | `--focus` | `#ff8a3d` |
| Selection | `--selection-bg`/`--selection-fg` | `#ff8a3d`/`#14171a` |

Rules: max core colors + 1 accent; semantic only; no violet; no gradient text; no color-only signal (pair with text/icon/position); `color-scheme` set; `theme-color` matches bg; theme persisted; `prefers-color-scheme`; both modes work. `::selection`, scrollbar (`color-scheme`), caret, focus, underline offset themed.

## Typography
- **System font stack** (no external fonts, no font-loading shift, fastest, any machine, no extra request, no GDPR font issue). Body `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`. NOT "Inter for everything". 
- Display = same sans, weight 700, `text-wrap:balance`, tracking floor -0.04em (`-0.02em` used), sentence case; clear scale + weight steps (`clamp()` `--step-*`); body 1rem/1.6; measure 65-75ch; `text-wrap:pretty`; no all-caps slop; no mono-as-costume (mono only for code/credentials/technical data `--font-mono`); `tabular-nums` for numbers; `…` not `...`; curly quotes; `&`; `translate="no"` on brand/code; no `user-scalable=no`; resizable to 200%; no tiny text; `scroll-margin-top`.
- Hierarchy h1>h2>h3 no skipped levels.

## Components
- **Buttons**: one pair. `.btn-primary` (ink bg, bg text; hover accent) + `.btn-secondary` (surface + ink-muted border; hover accent). min-height 48px (>=44); specific verb+object labels; hover + active (`translateY(1px)`, step/press) + `focus-visible`; `touch-action:manipulation`; `-webkit-tap-highlight-color`; real behavior; `<a>` for navigation, `<button>` for actions; no `div` click. No arrows-on-every-button. No pill-everything.
- **Cards**: one card style; no nested cards; hairline + surface; sharp radius; hover lift 2px + image zoom 1.02 + border; no glass; no colored side bar; no one-sided accent; content varies. 
- **Media**: `<picture>` + WebP + fallback; explicit `width`/`height` (no CLS); `loading=lazy` below fold; hero `fetchpriority=high` + preload; `decoding=async`; `alt`; no caption under image; `object-fit`. 
- **Navigation**: sticky compact header; `aria-current="page"`; `aria-label`; skip link first focusable; `scroll-margin-top`; no navbar to non-existent pages; no hover-only; `min-height` 44; mobile reflows; language switch + theme toggle real; no bottom-fixed covering content. No footer links (footer minimal).
- **Footer**: ONLY purpose + name + year auto sync. No links/social/extra.
- **States**: empty / loading / error states where applicable; `aria-live` for async; real content; no broken UI. No testimonials.
- **Browser surfaces**: selection, scrollbar (`color-scheme`), caret, focus ring, underline offset, tabular nums, native select colors.

## Layout Principles
Mobile-first; single column base; real breakpoints where content breaks (not device names); `clamp()` fluid spacing; equal left+right edges; max `--maxw:72rem`; `min-width:0`; no horizontal scroll at 320px; `overflow-x` contained; safe-area insets; `env(safe-area-inset-*)`; `min-height:100dvh` not `100vh`; content-driven sizing not `100vh`; nothing clipped; `scroll-margin-top`; `content-visibility` for long lists. Layout via grid/flex not JS measurement; no layout reads in render. 

## Depth & Elevation
Flat base; hairline borders; shadow only as elevation marker: offset + soft blur (`--shadow`); no hard offset shadow; no glow; no glass; no zero-offset halo; no one-sided bar. Dark uses soft shadow + hairline. 

## Shapes
Small radius scale `--radius-sm:2px`, `--radius:4px`, `--radius-lg:8px`; sharp industrial; no pill-everything; no uniform pill; border-radius variation as hierarchy; no rounded-square icon tile; no geometric masks. 

## Background
Solid token colors; `--bg-soft` bands; no blueprint/dot-grid slop; no gradient slop; no glass; no random texture; any texture only with identity purpose. No external background images. 

## Animation / Motion
CSS only; `@media (prefers-reduced-motion)`; hero `rise` once; hover lift + image zoom + button press + border; `:focus-visible`; no `transition:all` (explicit props); transform+opacity only; compositor; `will-change` minimal; `transform-origin`; no scroll-fade; no parallax; no scroll-jack; no infinite loops; nothing >5s without pause; reduced-motion rests + visible; no JS animation lib; `prefers-reduced-motion` honored in `scroll-behavior`. 

## Do / Don't
### Do
- Use tokens; AA contrast both themes; keyboard + focus; semantic HTML; skip link; `aria`; `alt`; real content; working controls; `…`; curly quotes; active voice; specific labels; no emoji; no em dash; no AI buzzwords; honest sample; no testimonials; minimal footer; per-locale hreflang; JSON-LD; no external requests; reduced motion; light+dark.
### Don't
- violet/lavender; gradient text; glass; hard shadow; one-sided bar; nested cards; identical cards; mono-as-costume; emoji; em dash; "Inter for everything"; blue-purple gradient; fabricated facts/reviews/numbers; "Trusted by" logos; stock-as-own; placeholder/lorem; navbar to nowhere; `outline:none`; `transition:all`; `user-scalable=no`; scroll-fade; `100vh`; `div onClick`; icon-only no `aria-label`; `alt` missing; `width/height` missing; `maximum-scale`; external fonts/scripts.

## Responsive Behavior
- Base mobile; breakpoints 40rem/44rem/48rem/60rem/64rem; collapse grids; stack; single column at narrow; full-width buttons on small; 44px targets + spacing; no horizontal overflow; mobile is a designed state not squeezed desktop; reduced motion; safe areas; print styles. Verified mobile + desktop (screenshots; Lighthouse mobile + desktop 100/100/100/100 locally).

## Agent Prompt Guide
Build static semantic HTML + one CSS; use `--` tokens; respect this Design Read + dials; no emoji/em dash; no violet; AA; keyboard; reduced motion; light+dark; real replaceable media; no testimonials; minimal footer; bilingual; SEO/GEO; no external requests; zero dependencies. 

## Applied sources
awesome-design-md (format), impeccable (principles + craft-floor; Mode Experience/Read; kind service), taste-skill (applicable anti-slop; NOT shader/WebGL/one-screen for this lightweight personal kind; footer-credit overridden by user minimal-footer), vercel web-design-guidelines (full checklist; sanitized copies in `Docs/references/`). Local antislop family + uiux + frontend + JS standards. See `Docs/ATTRIBUTION.md`. 

## Honesty
No fabricated claims; sample data labeled; no fabricated contrast claims (measured, see `Docs/ACCESSIBILITY.md`); no fabricated PageSpeed (measured, `Docs/PAGESPEED.md`); system font noted; no external font claim.
