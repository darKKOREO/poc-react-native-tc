# Presentation Mode — project list screen

## Context

The ScAsset module currently has a "Present" tab (`ScHeader` → route `ScPresent`)
that opens `PresentScreen.tsx`: a single-project hero view with a sidebar of
suggestion cards. The user wants this replaced with a new **"Presentation Mode"**
project catalog, matching `assets/present_mode-project_list.png`: a dark
"Presentation View" top bar over a grid of project cards, each showing a price
range badge, tag, name, location, and a "นำเสนอโครงการนี้" call-to-action.

Per user decisions:
- Scope is the **project_list screen only**. The overview/gallery screens shown
  in the other two reference images (`present_mode-project_overview.png`,
  `present_mode-project_Gallery.png`) are out of scope for now — selecting a
  card simply navigates to the existing `ScProjectDetailScreen`.
- This screen **replaces** `PresentScreen.tsx` at the existing `ScPresent` route
  (no navigation/type changes needed — `ScHeader`'s "Present" tab already points
  there).
- Every project card must be D-pad focusable (TV requirement), using the
  existing `Focusable` component (`src/components/Focusable`).

## 1. `src/screens/ScAsset/data.ts` — add a price-range formatter

Add `formatPriceRange(from: number, to: number): string` alongside the existing
`formatPriceShort`/`formatPriceThai`/`formatPriceFull` helpers, producing e.g.
`"฿12.5 - 35M"` (same `M`-suffix convention as `formatPriceShort`, just for a
range).

## 2. `src/screens/ScAsset/theme.ts` — add a small dark "presentation" palette

Add a `presentationTheme` export with the handful of dark colors needed for this
screen (background, surface/card, border, text, muted text). Reuse
`scTheme.colors.primary` for the orange accents and `scFocusOutline` (already
defined) as the TV focus style — it's a border-only highlight that works on dark
backgrounds too.

## 3. New component: `src/screens/ScAsset/components/ProjectGridCard.tsx`

A vertical grid card (distinct from the existing horizontal `ProjectCard`):
- `Focusable` wrapper, `focusedStyle={scFocusOutline}`, accepts `hasTVPreferredFocus`.
- Image with two overlay badges: tag badge (`project.tag`, top-left) and price
  badge (`formatPriceRange(project.priceFrom, project.priceTo)`, bottom-left of
  image, orange background).
- Below the image: project name, `📍 {location}`, and a small
  "▸ นำเสนอโครงการนี้" CTA line.
- `onPress` prop, called by the parent to navigate.

## 4. Rewrite `src/screens/ScAsset/PresentScreen.tsx`

Replace the entire hero/sidebar implementation with the new list screen, keeping
the exported component name `ScPresentScreen` (so `navigation/index.tsx` needs no
changes):

- Dark top bar (`presentationTheme.colors.background`): "&SC" logo, an active
  orange "Presentation View" mode badge (static indicator), a grey "ปิดนำเสนอ"
  pill, and a circular "✕" close button — both the pill and the "✕" are
  `Focusable` and call `navigation.goBack()`, styled with `scFocusOutline`.
- A disabled-looking search bar below the top bar with placeholder
  "เลือกโครงการที่ต้องการนำเสนอลูกค้าที่นี่" (visual only, matches the
  reference image).
- A `FlatList` of `SC_PROJECTS`, `numColumns={3}`, rendering `ProjectGridCard`
  for each project. The first card gets `hasTVPreferredFocus`. `onPress`
  navigates to `ScProjectDetail` with `{ projectId: item.id }`.

Remove now-unused imports/styles from the old implementation (`Animated`,
`PanResponder`, `useWindowDimensions`, `ScHeader`, `ProjectCard`, `scFocusRing`,
etc.) as part of this rewrite.

## Verification

- `npx tsc --noEmit` — no type errors.
- On the Android TV emulator: from any ScAsset screen, navigate to the "Present"
  tab via D-pad → confirm the new dark project-list grid renders, the first card
  is focused by default, D-pad moves focus between cards with a visible outline,
  and pressing a card opens `ScProjectDetail` for that project. Confirm the "✕"
  / "ปิดนำเสนอ" controls are reachable and navigate back.
