# ACCESSIBILITY.md

Target: WCAG 2.2 AA. Both light + dark. Mobile + desktop. Keyboard. Reduced motion. 

## Measured contrast (verified, not claimed)
Computed with the WCAG 2.x formula (relative luminance; ratio `(L1+0.05)/(L2+0.05)`) using the project's own checker `contrast-check.py`. All PASS. Re-run to re-verify. 

### Light (`#f4f5f3` bg, `#eceee9` soft, `#ffffff` surface)
| Pairing | Ratio | Normal 4.5 | Large 3.0 |
|---------|-------|------------|-----------|
| ink `#1a1d21` on bg `#f4f5f3` | 15.46 | PASS | PASS |
| ink on surface `#ffffff` | 16.91 | PASS | PASS |
| ink-muted `#545b63` on bg | 6.29 | PASS | PASS |
| ink-muted on surface | 6.88 | PASS | PASS |
| ink-muted on bg-soft `#eceee9` | 5.89 | PASS | PASS |
| steel `#1f5c8b` on bg | 6.48 | PASS | PASS |
| steel on surface | 7.09 | PASS | PASS |
| accent-text `#8f3800` on bg | 7.02 | PASS | PASS |
| accent-text on surface | 7.68 | PASS | PASS |
| accent-text on bg-soft | 6.57 | PASS | PASS |
| accent-contrast `#fff` on accent `#b34700` | 5.50 | PASS | PASS |
| bg `#f4f5f3` on ink `#1a1d21` (button) | 15.46 | PASS | PASS |
| ink-muted `#545b63` on bg (interactive boundary 3:1) | 6.29 | PASS(3) | PASS |
| focus accent `#b34700` on bg (focus ring 3:1) | 5.03 | PASS(3) | PASS |

### Dark (`#14171a` bg, `#1c2024` surface)
| Pairing | Ratio | Normal | Large |
|---------|-------|--------|-------|
| ink `#e7e9ea` on bg `#14171a` | 14.77 | PASS | PASS |
| ink on surface `#1c2024` | 13.45 | PASS | PASS |
| ink-muted `#a6adb4` on bg | 7.93 | PASS | PASS |
| ink-muted on surface | 7.22 | PASS | PASS |
| steel `#7fb3e0` on bg | 8.08 | PASS | PASS |
| steel on surface | 7.36 | PASS | PASS |
| accent `#ff8a3d` on bg | 7.67 | PASS | PASS |
| accent on surface | 6.99 | PASS | PASS |
| accent-text `#ff9a55` on bg | 8.57 | PASS | PASS |
| accent-contrast `#14171a` on accent `#ff8a3d` | 7.67 | PASS | PASS |
| bg `#14171a` on ink `#e7e9ea` (button) | 14.77 | PASS | PASS |
| ink-muted on bg (interactive boundary 3:1) | 7.93 | PASS(3) | PASS |

Non-text boundaries (3:1) use `--ink-muted`, not `--hairline-strong`. Hairlines are decorative + not the only cue. 

## Semantic structure
- Semantic HTML: `header`, `nav`, `main`, `article`, `section`, `footer`, `ul`, `dl`, `h1`-`h3`, `a`, `button`, `img`, `picture`, `svg`, `form`-ready.
- Skip link first focusable -> `#main`. `scroll-margin-top`. `main tabindex="-1"`.
- `<html lang>` + `dir`; `translate="no"` on brand/code; `hreflang`.
- Heading order no skips. `aria-label` on icon-only + nav + toggles + lang; `aria-current="page"`; `aria-pressed` theme; `aria-hidden` decorative SVG; `aria-labelledby`. `role="list"`. 
- `alt` on all images (or `alt=""` if decorative; content images have meaningful alt; sample noted). Decorative SVG `aria-hidden`.
- No `div onClick`. `<a>` nav, `<button>` action. No `target=_blank` without `rel="noopener noreferrer"` + `aria-label`. 
- `<meta name="viewport" content="width=device-width, initial-scale=1">`; NO `user-scalable=no`/`maximum-scale`. 
- `:focus-visible` 3px ring `--focus`, offset, 3:1; never `outline:none` without replacement; `:focus-within`; sticky header doesn't cover focus. 
- `scroll-margin-top`. 
- `prefers-reduced-motion`. 
- `color-scheme`. `theme-color`. 
- No color-only. Pair with text/icon/position. `danger` not only. 
- `lang`. 

## Keyboard
Tab order = source = visual; no `tabindex>0`; all controls reachable; Enter/Space; theme toggle real button; lang real link; skip link; no keyboard trap; `focus-visible`. 

## Touch / mobile
>=44x44 targets + spacing; `touch-action:manipulation`; `-webkit-tap-highlight-color`; `overscroll-behavior`; safe areas; no hover-only; hover has tap equivalent; no `maximum-scale`; reflow at 320px; no horizontal scroll; `min-width:0`. 

## Motion
`prefers-reduced-motion: reduce` disables; reduced variant; nothing >5s without pause; no autoplay; no flashing. 

## Content
200% zoom reflow; no clipping; `min-w-0`; `overflow-wrap`; `text-wrap`; empty/loading/error; no placeholder as content; sample labeled; no emoji; no em dash; readable. 

## Lighthouse (measured, local)
Accessibility **100** mobile + desktop (see `Docs/PAGESPEED.md`). Not a claim of full WCAG conformance; manual keyboard + screen-reader recommended. Re-check after content edits. 

## Re-verify
```bash
npm run build && npm run serve
# contrast
python3 contrast-check.py "#1a1d21" "#f4f5f3"
# lighthouse accessibility
npx lighthouse http://localhost:4173/en/ --only-categories=accessibility --chrome-path="$CHROME_PATH" --chrome-flags="--headless=new --no-sandbox"
```
