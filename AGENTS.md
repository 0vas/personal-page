# AGENTS.md — 0VAS personal page

Shared contract for **any** coding agent (Claude Code, Codex, Cursor, …).
Read this first, then `SPEC.md` (acceptance criteria) and `CHANGELOG.md` (history).
`CLAUDE.md` just imports this file so Claude Code and Codex behave identically.

> Golden rule: **every change must keep `npm test` green and honor the design
> decisions below.** When you change behavior, update `SPEC.md` (+ its test) and
> add a `CHANGELOG.md` entry in the same iteration.

## 0. Always document (non-negotiable)

**Every interaction that changes the product is documented in the same turn — no
exceptions, even for "small" tweaks.** Before you call a task done:

1. **`CHANGELOG.md`** — add/adjust an entry under `[Unreleased]` (grouped
   `Added / Changed / Fixed / Removed`) describing the *net* behaviour and the
   *why*. If a later change supersedes an earlier `[Unreleased]` entry, reconcile
   it so the log never contradicts the shipped code.
2. **`SPEC.md` (+ its test in `src/__tests__/spec.test.js`)** — if behaviour or a
   design decision changed, update the criterion and its assertion.
3. **`AGENTS.md` §7** — if a settled design decision changed (owner asked), update it.
4. Owner-facing knobs (e.g. required assets) → note them in `public/assets/ASSETS.md`.

A change is not "done" until the docs above reflect it and `npm test` is green.
This section itself is the standing rule that makes documentation automatic.

---

## 1. What this is

Personal portfolio of **Oscar Lobaton Salas** — SRE and Forward Deployed
Engineer at Cobre, platform engineering, DevSecOps, DevOps Institute
ambassador, international speaker. He works in English and Spanish. Credicorp
is past employment, not a current role.
Deploys to **0vas.com** (GitHub Pages).

**Aesthetic:** the in-game menu system of *Detroit: Become Human* — washed light
background, thin tracked geometric type, parallelogram/triangle motifs, corner
brackets, diamond nodes — rendered in **navy, teal and turquoise**. Formal, professional content
inside a game-grade UI. It is NOT retro/pixel, and NOT a generic dark dashboard
(both were explicitly rejected — see §7).

## 2. Stack & commands

- **React 18 + Vite 5**, **Framer Motion** (animation), **Apache ECharts** (SVG
  certifications), **D3 Geo** (orthographic Speaking map), **Vitest** (tests).
- No CSS framework: hand-written CSS in `src/styles/`.

```bash
npm install
npm run dev        # http://localhost:5173  (use this to develop)
npm run build      # → dist/
npm run preview    # serve the production build
npm test           # run the acceptance suite (must pass)
npm run test:watch # TDD loop
```

## 3. Project structure

```
index.html                 # sets <html data-theme> + reads ?theme/?lang before paint
src/
  main.jsx                 # React entry
  App.jsx                  # hash router (#/career…), Settings dropdown, Backdrop, Boot, ←/→ keys
  i18n.js                  # STRINGS (UI copy en/es), L(value, lang), detectLang()
  data/content.js          # ALL content. Translatable fields are { en, es }
  data/world-land.json     # bundled Natural Earth 1:110m land for Speaking
  theme-colors.js          # JS mirror of CSS tokens, for ECharts options
  components/
    Icons.jsx              # <Icon id> (built-in glyphs) + <AssetIcon src fallbackId> (image w/ fallback)
    EChart.jsx             # thin ECharts wrapper (SVG renderer, resize-aware)
    TourGlobe.jsx          # lazy orthographic map + exact venue interaction
    bits.jsx               # <Reveal>, useTyped, <Counter>, <Micro>
  screens/                 # one file per screen (Profile, Career, Community, Speaking, Projects, Education, Certs, Contact)
  styles/
    theme.css              # design tokens (light + dark), resets
    app.css                # every component style + responsive/mobile rules
  __tests__/spec.test.js   # executable acceptance criteria (see SPEC.md)
public/assets/             # drop-in images (see ASSETS.md); category marks may stay blank.
.github/workflows/deploy.yml  # build + publish to GitHub Pages
.legacy-v2/                # archived pre-React prototypes (gitignored) — do not ship
```

## 4. Screens (order is fixed)

`profile · career · community · speaking · projects · education · certifications · contact`

- **Profile** — hero (name OSCAR / LOBATON / SALAS), stable code-typed rotating
  roles, lightweight scan/glitch accents and a merged personal file. Its bio is
  a fanned hand of four untitled story cards. The current part sits upright
  in the center; a click sends it to the back of the fan. It is paired with one vanilla (HTML/CSS, no ECharts) two-pane Capability Directory:
  a left roster of six equal domain rows and a right pane listing the selected
  domain's technologies as plain chips (all 35 names across the six domains).
  Counts remain factual text, never visual scores. The old fact ledger,
  skill-chip grid, 3D plates, duplicate rail and readout do not return.
  `#/profile` is canonical; `#/home` remains a legacy alias.
- **Career** — **vertical timeline**, newest→oldest by start date (`CAREER_ORDER`),
  accordion; current `cobre` role expanded by default; org logo per role.
  Cobre is the current SRE and Forward Deployed Engineer role (ACTIVE, from
  NOV 2026). The Credicorp platform-lead role closed in SEP 2026 (no ACTIVE badge).
  Career holds professional experience and academic activities. Degree records
  stay on Education. Community roles live on their own screen.
- **Community** — vertical timeline, newest→oldest. Co-founder of Platform
  Engineering Perú is expanded by default and links to
  https://platformengineering.pe/en/. DevSecOps Space, the DevOps Institute
  and the AI & Robotics Lab moved here from Career.
- **Speaking** — **no horizontal scroll**: a photo-dominant Mission Reel with a
  vertical roster and an exact-venue, draggable Natural Earth globe. Venue
  acquisition is cyan; SVG country marks and the 2026→2024 chronology remain.
  All talks stay **newest→oldest** and the section background stays visible.
- **Projects** — a Fibonacci ring of the eight repositories. Each card is a
  theme plate with its motif and a readable name. The headline shares the
  ring's center. Left alone the ring turns slowly, and drag turns the cards
  around the words. Every plate and the headline stay inside the stage. A short scroll of this
  screen dollies in, and a card opens its blueprint and repository link. A flat
  grid is the same eight, read in rows.
- **Education** — academic only (UNI, MIT Professional Education, Hanyang), each with a logo. HYCU is in progress with expected completion in 2027. The local default is a three-volume exhibition. The Activities switch uses the academic career group. Test both views with qa/activities.py. Preserve keyboard navigation, reduced motion and the phone layout with the record below the book.
- **Certifications** — one stable ECharts **radial-reference credential atlas**:
  centre star, broad named category band, deliberate gutter and thin 62-cell
  credential corona, lifted as a shallow isometric/neon instrument. Compact SVG
  category diamonds share the band's outer orbit (keep chart + logos). Native
  `rootToNode` focus expands one category with complete outside names and equally
  sized badge/issuer marks inside a reserved top/bottom label lane while the
  registry filters in place; native and custom roll-up paths must restore the
  same complete overview state. Its centre star opens a five-item Featured
  signal rail with one compact live credential plate, not another table.
- **Contact** — exclusive location of the CV download, beside Save contact; no vertical scroll.

## 5. Content & i18n

- Edit **`src/data/content.js`** — do not hard-code copy in components.
- Translatable fields are `{ en, es }`; resolve with `L(field, lang)`.
- UI chrome copy lives in `src/i18n.js` (`STRINGS[lang]`). Add every new key to
  **both** `en` and `es` (a test enforces parity).
- Language and theme are in the upper controls beside motion and sound. Use the translation icon with a chevron and mark the active option inside the menu. Both are persisted,
  overridable via `?lang=es` / `?theme=dark`.

## 6. Assets (user-supplied images)

All under `public/assets/`, auto-detected by filename, with graceful fallbacks
(glyphs / gradients). **Never block on a missing asset.** Certification category
marks are the deliberate exception: their framed slots stay empty, not broken,
until the real logo is supplied. The full checklist the owner fills in lives in
**`public/assets/ASSETS.md`**:
`bg/<screen>.jpg` (per-section background), `talks/<slug>.jpg`,
`certs/<icon>.svg` (category + issuer logos), `orgs/<slug>.svg`
(company/institution logos), `brands/credly.png` + `brands/linkedin.png` (link marks),
`profile.png`, CV pdf. Technology slugs remain
stable content identifiers but the text-first Profile directory needs no logo upload.
`assets/zero.svg` is the browser icon.

## 7. Design decisions — do NOT regress these

- Studio reuses BioDeck alongside six interactive skill layers. The earlier capability directory applies only to ?home=classic. Validate both contact codes with qa/contact_qr.py. Confine the holographic gradient to the small QR foreground and leave the enlarged code static. Keep the subtle Contact reflection behind the full-opacity wave, portrait, text and QR and respect reduced motion.

Local copy override. Optional ?compare=1 lets visitors switch backgrounds in place. The bg parameter accepts original, ink, tide or film. V17 layers photographs beneath the section treatments and defaults to tide on Profile and Contact, film on Career and Education and ink elsewhere. Studio and Seasons are the defaults. Seasons shows one year at a time and links physical talks to the globe. Mobile uses two rows of four destinations, a search-first registry and an on-demand category map. Use foil engravings on book covers and original full-color logos in the detail panel. Projects offers Wave, Shelf and Arc. Contact ends with the ribbon. Keep its social and email icons consistent with HomeStudio. Use ?home=classic&tour=classic&bg=original to inspect legacy variants. These local defaults supersede older descriptions below. The wave stays still with reduced motion enabled. The Studio home features the current Cobre role, a swipeable photo gallery linking to individual talks, and direct navigation via experience, talks and certifications. The classic home remains available. Speaking includes the virtual InnerSource Summit 2026 session and offers two local previews with a full globe, ?tour=atlas for all years and ?tour=agenda for the selected year. Certifications keeps the nine-category radial atlas, filters the registry by name, category, issuer, level or year, shows a selected credential in the hub and offers a keyboard-accessible shortcut to the five highlights. Education uses engraved marks on covers and the original full-color logos in details. Career badges can swing across the column boundary during drag and release while the detail panel remains interactive. Community uses four glass interpretations of the original logos. Projects prints names on all nine sleeves, enlarges the selected case and keeps metadata beside the collection. Preserve the new defaults in src/gallery with eight badges in a vertically scrolling career view with a left detail panel, a full timeline option, community sculptures with prominent role labels and nine WebGL CD cases including ShadowClick in Wave by default in both languages and themes. Keep the photographic backdrops and illustrated CD inserts. Display technical credits only when a case is open. Keep the floating section dock, light/dark switch, turquoise default accent, and optional palette picker.


These were settled through iteration; changing them needs the owner's OK.

1. Use a real framework (React) — **no** vanilla-JS rewrite.
2. Detroit: Become Human menu aesthetic, teal accent, formal content. Profile uses Space Grotesk for display, Source Sans 3 for reading and IBM Plex Mono for technical labels.
3. Light **and** dark themes; EN **and** ES. Dark mode preserves a clear
   `--ink` → `--dim` → `--faint` hierarchy that meets SPEC G12; do not return
   body copy or microcopy to low-contrast gray.
4. Certifications = one stable ECharts sunburst **and** SVG logos (keep both).
   Preserve the reference-derived hierarchy: centre → broad named categories →
   gutter → thin credential corona → outside focus labels. Circular category controls with brand marks or outline icons
   share one exact outer orbit, category names use a separate inner orbit with
   at least 23% diameter clearance (hyphenated names may wrap), focused
   credential marks share the corona midpoint, and both marks use the same
   compact 22px artwork box. Its theme-aware diagonal faces,
   displaced circular deck and restrained neon rim create shallow isometric depth
   without duplicating the chart. The overview paints that finished frame at
   once, and the SVG sectors do not carry per-cell shadow filters. Category focus uses native `rootToNode`
   expansion; ECharts' ancestor roll-up, both BACK controls and Escape all reset
   React overlays to overview, and become instant under reduced motion. Do not
   replace this with a second chart or a container-only transition. Keep enough
   proportional space inside the ECharts viewport for every focused outside name
   at desktop and mobile widths. On desktop, keep the atlas track capped at
   700px and its registry gap at 14px or less. Certifications inherits the same
   compact title reserve as every titled route. Common 1440×900
   and 1512×982 laptop layouts use a 680px atlas track and one shared 560–650px
   field with a 76% radial face, so the complete circle and registry meet the
   fixed navigation's upper rule without a residual strip. The registry
   outer height and 112px header/action lane never change between overview and
   category focus; only its ledger scrolls. Stack both surfaces at 1080px and
   below. Tooltip plates use the body portal and a confined lateral lane so they
   always clear the React-owned wheel overlays. Featured
   credentials remain one accessible five-item signal rail + one compact live
   plate; Platform Engineering Certified Practitioner is the initial signal,
   Arrow/Home/End stay local to the rail, and a separate control locates it in
   the atlas without making tab exploration jump the page. Credly's official
   mark is verification-link chrome only; never present it as a category,
   credential badge or issuer in the atlas/registry.
5. Career is a **vertical** timeline; contains no education.
- Check desktop Education background alignment and unchanged mobile framing with qa/honors.py.
- Set the expertise scroll position before capturing the incoming Profile. Verify with qa/profile_return.py.
- Keep section changes direct, without interstitial artwork or artificial waits. Keep outgoing and incoming text in separate time windows. Verify the element timings in both directions with qa/section_change.py.
- Use src/hooks/motionPreference.js for shared motion preferences. Verify motion and CD metadata with qa/transit.py. Refresh src/gallery/repositories.json from public GitHub repository fields when the collection changes. Keep the local preview independent of network access.
- Career uses native vertical scroll with a horizontal cord per row and no side connectors, newest on the left. Current roles retain the light credential and branded print, sharing only the holographic texture with Contact. Keep a plain status with a small teal dot. Never fade or scale rows on scroll. Verify with qa/career_swipe.py. Profile uses one portrait and a centered four-card folder (qa/expertise.py). Keep the vertical timeline as a secondary view. Check collapsed and focused states with qa/edges.py and qa/flows.py. Keep CD artwork separate from foil. Verify official marks in qa/discs.py and project destinations in qa/disc_links.py. Profile and Projects have no background portrait. Verify the shared typed role line with qa/home_roles.py. Verify the Community stage framing with qa/community_frame.py. UNI honors use a foil shield, with a related rim on featured credentials. The speaking list includes the current talk and counts distinct annual locations. Verify honors and desktop photo framing with qa/honors.py.
6. Keep the default year filter independent of globe focus. Run qa/tour_fit.py to verify the desktop tour fits without scrolling and the globe stays the same size across years. Speaking keeps the full globe, annual filters, an event photo, chronology and flag buttons beside the globe (qa/seasons.py). Virtual sessions may show country-level anchors when confirmed. Use layout=duo or layout=focus to compare the speaking proposals.
7. Full name includes **SALAS**.
8. Use the existing photographic assets behind a masked gradient. Keep the profile portrait fully visible on mobile and stop ambient effects for reduced motion.
9. Use matching outline marks for Azure, GitHub and Red Hat. Show all 62 certifications in 9 categories. Keep the holographic reflection separate from interactive targets and static for reduced motion.
10. Keep the once-per-session NieR-style boot terminal (a monospace system log
    that types itself out line by line, under one second including fade, dismissible on input). The app is
    mounted underneath immediately. Prepare other sections during idle time,
    keep the inactive stages inert and preserve their scroll and graphics.
    Run qa/warm.py and qa/navigation.py for timing, reuse and history checks. No decorative line/ornament is drawn across the page on navigation.
    Titled routes use the compact Certifications-derived chrome calibration:
    24px desktop top inset, 18px rule gap and one
    `clamp(150px, 17vh, 166px)` stage boundary. Speaking and Projects top-align
    their composite command kickers to that boundary. Scrolling content is
    clipped below, never rendered behind, the fixed heading; Profile keeps its
    original untitled chrome/boundary and Contact shares the title geometry while
    remaining viewport-locked.
11. Reduced-motion skips the boot terminal and ambient effects, keeps the first
    Profile role static, resolves capability focus instantly and makes every
    content reveal immediately visible.
12. Projects is a **source sphere**: the eight repositories sit on a Fibonacci
    ring and the headline stays on that ring's center (`margin-left: calc(var(--hw) / -2)`
    and `.inner { translateY(-50%) }`; the frame transform never recenters it).
    Left alone the ring turns slowly; drag takes over, this screen's 16% scroll
    dollies in, and a card opens its blueprint plus the real link.
    Size the ring so every plate and the full headline stay inside the stage.
    Every plate keeps its short name in full, in `--ink` on `--panel-solid`, in
    both themes. Reduced motion holds the ring still. Hyperion still opens
    https://0vas.github.io/hyperion/. Platform Engineering Perú opens
    https://platformengineering.pe/en/ and also links its repository. A flat grid is the alternate reading.
    Do not reintroduce the rejected source topology, affinity graph, diamond
    cloud, telemetry dashboard, boxed specimen frame, watermark or marching border.
13. Contact reveals a vCard with a folding particle surface that settles into a ribbon over 7.2 seconds. Keep contact actions available and allow vertical overflow on small devices.
14. The favicon uses the Orbit O with its purple dot at the lower right at public/assets/zero.svg. Keep zero-32.png and zero-180.png in sync with the vector.
15. Profile capabilities use one minimal, vanilla (HTML/CSS) two-pane Capability
    Directory — a left roster of six equal domain rows and a right pane of the
    selected domain's technology chips. Do NOT reintroduce ECharts/canvas here,
    nor a fact table, the old flat skill-chip grid, treemap, radar or a second
    radial atlas. Real technology counts are shown only as text—never area,
    intensity or an invented skill score. The roster is the sole selector: no
    isometric plates, scan effects, duplicate keyboard rail or status readout.
    The panes always show one selected domain (there is no empty overview state).
    The list is a `role="listbox"`/`role="option"` with `aria-activedescendant`
    and an `aria-live` announcement; Click/tap, Arrow/Home/End keyboard
    navigation, light/dark and mobile (stacked panes, no horizontal overflow)
    all preserve the same complete content. Reduced-motion drops the detail fade.

## 8. TDD workflow (how to iterate safely)

1. Read `SPEC.md` — the acceptance criteria.
2. Before/while changing behavior, add or update a criterion in `SPEC.md` and its
   assertion in `src/__tests__/spec.test.js`.
3. Implement.
4. `npm test` must pass; `npm run build` must succeed.
5. Add a `CHANGELOG.md` entry under `[Unreleased]`.
6. Verify visually (see §9) before declaring done.

## 9. Visual verification

Drive the built app and screenshot it:

```bash
npm run build && (python3 -m http.server 8005 --directory dist &)
"<chrome>" --headless=new --hide-scrollbars --force-prefers-reduced-motion \
  --window-size=1440,900 --screenshot=out.png \
  --virtual-time-budget=8000 "http://localhost:8005/#/certifications"
```

**Mobile gotcha:** headless Chrome uses a ~500px CSS viewport even at
`--window-size=390`, so 390-wide screenshots look falsely clipped on the right.
Verify mobile at `--window-size=500,900`, or assert `scrollWidth == clientWidth`.

## 10. Coding conventions

- Match existing patterns: `<Reveal>` for entrance, `L()` for text, `AssetIcon`
  for any logo/photo that the owner will supply.
- Keep CSS in `src/styles/app.css`; use the design tokens from `theme.css`
  (`var(--accent)`, `var(--ink)`, `var(--panel)`, …) — never hard-code colors so
  light/dark keep working. ECharts colors come from `theme-colors.js`.
- Flex/grid children that hold text need `min-width: 0` (avoid overflow bugs).
- Keep it dependency-light; prefer the existing libs over adding new ones.

## 11. Deploy

`main` → GitHub Actions (`.github/workflows/deploy.yml`) builds and publishes to
GitHub Pages. Custom domain **0vas.com** is configured in Settings → Pages (the
Pages setting is authoritative for the Actions workflow; see `README.md` for
DNS). Production is HTTPS-only: wait for the apex + `www` certificate, enable
**Enforce HTTPS**, then verify the HTTP redirect and certificate SAN before
calling a deployment healthy.
Do not commit or push unless the owner asks.
