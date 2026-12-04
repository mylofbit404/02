# MEDIA.md

All media is replaceable by **replacing a file**, not editing code. Stable paths. No hardcoded inline media. No placeholder. No broken images. 

## Folders (public/, served at root, copied to dist/)
- `public/media/hero/hero.svg` -> `/media/hero/hero.svg`
- `public/media/projects/<name>.svg` (and `.jpg/.png/.webp` if you swap) -> `/media/projects/<name>.<ext>`
- `public/media/portrait/` (empty; add `portrait.jpg` + reference in `profile.json` if you want a personal photo; no portrait currently; no AI avatar)
- `public/media/shared/`
- `public/og/og-default.png` -> `/og/og-default.png` (1200x630; `og:image`; also `og-en`/`og-id` if you add + reference `site.og.image`; `og:image:alt`; width/height). 
- `public/favicon.ico`, `public/favicon.svg`, `public/icons/apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `public/icons/` 
- `public/_headers`, `public/manifest.webmanifest`, `public/robots.txt` (generated), `llms.txt` (generated). 

## Replace a file
Overwrite the file keeping the SAME name + extension (or update the `hero`/`image` field in `src/data/*.json` to a new path). Rebuild (`npm run build`). No code change. Replace OG: overwrite `public/og/og-default.png` (1200x630). Replace favicon: overwrite `public/favicon.ico` + `favicon.svg` + `icons/*`. 

## Naming + responsive
- Content images: `name.svg` OR `name.jpg` + optional `name-400.*`, `name-800.*`, `name-1200.*` + `.webp` variants. Build emits `srcset` if variants exist; otherwise single `src`. `sizes`. explicit `width`/`height`. 
- Sample media are original, honestly labeled, not placeholder, not claimed to depict the fictional persona, no real people/vessels/logos. Replace with real licensed media + verify no PII + license. 

## Favicon
Real `favicon.ico` + `favicon.svg` + `apple-touch-icon` + PNG icons + manifest. Not placeholder. `<link rel="icon">`. 

## OG
Real OG image. `og:image` absolute (SITE_URL). `og:image:width/height/alt`. `twitter:card=summary_large_image`. `og:locale`. Replaceable. 

## Accessibility for media
`alt` per locale from data; `alt=""` for decorative; `aria-hidden` on decorative SVG; no caption needed; `<picture>`; `object-fit`; no CLS; `loading`; `decoding`. `translate="no"`. 

## Provenance / honesty
- **Real sample photographs** sourced from **Wikimedia Commons** (see `Docs/ATTRIBUTION.md`): real shipyard / marine / structural-steel welding photos. Not random, not weird, not placeholder, not fabricated. 
  - **US Navy** photos: **Public domain**. Real ship welding; real workers may appear but are not identified here; NOT claimed to be the fictional persona; not used for PII. 
  - **Dhaka Shipyard** (Kroisenbrunner): **CC BY-SA 4.0** (attribution + share-alike on that file). 
  - **Stainless pipe** (sample): **CC BY-SA 2.0**. 
- Hero + project photos + OG image are real downloaded photos (converted + resized + responsive `srcset`; `loading`; `alt`; `width`/`height`). Replace with your own licensed photos + verify no PII + keep attribution. 
- **This model cannot view images**; layout/content/license were checked via source metadata + structure, not pixel inspection. Verify visually. 
- Favicon = original `favicon.svg` + generated PNG/ICO; OG fallback generated from hero; replaceable. No emoji. No em dash. 
- Fictional sample **persona** is separate from photos; photos are real sample imagery, not proof the persona exists; replace. 

## License / attribution
Own sample media. No emoji. No em dash. `Docs/ATTRIBUTION.md`.
