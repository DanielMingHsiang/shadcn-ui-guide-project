# useIsMobile (`hooks/use-mobile.ts`) — authored guide

> Non-official. Source: `hooks/use-mobile.ts` (installed by the CLI with `sidebar`). Registry item: `public/r/use-mobile.json`.

## What it does

`useIsMobile(): boolean` returns `true` when the viewport is narrower than **768px** (`MOBILE_BREAKPOINT`), and updates on resize through `matchMedia("(max-width: 767px)")`.

## Used by

`components/ui/sidebar.tsx`: on mobile the sidebar renders as a Sheet instead of a fixed column. If you copy `sidebar.tsx` manually, copy this hook too (`reference/components/sidebar/deps.md`).

## Usage

```tsx
"use client"
import { useIsMobile } from "@/hooks/use-mobile"

export function ResponsiveActions() {
  const isMobile = useIsMobile()
  return isMobile ? <MobileMenu /> : <DesktopToolbar />
}
```

## Caveats

- **First render is `false`.** The state starts as `undefined` (coerced to `false`) and is set in an effect, so on the server and on the first client render every user is "desktop". For layout differences that must not flash, prefer CSS breakpoints (`md:hidden`, `max-md:flex-col`) and use the hook only for behavior (which component to mount).
- **Client only.** It uses `window`, so call it from a `"use client"` component in Next.js. In Vite every component is a client component.
- **One breakpoint.** To change it, edit `MOBILE_BREAKPOINT` (the sidebar follows); keep it aligned with Tailwind's `md` (768px) unless you change both.
