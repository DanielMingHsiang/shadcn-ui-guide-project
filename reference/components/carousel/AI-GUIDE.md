---
component: carousel
category: Data display
primitive: none
related: [card, scroll-area, tabs, button]
authored: true
---

# Carousel — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/carousel.tsx`

## 1. When to use

Use **Carousel** for a swipeable, one-axis strip of similar slides where only some are visible at a time: product images, testimonial cards, a feature tour, a horizontal row of cards on mobile. It wraps **Embla Carousel** (`embla-carousel-react` 8.6.0 in this repo); plugins such as `embla-carousel-autoplay` 8.6.0 plug in through `plugins`. Not Base UI: the only Base UI piece is the `Button` used by `CarouselPrevious` / `CarouselNext`.

Composition: `Carousel` › `CarouselContent` › `CarouselItem`…, plus `CarouselPrevious` / `CarouselNext`.

| Need | Use instead |
|---|---|
| All items should stay reachable without paging (long lists, chips) | ScrollArea with a horizontal scrollbar |
| Switch between labeled panels | Tabs |
| A grid of cards on desktop | a CSS grid; use Carousel only on small screens if needed |
| Image zoom / lightbox | Dialog with an image |

Official demos: `registry/examples/carousel-demo.tsx`, `carousel-size.tsx` (`basis-1/3`), `carousel-spacing.tsx`, `carousel-orientation.tsx` (vertical), `carousel-api.tsx` ("Slide x of y"), `carousel-plugin.tsx` (Autoplay), `carousel-rtl.tsx`, `carousel-multiple.tsx` (unreferenced); all variants in `registry/showcase/carousel-example.tsx`. Dot pagination with `scrollTo` and listener cleanup (no official demo): `snippets/carousel-dots.tsx`.

## 4. Styling & customization

- **Slide size.** `CarouselItem` is `basis-full`; set `basis-1/2`, `md:basis-1/2 lg:basis-1/3`, etc. on each item (`registry/examples/carousel-size.tsx`).
- **Gap.** The built-in gap is `-ml-4` on the inner track and `pl-4` on items (vertical: `-mt-4` / `pt-4`). Change both together: `CarouselContent className="-ml-2"` + `CarouselItem className="pl-2"` (`registry/examples/carousel-spacing.tsx`). `className` on `CarouselContent` lands on the inner flex track; the outer `overflow-hidden` viewport has no className hook.
- **Vertical.** `orientation="vertical"` sets Embla `axis: "y"`; give `CarouselContent` a fixed height (`h-[270px]` in `registry/examples/carousel-orientation.tsx`), otherwise nothing scrolls. Arrows rotate 90° and move above/below.
- **Arrows.** `CarouselPrevious` / `CarouselNext` are rounded Buttons (outline variant, icon-sm size) positioned outside the slides (`-left-12` / `-right-12`). Leave horizontal room (`px-12` on a wrapper or a `max-w-*` on the root) or reposition with `className` (`left-2 top-1/2`). They pass through Button props, including `variant` and `size`.
- **Options.** `opts` takes Embla options (`align: "start"`, `loop: true`, `slidesToScroll`, `direction`); `axis` is always derived from `orientation`.
- **API.** `setApi` gives the Embla API: `scrollPrev/Next()`, `scrollTo(i)`, `selectedScrollSnap()`, `scrollSnapList()`, `canScrollPrev/Next()`, `on/off("select" | "reInit", fn)`. Inside the carousel, `useCarousel()` returns `api`, `scrollPrev`, `scrollNext`, `canScrollPrev`, `canScrollNext`, `orientation` and `opts` for custom controls.
- **Autoplay.** `Autoplay({ delay, stopOnInteraction, stopOnMouseEnter, stopOnFocusIn, playOnInit, … })`; keep the plugin in `useRef` so it is not recreated per render, and call its `stop` / `reset` / `play` (`registry/examples/carousel-plugin.tsx`).
- **RTL.** Set both `dir` and `opts={{ direction: dir }}`; flip arrow icons with `rtl:rotate-180` (`registry/examples/carousel-rtl.tsx`). The RTL file `components/ui-rtl/carousel.tsx` uses logical positions and flips the chevrons.
- **Slots.** `carousel`, `carousel-content` (viewport), `carousel-item`, `carousel-previous`, `carousel-next`.
- **Tokens.** Only through Button (`--border`, `--background`, `--ring`, `--muted`) and slide content (`reference/theming/tokens.md`).

## 7. Pitfalls

- **Arrows clipped or invisible.** Symptom: no buttons, or they overlap page edges. Cause: positioned at `-left-12` / `-right-12` outside a `w-full` root in an `overflow-hidden` parent. Fix: horizontal padding around the carousel or move the buttons inside with `className`.
- **Recreating the plugin each render.** `plugins={[Autoplay()]}` inline creates a new plugin every render and restarts Embla. Fix: `React.useRef(Autoplay({ delay: 2000 }))` and pass `plugins={[plugin.current]}`.
- **Event listener leak.** `carousel-api.tsx` calls `api.on("select", …)` without `off`. Fix: return a cleanup that calls `api.off` (`snippets/carousel-dots.tsx`).
- **Keyboard only on the x-axis.** The root handles ArrowLeft/ArrowRight only (also in vertical mode and also in RTL, where left still means previous). Fix: add your own `onKeyDown` for ArrowUp/ArrowDown if vertical keyboard paging matters.
- **Vertical carousel does not move.** Cause: `CarouselContent` has no height. Fix: fixed `h-*` on `CarouselContent`.
- **`asChild` on arrows.** They are Base UI Buttons: customise with `className`, `variant`, `size`, or build your own control that calls `scrollPrev` from `useCarousel()`. If you render them as a non-button element via `render`, also set `nativeButton={false}`.
- **Remote images.** Slides with CDN images break offline. Fix: local files (`/placeholders/image.svg`) or app-served assets; with `next/image` keep explicit `width`/`height` (Vite: plain `<img>`).
- **Server Components.** `carousel.tsx` is `"use client"` (Embla hook); put data fetching in the parent server component and pass slides as children.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/carousel.json` (contains `button`). Demos also use `card.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `embla-carousel-react` (8.6.0), `embla-carousel-autoplay` (8.6.0, only for autoplay), `lucide-react`, `@base-ui/react`, `class-variance-authority`, `cn`.
- [ ] Tokens used by Button (`--border`, `--background`, `--ring`, `--muted`) exist (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Existing customized `components/ui/carousel.tsx` / `components/ui/button.tsx` in the target were not overwritten (diff first; `reference/target-project-snippet.md`).
