# Waypoint — design.md

> **Single source of truth for UI.** Waypoint is an AI-powered autonomous travel planning and booking website. It uses **Material Design 3 (M3)** — https://m3.material.io — with no other design language mixed in. Where this file is silent, follow the official M3 spec. Where this file differs from M3, this file wins (only brand colour, brand illustration, and the travel-specific patterns in §12).
>
> Colour note: tonal palettes below were generated from the five brand hex values (Sage `#ACC4B5`, Terracotta `#CF8262`, Mustard `#E1C078`, Ivory `#ECEADD`, Charcoal `#29322D`). They were derived numerically from those hex values; if the reference image yields slightly different samples, re-seed the palettes in the Material Theme Builder and replace §3 only.

---

## 0. Rules for AI coding agents (read first)

1. Use **only** `--md-sys-*` tokens (§3–§7). Never hard-code hex, px radii, shadows, or durations in components.
2. Prefer **Material Web (`@material/web`)** components; if unavailable, rebuild with the exact anatomy in §9.
3. Colour roles: `primary` = sage (brand, main actions), `secondary` = mustard-tinted neutral (supporting UI, selected filters/nav), `tertiary` = terracotta (AI, highlights, "Plan with AI", promotions), `sun` = mustard accent (ratings, deals, warnings).
4. Depth comes from **tonal surface containers first**, shadows second (§6).
5. One filled primary action per view region. Never two filled buttons side by side.
6. Every interactive element: 48×48dp minimum target, visible focus ring, all 6 states (§8).
7. Both themes and all 5 window size classes must work before a screen ships.
8. Avoid: glassmorphism, blurred backdrops, gradients (except M3 scrims), neon, drop-shadow on text, non-M3 component shapes, custom icon sets, emoji as icons.

---

## 1. Principles

| Principle | Rule |
|---|---|
| Welcoming | Ivory surfaces, generous whitespace, friendly copy, organic illustration accents. |
| Premium | Restraint: 1 accent per region, large type for key moments, high-quality photography. |
| Spacious | 4dp grid; sections separated by 48–64dp on expanded; cards padded 16–24dp. |
| Trustworthy | Prices, taxes, cancellation, and AI actions are always explicit and reversible until confirmed. |
| Accessible | WCAG 2.2 AA minimum; AAA for body text in light theme (≥7:1 achieved, see §3.4). |

---

## 2. Brand → M3 role mapping

| Brand colour | Hex | Tone | Where it lives |
|---|---|---|---|
| Sage Green | `#ACC4B5` | ≈ primary 80 (`#A3D1B6`) | Dark-theme `primary`; light-theme `primaryContainer` family; illustration fill |
| Terracotta | `#CF8262` | ≈ tertiary 60 (`#D17A56`) | `tertiary` family (light 40 = `#974727`); AI highlights; illustration |
| Mustard | `#E1C078` | ≈ sun 80 (`#E6C274`) | `sun` custom role; ratings, deals; illustration |
| Warm Ivory | `#ECEADD` | ≈ neutral 92 | Light `surface-container-high`; page warmth |
| Deep Charcoal | `#29322D` | ≈ neutral-dark 20 | Dark `surface-container-high`; text-on-illustration lines |

Raw brand hexes are exposed as `--wp-brand-*` for **illustrations and decorative fills only**; they never carry text.

---

## 3. Colour

### 3.1 Reference tonal palettes (`--md-ref-palette-*`)

```css
:root {
  /* primary */
  --md-ref-palette-primary0: #000000;
  --md-ref-palette-primary10: #002110;
  --md-ref-palette-primary20: #0D3723;
  --md-ref-palette-primary30: #264F39;
  --md-ref-palette-primary40: #3D6750;
  --md-ref-palette-primary50: #568068;
  --md-ref-palette-primary60: #6F9A81;
  --md-ref-palette-primary70: #89B59B;
  --md-ref-palette-primary80: #A3D1B6;
  --md-ref-palette-primary90: #BFEDD1;
  --md-ref-palette-primary95: #CDFCDF;
  --md-ref-palette-primary98: #E8FFF1;
  --md-ref-palette-primary99: #F3FFF8;
  --md-ref-palette-primary100: #FFFFFF;

  /* secondary */
  --md-ref-palette-secondary0: #000000;
  --md-ref-palette-secondary10: #241A00;
  --md-ref-palette-secondary20: #3A2F16;
  --md-ref-palette-secondary30: #52452B;
  --md-ref-palette-secondary40: #6B5D41;
  --md-ref-palette-secondary50: #847559;
  --md-ref-palette-secondary60: #9F8F71;
  --md-ref-palette-secondary70: #BAA98B;
  --md-ref-palette-secondary80: #D6C4A5;
  --md-ref-palette-secondary90: #F3E0C0;
  --md-ref-palette-secondary95: #FFEFD4;
  --md-ref-palette-secondary98: #FFF9EF;
  --md-ref-palette-secondary99: #FFFCF7;
  --md-ref-palette-secondary100: #FFFFFF;

  /* tertiary */
  --md-ref-palette-tertiary0: #000000;
  --md-ref-palette-tertiary10: #321300;
  --md-ref-palette-tertiary20: #5A1C00;
  --md-ref-palette-tertiary30: #7A2F11;
  --md-ref-palette-tertiary40: #974727;
  --md-ref-palette-tertiary50: #B4603E;
  --md-ref-palette-tertiary60: #D17A56;
  --md-ref-palette-tertiary70: #EF946F;
  --md-ref-palette-tertiary80: #FFB598;
  --md-ref-palette-tertiary90: #FFDBCD;
  --md-ref-palette-tertiary95: #FEEDE7;
  --md-ref-palette-tertiary98: #FEF8F6;
  --md-ref-palette-tertiary99: #FEFCFB;
  --md-ref-palette-tertiary100: #FFFFFF;

  /* error */
  --md-ref-palette-error0: #000000;
  --md-ref-palette-error10: #420000;
  --md-ref-palette-error20: #680013;
  --md-ref-palette-error30: #930020;
  --md-ref-palette-error40: #BF002C;
  --md-ref-palette-error50: #EB123B;
  --md-ref-palette-error60: #FE535A;
  --md-ref-palette-error70: #FF8985;
  --md-ref-palette-error80: #FFB3AE;
  --md-ref-palette-error90: #FEDAD7;
  --md-ref-palette-error95: #FFEDEB;
  --md-ref-palette-error98: #FFF8F7;
  --md-ref-palette-error99: #FEFCFB;
  --md-ref-palette-error100: #FFFFFF;

  /* sun */
  --md-ref-palette-sun0: #000000;
  --md-ref-palette-sun10: #241A00;
  --md-ref-palette-sun20: #3E2E00;
  --md-ref-palette-sun30: #594400;
  --md-ref-palette-sun40: #755B0E;
  --md-ref-palette-sun50: #907328;
  --md-ref-palette-sun60: #AC8D41;
  --md-ref-palette-sun70: #C9A75A;
  --md-ref-palette-sun80: #E6C274;
  --md-ref-palette-sun90: #FFDF9F;
  --md-ref-palette-sun95: #FFEFD4;
  --md-ref-palette-sun98: #FFF9EF;
  --md-ref-palette-sun99: #FFFCF7;
  --md-ref-palette-sun100: #FFFFFF;

  /* neutral */
  --md-ref-palette-neutral0: #000000;
  --md-ref-palette-neutral4: #110E00;
  --md-ref-palette-neutral6: #151408;
  --md-ref-palette-neutral10: #1D1C13;
  --md-ref-palette-neutral12: #212017;
  --md-ref-palette-neutral17: #2B2A22;
  --md-ref-palette-neutral20: #323128;
  --md-ref-palette-neutral24: #3B3930;
  --md-ref-palette-neutral30: #48473E;
  --md-ref-palette-neutral40: #605F55;
  --md-ref-palette-neutral50: #79776D;
  --md-ref-palette-neutral60: #939186;
  --md-ref-palette-neutral70: #ADABA0;
  --md-ref-palette-neutral80: #C9C7BB;
  --md-ref-palette-neutral87: #DCDACF;
  --md-ref-palette-neutral90: #E5E3D7;
  --md-ref-palette-neutral92: #EAE8DD;
  --md-ref-palette-neutral94: #F0EEE2;
  --md-ref-palette-neutral95: #F3F1E5;
  --md-ref-palette-neutral96: #F6F4E8;
  --md-ref-palette-neutral98: #FCFAEE;
  --md-ref-palette-neutral99: #FEFDF1;
  --md-ref-palette-neutral100: #FFFFFF;

  /* neutral-variant */
  --md-ref-palette-neutral-variant0: #000000;
  --md-ref-palette-neutral-variant4: #0F0F00;
  --md-ref-palette-neutral-variant6: #141401;
  --md-ref-palette-neutral-variant10: #1C1C0F;
  --md-ref-palette-neutral-variant12: #202014;
  --md-ref-palette-neutral-variant17: #2A2B1E;
  --md-ref-palette-neutral-variant20: #313124;
  --md-ref-palette-neutral-variant24: #393A2C;
  --md-ref-palette-neutral-variant30: #474839;
  --md-ref-palette-neutral-variant40: #5F5F50;
  --md-ref-palette-neutral-variant50: #787869;
  --md-ref-palette-neutral-variant60: #919282;
  --md-ref-palette-neutral-variant70: #ACAC9C;
  --md-ref-palette-neutral-variant80: #C7C8B7;
  --md-ref-palette-neutral-variant87: #DBDBCA;
  --md-ref-palette-neutral-variant90: #E3E4D2;
  --md-ref-palette-neutral-variant92: #E9E9D8;
  --md-ref-palette-neutral-variant94: #EFEFDD;
  --md-ref-palette-neutral-variant95: #F2F2E0;
  --md-ref-palette-neutral-variant96: #F4F5E3;
  --md-ref-palette-neutral-variant98: #FAFAE9;
  --md-ref-palette-neutral-variant99: #FDFDEC;
  --md-ref-palette-neutral-variant100: #FFFFFF;

  /* neutral-dark */
  --md-ref-palette-neutral-dark0: #000000;
  --md-ref-palette-neutral-dark4: #04110A;
  --md-ref-palette-neutral-dark6: #0B1610;
  --md-ref-palette-neutral-dark10: #151D19;
  --md-ref-palette-neutral-dark12: #19211D;
  --md-ref-palette-neutral-dark17: #232C27;
  --md-ref-palette-neutral-dark20: #29322D;
  --md-ref-palette-neutral-dark24: #323B36;
  --md-ref-palette-neutral-dark30: #3F4944;
  --md-ref-palette-neutral-dark40: #57615B;
  --md-ref-palette-neutral-dark50: #6F7974;
  --md-ref-palette-neutral-dark60: #89938D;
  --md-ref-palette-neutral-dark70: #A3AEA7;
  --md-ref-palette-neutral-dark80: #BEC9C3;
  --md-ref-palette-neutral-dark87: #D1DDD6;
  --md-ref-palette-neutral-dark90: #DAE5DF;
  --md-ref-palette-neutral-dark92: #DFEBE4;
  --md-ref-palette-neutral-dark94: #E5F1EA;
  --md-ref-palette-neutral-dark95: #E8F3ED;
  --md-ref-palette-neutral-dark96: #EBF6F0;
  --md-ref-palette-neutral-dark98: #F0FCF5;
  --md-ref-palette-neutral-dark99: #F3FFF8;
  --md-ref-palette-neutral-dark100: #FFFFFF;

  /* neutral-variant-dark */
  --md-ref-palette-neutral-variant-dark0: #000000;
  --md-ref-palette-neutral-variant-dark4: #001208;
  --md-ref-palette-neutral-variant-dark6: #04170D;
  --md-ref-palette-neutral-variant-dark10: #101E17;
  --md-ref-palette-neutral-variant-dark12: #14231B;
  --md-ref-palette-neutral-variant-dark17: #1E2D25;
  --md-ref-palette-neutral-variant-dark20: #24342B;
  --md-ref-palette-neutral-variant-dark24: #2D3D34;
  --md-ref-palette-neutral-variant-dark30: #3A4A42;
  --md-ref-palette-neutral-variant-dark40: #516259;
  --md-ref-palette-neutral-variant-dark50: #6A7B71;
  --md-ref-palette-neutral-variant-dark60: #83958B;
  --md-ref-palette-neutral-variant-dark70: #9DAFA5;
  --md-ref-palette-neutral-variant-dark80: #B8CBC0;
  --md-ref-palette-neutral-variant-dark87: #CBDFD4;
  --md-ref-palette-neutral-variant-dark90: #D4E7DC;
  --md-ref-palette-neutral-variant-dark92: #D9EDE2;
  --md-ref-palette-neutral-variant-dark94: #DFF2E7;
  --md-ref-palette-neutral-variant-dark95: #E2F5EA;
  --md-ref-palette-neutral-variant-dark96: #E5F8ED;
  --md-ref-palette-neutral-variant-dark98: #EAFEF3;
  --md-ref-palette-neutral-variant-dark99: #F4FFF9;
  --md-ref-palette-neutral-variant-dark100: #FFFFFF;
  /* Raw brand (decorative only) */
  --wp-brand-sage: #ACC4B5;
  --wp-brand-terracotta: #CF8262;
  --wp-brand-mustard: #E1C078;
  --wp-brand-ivory: #ECEADD;
  --wp-brand-charcoal: #29322D;
}
```

### 3.2 System colour tokens — Light

```css
:root,
[data-theme="light"] {
  color-scheme: light;
  --md-sys-color-primary: #3D6750;
  --md-sys-color-on-primary: #FFFFFF;
  --md-sys-color-primary-container: #BFEDD1;
  --md-sys-color-on-primary-container: #002110;
  --md-sys-color-secondary: #6B5D41;
  --md-sys-color-on-secondary: #FFFFFF;
  --md-sys-color-secondary-container: #F3E0C0;
  --md-sys-color-on-secondary-container: #241A00;
  --md-sys-color-tertiary: #974727;
  --md-sys-color-on-tertiary: #FFFFFF;
  --md-sys-color-tertiary-container: #FFDBCD;
  --md-sys-color-on-tertiary-container: #321300;
  --md-sys-color-error: #BF002C;
  --md-sys-color-on-error: #FFFFFF;
  --md-sys-color-error-container: #FEDAD7;
  --md-sys-color-on-error-container: #420000;
  --md-sys-color-background: #FCFAEE;
  --md-sys-color-on-background: #1D1C13;
  --md-sys-color-surface: #FCFAEE;
  --md-sys-color-on-surface: #1D1C13;
  --md-sys-color-surface-variant: #E3E4D2;
  --md-sys-color-on-surface-variant: #474839;
  --md-sys-color-outline: #787869;
  --md-sys-color-outline-variant: #C7C8B7;
  --md-sys-color-shadow: #000000;
  --md-sys-color-scrim: #000000;
  --md-sys-color-inverse-surface: #323128;
  --md-sys-color-inverse-on-surface: #F3F1E5;
  --md-sys-color-inverse-primary: #A3D1B6;
  --md-sys-color-surface-dim: #DCDACF;
  --md-sys-color-surface-bright: #FCFAEE;
  --md-sys-color-surface-container-lowest: #FFFFFF;
  --md-sys-color-surface-container-low: #F6F4E8;
  --md-sys-color-surface-container: #F0EEE2;
  --md-sys-color-surface-container-high: #ECEADD;
  --md-sys-color-surface-container-highest: #E5E3D7;
  --md-sys-color-sun: #755B0E;
  --md-sys-color-on-sun: #FFFFFF;
  --md-sys-color-sun-container: #FFDF9F;
  --md-sys-color-on-sun-container: #241A00;
}
```

### 3.3 System colour tokens — Dark

```css
[data-theme="dark"] {
  color-scheme: dark;
  --md-sys-color-primary: #A3D1B6;
  --md-sys-color-on-primary: #0D3723;
  --md-sys-color-primary-container: #264F39;
  --md-sys-color-on-primary-container: #BFEDD1;
  --md-sys-color-secondary: #D6C4A5;
  --md-sys-color-on-secondary: #3A2F16;
  --md-sys-color-secondary-container: #52452B;
  --md-sys-color-on-secondary-container: #F3E0C0;
  --md-sys-color-tertiary: #FFB598;
  --md-sys-color-on-tertiary: #5A1C00;
  --md-sys-color-tertiary-container: #7A2F11;
  --md-sys-color-on-tertiary-container: #FFDBCD;
  --md-sys-color-error: #FFB3AE;
  --md-sys-color-on-error: #680013;
  --md-sys-color-error-container: #930020;
  --md-sys-color-on-error-container: #FEDAD7;
  --md-sys-color-background: #0B1610;
  --md-sys-color-on-background: #DAE5DF;
  --md-sys-color-surface: #0B1610;
  --md-sys-color-on-surface: #DAE5DF;
  --md-sys-color-surface-variant: #3A4A42;
  --md-sys-color-on-surface-variant: #B8CBC0;
  --md-sys-color-outline: #83958B;
  --md-sys-color-outline-variant: #3A4A42;
  --md-sys-color-shadow: #000000;
  --md-sys-color-scrim: #000000;
  --md-sys-color-inverse-surface: #DAE5DF;
  --md-sys-color-inverse-on-surface: #29322D;
  --md-sys-color-inverse-primary: #3D6750;
  --md-sys-color-surface-dim: #0B1610;
  --md-sys-color-surface-bright: #323B36;
  --md-sys-color-surface-container-lowest: #04110A;
  --md-sys-color-surface-container-low: #151D19;
  --md-sys-color-surface-container: #19211D;
  --md-sys-color-surface-container-high: #29322D;
  --md-sys-color-surface-container-highest: #323B36;
  --md-sys-color-sun: #E6C274;
  --md-sys-color-on-sun: #3E2E00;
  --md-sys-color-sun-container: #594400;
  --md-sys-color-on-sun-container: #FFDF9F;
}
```

Theme bootstrap (inline in `<head>`, prevents flash; user override persisted in cookie/localStorage):

```html
<script>
  (function(){var s=localStorage.getItem('wp-theme');
  var t=s||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
  document.documentElement.setAttribute('data-theme',t);})();
</script>
<meta name="theme-color" content="#FCFAEE" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0B1610" media="(prefers-color-scheme: dark)">
```

### 3.4 Verified contrast (WCAG ratios)

| Pair | Light | Dark | Requirement |
|---|---|---|---|
| on-primary / primary | 6.5 | 7.8 | ≥4.5 text |
| on-primary-container / primary-container | 13.3 | 7.2 | ≥4.5 |
| on-secondary-container / secondary-container | 13.3 | 7.2 | ≥4.5 |
| on-tertiary / tertiary | 6.5 | 7.7 | ≥4.5 |
| on-tertiary-container / tertiary-container | 13.2 | 7.3 | ≥4.5 |
| on-error-container / error-container | 13.2 | 7.2 | ≥4.5 |
| on-sun-container / sun-container | 13.3 | 7.2 | ≥4.5 |
| on-surface / surface | 16.3 | 14.3 | ≥4.5 |
| on-surface / surface-container-highest | 13.3 | 9.0 | ≥4.5 |
| on-surface-variant / surface-container-highest | 7.2 | 6.8 | ≥4.5 |
| primary text/icon / surface | 6.2 | 10.9 | ≥4.5 |
| outline / surface (borders, field outlines) | 4.3 | 5.8 | ≥3 non-text (1.4.11) |
| outline / surface-container-highest | 3.5 | 3.7 | ≥3 non-text |

Rules: body text uses `on-surface` / `on-surface-variant` only. Never place text on raw `--wp-brand-*` colours. `outline-variant` is decorative (dividers) — never the only indicator of a control boundary; use `outline` for fields.

### 3.5 Semantic usage

| Need | Token pair |
|---|---|
| Primary CTA (Search, Book, Pay) | `primary` / `on-primary` |
| AI features (Plan with AI, AI badge, AI suggestions) | `tertiary-container` / `on-tertiary-container` |
| Selected filter chip, active nav indicator, selected tab container | `secondary-container` / `on-secondary-container` |
| Success / confirmed | `primary-container` / `on-primary-container` + `check_circle` icon |
| Warning / price change / deal / rating | `sun-container` / `on-sun-container`; rating star colour `sun` |
| Error | `error`, `error-container`, `on-error-container` |
| Page background | `surface` |
| Section band alternate | `surface-container-low` |
| Cards (filled) | `surface-container-highest` (light: ivory-adjacent) |
| Cards (elevated) | `surface-container-low` + elevation 1 |
| Dividers | `outline-variant` |
| Scrim | `scrim` at 32% |

### 3.6 State layers (all interactive components)

Overlay colour = the component's content colour (`on-primary` on filled primary, `on-surface` on neutral, `primary` on text/outlined buttons).

```css
:root {
  --md-sys-state-hover-opacity: 0.08;
  --md-sys-state-focus-opacity: 0.10;
  --md-sys-state-pressed-opacity: 0.10;
  --md-sys-state-dragged-opacity: 0.16;
  --md-sys-state-disabled-container-opacity: 0.12;
  --md-sys-state-disabled-content-opacity: 0.38;
}
```

---

## 4. Typography

**Typeface:** `Roboto Flex` (fallback `Roboto`, `system-ui`, `sans-serif`) for brand and plain. Self-host with `font-display: swap`. Weights used: 400, 500 (700 only for Display emphasis via variable axis if needed). Never use more than one family.

```css
:root {
  --md-ref-typeface-brand: 'Roboto Flex', 'Roboto', system-ui, -apple-system, 'Segoe UI', sans-serif;
  --md-ref-typeface-plain: 'Roboto Flex', 'Roboto', system-ui, -apple-system, 'Segoe UI', sans-serif;
  --md-ref-typeface-weight-regular: 400;
  --md-ref-typeface-weight-medium: 500;
  --md-ref-typeface-weight-bold: 700;
}
```

### 4.1 M3 type scale (px = dp = 1rem/16)

| Role | Size / Line | Weight | Tracking | Waypoint usage |
|---|---|---|---|---|
| display-large | 57 / 64 | 400 | -0.25 | Homepage hero (expanded+ only) |
| display-medium | 45 / 52 | 400 | 0 | Hero (medium), confirmation moment |
| display-small | 36 / 44 | 400 | 0 | Hero (compact), booking reference |
| headline-large | 32 / 40 | 400 | 0 | Page titles |
| headline-medium | 28 / 36 | 400 | 0 | Section titles |
| headline-small | 24 / 32 | 400 | 0 | Card group titles, dialog titles |
| title-large | 22 / 28 | 400 | 0 | Top app bar, destination card title |
| title-medium | 16 / 24 | 500 | 0.15 | Hotel name in list, tabs (large) |
| title-small | 14 / 20 | 500 | 0.1 | Tabs, list overlines |
| label-large | 14 / 20 | 500 | 0.1 | Buttons, nav-drawer labels |
| label-medium | 12 / 16 | 500 | 0.5 | Chips, nav bar labels, badges |
| label-small | 11 / 16 | 500 | 0.5 | Captions on chips/map pins |
| body-large | 16 / 24 | 400 | 0.5 | Primary reading text, field input |
| body-medium | 14 / 20 | 400 | 0.25 | Secondary text, list supporting text |
| body-small | 12 / 16 | 400 | 0.4 | Helper text, legal |

```css
:root {
  /* Pattern: --md-sys-typescale-{role}-{font|size|line-height|weight|tracking} */
  --md-sys-typescale-display-large-size: 3.5625rem;  --md-sys-typescale-display-large-line-height: 4rem;    --md-sys-typescale-display-large-weight: 400; --md-sys-typescale-display-large-tracking: -0.015625rem;
  --md-sys-typescale-display-medium-size: 2.8125rem; --md-sys-typescale-display-medium-line-height: 3.25rem; --md-sys-typescale-display-medium-weight: 400; --md-sys-typescale-display-medium-tracking: 0;
  --md-sys-typescale-display-small-size: 2.25rem;    --md-sys-typescale-display-small-line-height: 2.75rem; --md-sys-typescale-display-small-weight: 400; --md-sys-typescale-display-small-tracking: 0;
  --md-sys-typescale-headline-large-size: 2rem;      --md-sys-typescale-headline-large-line-height: 2.5rem; --md-sys-typescale-headline-large-weight: 400; --md-sys-typescale-headline-large-tracking: 0;
  --md-sys-typescale-headline-medium-size: 1.75rem;  --md-sys-typescale-headline-medium-line-height: 2.25rem; --md-sys-typescale-headline-medium-weight: 400; --md-sys-typescale-headline-medium-tracking: 0;
  --md-sys-typescale-headline-small-size: 1.5rem;    --md-sys-typescale-headline-small-line-height: 2rem;   --md-sys-typescale-headline-small-weight: 400; --md-sys-typescale-headline-small-tracking: 0;
  --md-sys-typescale-title-large-size: 1.375rem;     --md-sys-typescale-title-large-line-height: 1.75rem;   --md-sys-typescale-title-large-weight: 400; --md-sys-typescale-title-large-tracking: 0;
  --md-sys-typescale-title-medium-size: 1rem;        --md-sys-typescale-title-medium-line-height: 1.5rem;   --md-sys-typescale-title-medium-weight: 500; --md-sys-typescale-title-medium-tracking: 0.009375rem;
  --md-sys-typescale-title-small-size: 0.875rem;     --md-sys-typescale-title-small-line-height: 1.25rem;   --md-sys-typescale-title-small-weight: 500; --md-sys-typescale-title-small-tracking: 0.00625rem;
  --md-sys-typescale-label-large-size: 0.875rem;     --md-sys-typescale-label-large-line-height: 1.25rem;   --md-sys-typescale-label-large-weight: 500; --md-sys-typescale-label-large-tracking: 0.00625rem;
  --md-sys-typescale-label-medium-size: 0.75rem;     --md-sys-typescale-label-medium-line-height: 1rem;     --md-sys-typescale-label-medium-weight: 500; --md-sys-typescale-label-medium-tracking: 0.03125rem;
  --md-sys-typescale-label-small-size: 0.6875rem;    --md-sys-typescale-label-small-line-height: 1rem;      --md-sys-typescale-label-small-weight: 500; --md-sys-typescale-label-small-tracking: 0.03125rem;
  --md-sys-typescale-body-large-size: 1rem;          --md-sys-typescale-body-large-line-height: 1.5rem;     --md-sys-typescale-body-large-weight: 400; --md-sys-typescale-body-large-tracking: 0.03125rem;
  --md-sys-typescale-body-medium-size: 0.875rem;     --md-sys-typescale-body-medium-line-height: 1.25rem;   --md-sys-typescale-body-medium-weight: 400; --md-sys-typescale-body-medium-tracking: 0.015625rem;
  --md-sys-typescale-body-small-size: 0.75rem;       --md-sys-typescale-body-small-line-height: 1rem;       --md-sys-typescale-body-small-weight: 400; --md-sys-typescale-body-small-tracking: 0.025rem;
}
/* Utility pattern */
.md-typescale-body-large { font: var(--md-sys-typescale-body-large-weight) var(--md-sys-typescale-body-large-size)/var(--md-sys-typescale-body-large-line-height) var(--md-ref-typeface-plain); letter-spacing: var(--md-sys-typescale-body-large-tracking); }
```

### 4.2 Responsive type rules
- Compact (<600): hero = display-small; page title = headline-medium.
- Medium (600–839): hero = display-medium; page title = headline-large.
- Expanded+ (≥840): hero = display-large; page title = headline-large.
- Max reading width: 65ch for body-large. Never set text below 11px. Support 200% text zoom without loss (use `rem`).
- Prices: `title-large` (list) / `headline-small` (detail) / `display-small` (checkout total). Use `font-variant-numeric: tabular-nums` for prices, times, and durations.
- Sentence case everywhere. No ALL CAPS, no letter-spaced uppercase labels.

---

## 5. Shape

M3 corner tokens. Components use their M3 default; do not invent other radii.

```css
:root {
  --md-sys-shape-corner-none: 0;
  --md-sys-shape-corner-extra-small: 4px;
  --md-sys-shape-corner-small: 8px;
  --md-sys-shape-corner-medium: 12px;
  --md-sys-shape-corner-large: 16px;
  --md-sys-shape-corner-large-increased: 20px;
  --md-sys-shape-corner-extra-large: 28px;
  --md-sys-shape-corner-extra-large-increased: 32px;
  --md-sys-shape-corner-extra-extra-large: 48px;
  --md-sys-shape-corner-full: 9999px;
}
```

| Component | Shape token |
|---|---|
| Buttons, search bar, switch, nav indicator, segmented outer | full |
| Cards (standard) | medium (12) |
| Destination image cards / carousel items | large (16) – extra-large (28) |
| FAB / small FAB / large FAB | large (16) / medium (12) / extra-large (28) |
| Chips | small (8) |
| Text fields (filled: top corners only; outlined) | extra-small (4) |
| Menus | extra-small (4) |
| Dialogs, bottom sheets (top), date picker | extra-large (28) |
| Side sheet | large (16) |
| Hero media container | extra-large (28) – extra-extra-large (48) |
| Snackbar | extra-small (4) |
| Images inside cards | match card minus padding, min `small` |

**Organic shapes (brand expression):** use the M3 shape library (cookie, scallop/flower, clover, pill, arch, soft-burst) as masks for **avatars, hero illustration frames, empty-state backdrops, and destination "stamps"**. Rules: decorative only, `aria-hidden="true"`, ≤2 per viewport, filled with `*-container` tokens or raw brand colours, never behind body text, never replacing a component's M3 shape.

---

## 6. Elevation

M3 uses **tonal elevation** (surface-container tokens) with small shadows only where needed.

```css
:root {
  --md-sys-elevation-level0: none;
  --md-sys-elevation-level1: 0 1px 2px rgb(0 0 0 / .30), 0 1px 3px 1px rgb(0 0 0 / .15);
  --md-sys-elevation-level2: 0 1px 2px rgb(0 0 0 / .30), 0 2px 6px 2px rgb(0 0 0 / .15);
  --md-sys-elevation-level3: 0 1px 3px rgb(0 0 0 / .30), 0 4px 8px 3px rgb(0 0 0 / .15);
  --md-sys-elevation-level4: 0 2px 3px rgb(0 0 0 / .30), 0 6px 10px 4px rgb(0 0 0 / .15);
  --md-sys-elevation-level5: 0 4px 4px rgb(0 0 0 / .30), 0 8px 12px 6px rgb(0 0 0 / .15);
}
```

| Level | dp | Use |
|---|---|---|
| 0 | 0 | Page, filled/outlined cards, nav bar/rail, text fields |
| 1 | 1 | Elevated card, modal bottom sheet, elevated button, sticky top app bar (scrolled) |
| 2 | 3 | Menus, search view docked, date picker docked |
| 3 | 6 | FAB (rest), snackbar, modal dialog, sticky booking summary on mobile |
| 4 | 8 | FAB hover |
| 5 | 12 | FAB pressed/drag, map pin selected card |

Dark theme: shadows remain, but depth is communicated by container tone (`surface-container-lowest` → `highest`). Do not add extra shadows to cards, chips, or images.

---

## 7. Spacing, grid, breakpoints

### 7.1 Spacing scale (4dp base)

```css
:root {
  --wp-space-1: 4px;  --wp-space-2: 8px;  --wp-space-3: 12px; --wp-space-4: 16px;
  --wp-space-5: 20px; --wp-space-6: 24px; --wp-space-8: 32px; --wp-space-10: 40px;
  --wp-space-12: 48px; --wp-space-16: 64px; --wp-space-20: 80px;
}
```

Intra-component gap 8; card padding 16 (compact) / 24 (≥600); between cards 16 (compact/medium) / 24 (expanded+); between page sections 48 (compact) / 64 (≥840); touch targets 48 with ≥8 between.

### 7.2 M3 window size classes

| Class | Width | Columns | Margin | Gutter | Primary nav | Panes |
|---|---|---|---|---|---|---|
| Compact | 0–599 | 4 | 16 | 16 | Navigation bar (bottom) | 1 |
| Medium | 600–839 | 8 | 24 | 16 | Navigation rail (80dp) | 1 (+ optional supporting pane as sheet) |
| Expanded | 840–1199 | 12 | 24 | 24 | Navigation rail (or expanded rail) | 2 (list-detail / supporting pane) |
| Large | 1200–1599 | 12 | 24 | 24 | Expanded rail / standard drawer (360) | 2–3 |
| Extra-large | ≥1600 | 12 | 24 | 24 | Standard drawer | 2–3 (content max-width 1440, centred) |

```css
:root {
  --wp-bp-medium: 600px; --wp-bp-expanded: 840px; --wp-bp-large: 1200px; --wp-bp-xl: 1600px;
  --wp-content-max: 1440px;
}
.wp-grid { display:grid; grid-template-columns: repeat(4, 1fr); gap: 16px; padding-inline: 16px; max-width: var(--wp-content-max); margin-inline:auto; }
@media (min-width: 600px)  { .wp-grid { grid-template-columns: repeat(8, 1fr); padding-inline: 24px; } }
@media (min-width: 840px)  { .wp-grid { grid-template-columns: repeat(12, 1fr); gap: 24px; } }
```

Use **canonical layouts**: *list-detail* (search results + detail/map), *supporting pane* (itinerary + map), *feed* (discovery). Panes reflow, never shrink below 360dp.

---

## 8. Interaction states

| State | Rule |
|---|---|
| Enabled | Base tokens. |
| Hover (pointer) | State layer 8% in content colour. Cursor `pointer`. |
| Focus (keyboard) | State layer 10% **plus** focus ring: 3px solid `secondary`, 2px offset, shape follows component (`outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px;` via `:focus-visible`). Never remove. |
| Pressed | State layer 10% + ripple (`300ms`, standard easing, centred on touch point). |
| Dragged | State layer 16%; elevation +2 levels. |
| Selected | Component-specific container (e.g. `secondary-container`) + leading check or filled icon; do not rely on colour alone. |
| Disabled | Container `on-surface` @12%, content `on-surface` @38%, no state layer, no elevation, `aria-disabled`. Provide reason in helper text when non-obvious. |
| Loading | See §8.1. |
| Error | `error` colour on outline/label/helper + `error` icon + text. Never colour alone. |

### 8.1 Loading
- **Button submit:** replace leading icon with 18dp circular progress (indeterminate), keep label, set `aria-busy`, disable repeat clicks, keep width fixed.
- **Page/section:** M3 **linear progress** (4dp, `primary` on `secondary-container` track) under the top app bar for navigation; **circular progress** (48dp, 4dp stroke) for blocking content under 2s.
- **Lists/cards >300ms:** skeleton = static placeholder blocks in `surface-container-highest`, radius matching the real element, **opacity pulse 1 → 0.6 → 1, 1.5s, standard easing**. No shimmer gradients.
- **AI work:** see §12.6 (progressive step list).
- Announce completion via `aria-live="polite"`.

---

## 9. Components

Dimensions follow M3 (dp = CSS px). All components use the tokens above.

### 9.1 Buttons
| Type | Container | Label | Elevation | Use |
|---|---|---|---|---|
| Filled | `primary` | `on-primary` | 0 | One main action per region (Search, Book, Pay) |
| Filled tonal | `secondary-container` | `on-secondary-container` | 0 | Secondary (Save trip, Compare) |
| Elevated | `surface-container-low` | `primary` | 1 | Over images/busy backgrounds |
| Outlined | transparent, 1dp `outline` | `primary` | 0 | Tertiary (Cancel, Back) |
| Text | transparent | `primary` | 0 | Low emphasis, dialogs, inline |
| AI action (custom) | `tertiary-container` | `on-tertiary-container` | 0 | "Plan with AI" only (an M3 tonal button re-coloured to tertiary) |

Spec: height 40, min-width 64, padding 0 24 (0 16 with leading icon), icon 18 with 8 gap, shape full, `label-large`. Hero/search CTA may use M3 **medium (56dp)**/large sizes. Icon buttons: 40 visual, 48 target; standard/filled/tonal/outlined variants; toggle uses filled symbol when selected. Segmented buttons (trip type: Round trip / One way / Multi-city; Flights / Hotels / Cars): height 40, full-radius outer, 1dp `outline`, selected `secondary-container` + check icon.

### 9.2 FAB
Primary page action: **Extended FAB** "Plan with AI" (`tertiary-container`, 56dp tall, radius 16, level 3) on dashboard/results (compact: bottom-right, 16 above nav bar). Standard FAB 56, small 40, large 96.

### 9.3 Cards
| Variant | Container | Border | Elevation |
|---|---|---|---|
| Elevated | `surface-container-low` | – | 1 |
| Filled | `surface-container-highest` | – | 0 |
| Outlined | `surface` | 1dp `outline-variant` | 0 |

Radius 12 (28 for large media tiles). Padding 16/24. Whole card clickable via a single stretched link; nested actions remain separately focusable. Media aspect ratios: 16:9 (hotel/flight promos), 4:5 (destination tiles), 1:1 (thumbnails). Hover: 8% layer (+ elevation +1 for elevated cards). Selected: 2dp `primary` outline + check badge.

### 9.4 Chips (height 32, radius 8, `label-large`, icon 18)
- **Filter** (search filters: Free cancellation, Direct, Breakfast): unselected outlined `outline`; selected `secondary-container` + leading check.
- **Assist** (Add to trip, "AI-generated" tag with `auto_awesome`): outlined or `tertiary-container` for AI.
- **Input** (travellers, airports in multi-city): trailing `close`.
- **Suggestion** (AI prompts): outlined; tap fills prompt.
Chip rows scroll horizontally on compact with 8 gap, 16 start padding; wrap on ≥840.

### 9.5 Text fields & search
- **Filled** (default for forms): container `surface-container-highest`, 56dp height, radius 4 4 0 0, 1dp `on-surface-variant` active indicator → 2dp `primary` on focus; label `body-large` → `body-small` floating; input `body-large`; supporting text `body-small` `on-surface-variant`; leading icon 24 `on-surface-variant`; trailing icon 24.
- **Outlined** (inside dense filter panels / checkout): 1dp `outline` → 2dp `primary`; radius 4; label notch.
- **Error:** `error` outline/indicator + `error` icon + message (`role="alert"` on submit).
- **Search bar (hero + AI prompt):** 56dp, radius full, `surface-container-high`, leading `search`, trailing avatar/`mic`; **search view** opens full-screen on compact, docked panel (max 720) on ≥840 with recent/suggested destinations as list items (56dp).
- Autocomplete uses M3 menu / search view; announce result count via live region.
- Numeric fields: `inputmode`, `autocomplete` attributes (see §12.7).

### 9.6 Dialogs
Basic: width 280–560, radius 28, `surface-container-high`, padding 24, optional icon 24 (`secondary`) centred, headline `headline-small`, body `body-medium` `on-surface-variant`, actions `text` buttons right-aligned (gap 8), scrim 32%, elevation 3. **Full-screen dialog** for compact multi-field flows (traveller details, date range, filters): top app bar with `close` + title + text "Save". Always trap focus, `Esc` closes, return focus to trigger, `aria-labelledby`. Destructive dialogs: confirm button text label names the action ("Cancel booking").

### 9.7 Menus
Container `surface-container`, radius 4, level 2, min-width 112, max-width 280, item height 48, padding 12/16, `label-large`/`body-large`, leading/trailing icon 24, divider `outline-variant`. Open: scale/fade 200ms emphasized-decelerate. Use for sort, overflow, account, language/currency.

### 9.8 Tabs
Primary tabs (page sections: Overview / Rooms / Reviews / Map): height 48 (64 with icon+label), indicator 3dp `primary` (top radius 3), label `title-small`, active `primary`, inactive `on-surface-variant`; scrollable on compact. Secondary tabs (within a panel; e.g., Day 1 / Day 2): 48, indicator 2dp.

### 9.9 Navigation
- **Navigation bar** (compact): height 80, `surface-container`, 3–5 destinations, icon 24 inside **active indicator 64×32 full radius `secondary-container`**, label `label-medium`, selected icon filled. Destinations: Explore, Plan (AI), Trips, Saved, Account. Hide-on-scroll-down allowed; never hide on booking flow.
- **Navigation rail** (≥600): width 80, `surface`, top: menu + FAB ("Plan with AI"), items 56 tall, indicator 56×32, label `label-medium`. Expanded rail (≥1200) 220–360 with labels beside icons.
- **Navigation drawer** (standard ≥1600/logged-in dashboard): 360 wide, `surface`, item height 56, indicator full-width radius full `secondary-container`.
- **Top app bar:** compact/small 64dp, `surface` → `surface-container` when scrolled (no shadow); medium (112) / large (152) collapse for page titles; marketing pages use small bar with logo + text buttons ≥840. Logo wordmark 24dp tall, `primary`.
- Breadcrumbs: `body-medium` text-button links with `chevron_right`, only on ≥840 detail pages.

### 9.10 Bottom sheets & side sheets
- **Modal bottom sheet** (compact: filters, sort, traveller picker, itinerary stop details): `surface-container-low`, top radius 28, max-width 640, drag handle 32×4 `on-surface-variant` 40%, 22dp top inset, level 1, scrim 32%, snap to 50%/full.
- **Standard bottom sheet** (map + list peek): non-modal, 3 snap points (peek 25%, half, full).
- **Side sheet** (≥840): filters/details docked right, width 256–400, `surface`, radius 16 left corners when modal; standard variant sits in the pane layout.

### 9.11 Date pickers (M3)
- **Modal date picker** (compact): width 360, radius 28, `surface-container-high`; header 120 (supporting text `label-medium`, headline `headline-large` selected date, `edit` toggle); day cells 40 round, selected `primary`/`on-primary`, today 1dp `primary` outline; weekday header `body-large`; month/year dropdown.
- **Range picker** (flights/hotels): full-screen on compact; range band `secondary-container`, ends `primary`; show nights/price hint under each day in `label-small` where available (prices only if contrast ≥4.5).
- **Docked picker** (≥840): popover under field, level 2, width 360.
- **Input mode:** text field `dd/mm/yyyy` (respect locale); validation message on blur.
- Flexible dates: assist chips (±3 days, weekend, month) beneath the field.

### 9.12 Other components used
| Component | Spec / Waypoint use |
|---|---|
| Lists | 1/2/3-line items 56/72/88dp; leading 24 icon or 40 avatar/56 thumb; trailing `label-small` or icon; dividers `outline-variant`, inset 16. Flights, transfers, traveller lists. |
| Carousel | M3 multi-browse/hero (destination discovery); item radius 28, 16 gap, peek of next item; keyboard arrow support. |
| Sliders | Price/duration; track 16dp tall (M3 Expressive) or 4dp standard, handle 20 `primary`, value label on drag; range with two handles. |
| Checkbox/Radio/Switch | M3 sizes (18 / 20 / 52×32); 48 targets. |
| Progress | See §8.1. |
| Snackbar | `inverse-surface`, `inverse-on-surface`, radius 4, level 3, 4s, action text `inverse-primary`; for "Saved to Lisbon trip" (undo). |
| Badges | Small dot 6 / large 16 (`error`) for notifications; price-drop badge uses `sun-container`. |
| Banner / inline message | `*-container` surface, radius 12, icon + text + text button (price changed, AI needs approval). |
| Tooltips | Plain tooltip for icon-only buttons; rich tooltip for fare rules. |
| Time pickers | M3 modal (departure/arrival windows) and input mode. |

### 9.13 Icons
**Material Symbols — Outlined**, weight 400, grade 0, optical size 24 (20/40/48 where sized), fill 0 default, **fill 1 when selected/active**. Self-host a subsetted variable font.

```css
.material-symbols-outlined { font-family:'Material Symbols Outlined'; font-weight:normal; font-style:normal; font-size:24px; line-height:1; letter-spacing:normal; text-transform:none; white-space:nowrap; direction:ltr; -webkit-font-smoothing:antialiased; font-variation-settings:'FILL' 0,'wght' 400,'GRAD' 0,'opsz' 24; }
.material-symbols-outlined[data-filled] { font-variation-settings:'FILL' 1,'wght' 400,'GRAD' 0,'opsz' 24; }
```

| Concept | Symbol |
|---|---|
| Explore / Home | `explore`, `home` |
| Flights / Hotels / Cars / Trains | `flight`, `hotel`, `directions_car`, `train` |
| AI | `auto_awesome` |
| Trips / Saved | `luggage`, `favorite` |
| Map / Itinerary | `map`, `route`, `event_note` |
| Search / Filter / Sort | `search`, `tune`, `swap_vert` |
| Travellers / Date | `group`, `calendar_month` |
| Payment / Secure | `credit_card`, `lock` |
| Success / Error / Info | `check_circle`, `error`, `info` |
| Price / Deals | `sell`, `trending_down` |
| Time | `schedule` |

Icon-only buttons require `aria-label`. Decorative icons `aria-hidden="true"`. Do not mix other icon families; no emoji.

---

## 10. Motion

```css
:root {
  --md-sys-motion-easing-standard: cubic-bezier(0.2, 0, 0, 1);
  --md-sys-motion-easing-standard-decelerate: cubic-bezier(0, 0, 0, 1);
  --md-sys-motion-easing-standard-accelerate: cubic-bezier(0.3, 0, 1, 1);
  --md-sys-motion-easing-emphasized: cubic-bezier(0.2, 0, 0, 1);
  --md-sys-motion-easing-emphasized-decelerate: cubic-bezier(0.05, 0.7, 0.1, 1);
  --md-sys-motion-easing-emphasized-accelerate: cubic-bezier(0.3, 0, 0.8, 0.15);
  --md-sys-motion-duration-short1: 50ms;  --md-sys-motion-duration-short2: 100ms;
  --md-sys-motion-duration-short3: 150ms; --md-sys-motion-duration-short4: 200ms;
  --md-sys-motion-duration-medium1: 250ms; --md-sys-motion-duration-medium2: 300ms;
  --md-sys-motion-duration-medium3: 350ms; --md-sys-motion-duration-medium4: 400ms;
  --md-sys-motion-duration-long1: 450ms; --md-sys-motion-duration-long2: 500ms;
  --md-sys-motion-duration-long3: 550ms; --md-sys-motion-duration-long4: 600ms;
  --md-sys-motion-duration-extra-long1: 700ms; --md-sys-motion-duration-extra-long2: 800ms;
}
```

| Interaction | Pattern | Duration / easing |
|---|---|---|
| State layer, ripple | Fade | short2 (100) / standard |
| Chip select, switch, checkbox | Fade/slide | short3–short4 / standard |
| Menu open (enter) / close | Scale+fade from anchor | 200 / emphasized-decelerate; close 100 / emphasized-accelerate |
| Dialog / bottom sheet enter | Scale+fade / slide up | medium2 (300) / emphasized-decelerate; exit short3 (150) / emphasized-accelerate |
| Card → detail page (destination, hotel) | **Container transform** | medium4 (400) / emphasized |
| Step → step (checkout, wizard) | **Shared axis X** (30dp slide + fade) | medium2 (300) / emphasized |
| Tab / sibling destinations | **Fade through** | 90 out + 210 in / standard |
| Hierarchical (list → detail on compact) | **Shared axis Z** or container transform | medium4 |
| Tab indicator | Slide | medium2 / emphasized |
| Itinerary reorder (drag) | Layout shift | medium2 / emphasized; dragged layer 16% |
| Skeleton pulse | Opacity | 1500 / standard, loop |
| Confirmation check | Path draw + scale 0.8→1 | long2 (500) / emphasized-decelerate (one-time) |
| AI step reveal | Fade+slide 8dp | medium1 (250) / standard-decelerate, 80ms stagger |

Rules: animate `transform`/`opacity` only; no parallax or autoplay carousels; **`prefers-reduced-motion: reduce`** → replace transforms with 100ms fades, stop loops (skeleton static), no confetti.

---

## 11. Illustration & imagery

- **Style:** flat, organic, hand-cut shapes; compositions of blobs, arcs, suns, hills, paths, dotted routes, suitcases, planes; fills from `--wp-brand-*` (max 3 + ivory/charcoal per piece); optional 2dp charcoal stroke with round caps. **No gradients, no glass, no drop shadows, no 3D.**
- **Placement:** hero backdrop, empty/error/confirmation states, onboarding, section dividers (organic wave edge ≤48dp). Max one hero-scale illustration per screen.
- **Photography:** warm, natural light, people optional; crop to M3 shape tokens; never overlay text without a `scrim` ≥40% black gradient-free solid overlay or place text in a container beneath the image. Provide meaningful `alt`.
- **Dark theme:** illustrations swap to `*-container` dark tones (sage 30, terracotta 30, mustard 30) on `surface-container`; photography unchanged with `filter: brightness(.92)`.
- Illustrations are SVG, `aria-hidden` unless informative.

---

## 12. Travel-specific UI

### 12.1 Homepage & destination discovery
Order (all sizes single column, stacked):
1. **Top app bar** (small) + nav (bar/rail per §7.2).
2. **Hero** (surface, `extra-large` 28 radius media or illustration panel): `display-*` headline ("Where to next?"), body-large subline, **Search card** (see 12.2) overlapping hero bottom by 24dp (filled card, `surface-container-highest`). One organic illustration (§11).
3. **AI entry strip:** card (`tertiary-container`) with `auto_awesome`, "Describe your trip, we'll plan and book it." + **filled-tonal AI button** + 3 suggestion chips.
4. **Destination carousel** (M3 multi-browse): tiles 4:5, title-large overlay in a bottom container strip; chips for themes (Beaches, Mountains, City, Food) above.
5. **Deals/inspiration grid:** 1 col compact / 2 medium / 3–4 expanded+; outlined/elevated cards with price from (`title-medium`) and `sun-container` badge.
6. **How Waypoint works:** 3 steps (list items w/ 56dp icon in `secondary-container` circle).
7. **Trust band:** `surface-container-low`, stats, secure payments, cancellation policy.
8. Footer: `surface-container`, `body-small`, link columns (1 col → 4 col).

### 12.2 Search (flights, hotels, transport)
- Container: filled card radius 28 (hero) / 12 (in-page). Segmented buttons for mode (Flights · Hotels · Cars · Trains) and trip type.
- Fields (filled, 56dp): From, To (swap `swap_horiz` icon button between), Dates (opens range picker), Travellers & class (opens menu/bottom sheet w/ steppers using icon buttons + count), Optional: Flexible dates chip row, Direct flights switch.
- Layout: compact = stacked fields, full-width **filled button 56dp "Search"**; medium = 2-col; expanded = single row (From | To | Dates | Travellers | Search), 16 gaps.
- Hotels: Destination, Dates, Guests & rooms; Transport: Pickup/drop-off, time.
- Validation inline, errors per §8; keep entered data on error. Recent searches as list items in the search view.

### 12.3 Results, filters, sorting
- **Layout:** compact — summary bar (route/dates, `edit` icon button) + horizontal chip row (Sort, Filters (with count badge), quick chips) + card list; filters in **modal bottom sheet / full-screen dialog** with "Show N results" filled button pinned. Medium — list + modal side sheet. Expanded+ — **list-detail**: filters in 280–320 standard side sheet/left column, list (flex), optional map pane (hotels, 40%).
- **Result card** (outlined or filled): flights — airline logo 40, times `title-large` tabular, duration + stops `body-medium`, route line (2dp `outline-variant` w/ dot ends), price `title-large` right-aligned, CTA "Select" tonal button; badges (Best, Cheapest, Greener) as assist chips (`sun-container` for Best). Hotels — 16:9 or 1:1 image left (expanded) / top (compact), name `title-medium`, rating chip (`sun` star + number), location `body-medium`, amenities icons row, **price per night + total** with "incl. taxes" label, `favorite` toggle icon button top-right over image (container `surface` @ 90% opaque solid, not blurred).
- **Sort:** menu (Recommended, Price, Duration, Rating) — selected item has check.
- **Filters:** filter chips for quick ones; grouped in expandable list sections with checkboxes, price range slider (with histogram bars in `secondary-container`), star rating chips, free cancellation switch. "Clear all" text button.
- States: result count in `title-small` live region; sticky filter row; infinite scroll with "Load more" button fallback; price-change banner.

### 12.4 Destination & hotel detail
- **Hero gallery:** compact — full-bleed carousel 16:9, page indicator, `arrow_back` and `favorite` icon buttons on `surface` containers; expanded — 1 large + 4 tile mosaic (radius 16) with "View all photos" tonal button opening full-screen dialog.
- **Header:** `headline-large` name, rating chip, location text button (→ map), AI-summary card (`tertiary-container`, `auto_awesome` "Why you might like it", labelled AI-generated).
- **Primary tabs:** Overview · Rooms · Reviews · Location · Policies (sticky under app bar).
- **Booking panel:** expanded — sticky side column 360–400 (filled card): dates, guests, price breakdown, **filled "Reserve"** button; compact — bottom bar (surface-container, level 2) with price + button.
- **Rooms:** list of cards: image, features, bed type, cancellation badge, price, "Select". Amenities as icon grid (2/3/4 cols). Reviews: rating summary, histogram (linear progress style bars `primary`), review list items.
- Destination pages: hero, best time (chips), things to do carousel, sample AI itinerary CTA, map.

### 12.5 Interactive maps & itinerary timelines
**Maps**
- Use a styled web map (e.g., Google Maps JS) with a custom palette: land `#ECEADD`/dark `#1B2420`, water `#ACC4B5` (light) / `#264F39` (dark), parks lighter sage, roads white/`#29322D`, no brand clutter, POI icons reduced.
- **Price pins** = assist-chip shape (height 32, radius 16): `surface` + 1dp `outline` + `label-large` price; **selected** `primary`/`on-primary` + level 5 + bigger z-index; visited `secondary-container`. Cluster pins in `tertiary-container` circles with count.
- Controls: zoom, locate (`my_location`), layers as small FABs / icon buttons in `surface` containers (level 1) at top-right, 16 inset; "Search this area" **filled tonal chip** top-centre.
- Map + list sync: hover list item highlights pin; selecting pin scrolls list; compact uses standard bottom sheet with peek card.
- Provide a **list alternative** for every map (accessibility); keyboard: pins focusable (`role="button"`, `aria-label="Hotel X, $120 per night"`), arrow keys pan, `+/-` zoom.

**Itinerary timeline** (vertical)
- Day header: sticky `title-large` ("Day 2 · Fri 14 Jun") + `secondary-container` weather/info chip; collapsible.
- Row: time column 64dp (`label-large`, tabular) · node (40dp circle `secondary-container`, 24 icon by category; flight/hotel in `primary-container`; AI-suggested stop in `tertiary-container`; booked shows `check` badge) · connector 2dp `outline-variant` (dashed for travel legs with duration + mode icon) · **activity card** (outlined, radius 12, title-medium, meta body-medium, price/status chip, overflow menu: Swap, Remove, Move, Book).
- Reorder via drag handle (`drag_indicator`) + keyboard (Space to grab, arrows to move, live announcements) + "Move to…" menu.
- Add: inline "Add stop" outlined button between items; AI "Suggest something" assist chip.
- ≥840: **supporting pane** — timeline left (flex), map right (40%, sticky), day tabs above map.
- Statuses: Booked (`primary-container`), Needs approval (`tertiary-container`), Held (`sun-container`), Cancelled (`error-container`, struck text + label).

### 12.6 AI travel planning interface
Principle: the AI plans and may **book autonomously only within user-approved limits**; every action is visible, explainable, and reversible until payment is captured.

- **Entry:** large search bar-style prompt (56–112dp, radius 28 multi-line, `surface-container-high`) with `auto_awesome` leading, send icon button (`filled`), attachment/voice optional; suggestion chips below ("5 days in Kyoto under ₹1.5L", "Weekend food trip from Pune").
- **Layout:** compact — single column conversation → plan; expanded — **supporting pane**: conversation (400) left / live itinerary + map right. Conversation messages: user bubble `primary-container` (radius 20, tail corner 4), AI messages plain text on `surface` with small `auto_awesome` avatar (32, `tertiary-container` cookie shape) — no bubble. Max width 720.
- **Progress while working:** list of steps with state icons — pending `radio_button_unchecked`, active circular progress 20, done `check_circle` (`primary`) — e.g., "Checking flights · Comparing 214 hotels · Building day plans". Linear indeterminate progress under the prompt. Stop button (outlined) always available.
- **Structured outputs:** the AI returns **cards, not walls of text**: flight/hotel option cards (3 max, one tagged "Waypoint pick"), day itinerary (12.5), cost summary (list with total in `headline-small`). Each includes "Why this?" expandable explanation and Swap/Edit.
- **Autonomy controls (required):** a setup dialog/bottom sheet — budget cap (slider + text field), traveller details, preferences (chips), **autonomy level** (segmented: *Suggest only* · *Ask before booking* · *Book within limits*). Persisted in a "Trip rules" card (editable, always visible in plan header).
- **Approval gate:** before any purchase, a **dialog/bottom sheet** ("Approve booking?") with itemised list, total, cancellation terms, payment method, `Approve & pay` (filled) and `Review` (outlined). Autonomous bookings send a confirmation + undo window message (snackbar + email) where the supplier allows.
- **Transparency:** AI-generated content labelled with `auto_awesome` assist chip "AI-generated"; data freshness timestamp ("Prices checked 2 min ago"); uncertainty banners (`sun-container`) for price changes.
- **Refine:** quick-reply suggestion chips (Cheaper, Fewer stops, More relaxed), inline edit of any item, version history menu.
- **Errors/limits:** if the AI cannot complete, show what it did, what failed, and options (Retry, Edit request, Contact support) — never a silent failure.
- Streaming text: `aria-live="polite"`, no per-token announcements (announce on completion of each section).

### 12.7 Booking, checkout & payment
- **Flow:** Review → Traveller details → Extras → Payment → Confirmation. Step indicator = top app bar title "Step 2 of 4" + 4dp linear progress (determinate). Shared-axis X transitions (§10). Back always available; data preserved.
- **Layout:** compact — single column, sticky bottom bar (level 2) with total + Continue; expanded — main form (max 640) + **sticky summary card** (360, filled) with itinerary, price breakdown list, promo field (outlined text field + "Apply" text button), total `headline-small`.
- **Price transparency:** base fare, taxes & fees, extras, discounts, total; currency selector (menu); changes flagged via banner before payment.
- **Traveller form:** filled text fields in 1/2 col grid; `autocomplete` (`given-name`, `family-name`, `email`, `tel`, `bday`); passport fields with helper text; saved traveller list (radio list) + "Add traveller".
- **Payment:** radio-list of methods (cards, UPI, wallets, netbanking per locale), card fields `cc-number`, `cc-exp`, `cc-csc` with `inputmode="numeric"`; `lock` icon + "Payments are encrypted"; billing address; consent checkboxes (terms, cancellation policy) unchecked by default. 3-D Secure/UPI approval in dialog; show progress, never double-submit.
- **Pay button:** filled 56dp "Pay ₹X" with loading state; disabled until required fields valid (with inline reasons).
- **Confirmation screen:** illustration (sage/mustard organic), `display-small` "You're all set!", booking ref in a filled card with copy icon button, itinerary summary, buttons: filled "View trip", tonal "Add to calendar", text "Download e-ticket". Email/SMS confirmation notice. Animation per §10.
- **Failure:** payment failed → inline banner (error-container) with reason + "Try another method"; held inventory countdown shown as `sun-container` banner (`schedule`) with remaining time (announce at 5 min/1 min only).

### 12.8 User dashboard & saved trips
- **Nav:** rail/drawer destinations — Trips, Saved, AI Planner, Bookings, Travellers, Payment, Settings.
- **Trips:** next-trip hero card (filled, `primary-container`, destination image 28 radius, countdown, status chip, quick actions: Itinerary, Tickets, Check-in), then primary/secondary tabs: Upcoming · Past · Drafts.
- **Trip card grid:** 1/2/3 col; cover image, title, dates, travellers avatars (stacked 24dp), status chip, overflow menu (Rename, Share, Duplicate, Delete — delete via dialog + snackbar undo).
- **Saved:** filter chips by type (Hotels, Flights, Places), grid, `favorite` toggle (filled when saved).
- **Notifications:** list with badges; price-drop alerts use `sun-container`; AI proposals needing approval use `tertiary-container` with "Review".
- **Trip detail:** top app bar (title, share, overflow), primary tabs Itinerary · Bookings · Documents · Expenses, with the timeline/map from §12.5.

### 12.9 Loading, empty, error, confirmation
| Screen | Content |
|---|---|
| **Loading** | Section skeletons (§8.1) in final layout shape; linear progress at top; search results show first 3 skeleton cards then stream. AI: step list (§12.6). Timeout >10s → "Taking longer than usual" + Cancel. |
| **Empty** | Centred 160–240dp organic illustration, `headline-small` title, `body-medium` `on-surface-variant` (max 40ch), one filled/tonal button. Examples: no trips ("No trips yet — let Waypoint plan one"), no results ("No stays match. Try changing dates or removing filters" + chips of filters to remove), no saved items. |
| **Error (page)** | Illustration (muted), `headline-small`, plain-language cause, `Try again` filled + `Go home` text; error code in `body-small`. 404/500/offline variants. |
| **Error (inline)** | M3 banner or field-level message; keep user input. |
| **Confirmation** | §12.7; also used for "Trip saved", "Booking cancelled" (neutral tone, refund timeline list). |
| **Offline** | Snackbar-style persistent banner; cached trips remain readable. |

---

## 13. Accessibility requirements (WCAG 2.2 AA)

- **Contrast:** text ≥4.5:1 (3:1 for ≥24px / ≥19px bold); UI components, icons, field outlines, focus rings ≥3:1 (§3.4). Verify any new colour pair before use.
- **Not colour alone:** status uses icon + text; selection uses check/fill change; errors use icon + message.
- **Keyboard:** full operability, logical tab order, visible `:focus-visible` ring (§8), skip-to-content link, `Esc` closes overlays, roving tabindex in tabs/menus/chip groups/carousels, focus trap in modals and return focus on close.
- **Targets:** ≥48×48dp (WCAG 2.5.8 minimum 24px); 8dp spacing.
- **Semantics:** landmarks (`header`, `nav`, `main`, `footer`, `search`); one `h1` per page; headings in order; native elements first; ARIA only to fill gaps (`role="dialog" aria-modal`, `aria-selected`, `aria-expanded`, `aria-current="page"`, `aria-busy`, `aria-live`).
- **Forms:** visible labels (not placeholder-only), `aria-describedby` for help/error, error summary on submit with focus move, `autocomplete` tokens, no time-limited inputs without extension (hold timers offer extend).
- **Dates/prices:** announce full values ("Friday 14 June, ₹12,400"); selected range announced as start/end; strikethrough prices include "was" text for SR.
- **Maps/drag-drop/gestures:** always provide a non-pointer, non-drag alternative (list view, "Move to…" menu, buttons).
- **Motion:** honour `prefers-reduced-motion`; no flashing >3Hz; no autoplay carousels/video with audio.
- **Zoom/reflow:** works to 200% text and 320px width without horizontal scroll (except maps/tables with scroll containers).
- **Language/i18n:** `lang` attribute, logical CSS properties (`margin-inline`), RTL mirroring (directional icons only), locale-aware dates/currency/numbers, text expansion +40%.
- **Images:** informative `alt`; decorative `alt=""`/`aria-hidden`.
- **AI content:** labelled, not auto-played, dismissible, with human-accessible alternatives; never auto-submit payments.
- **Testing:** axe/Lighthouse in CI, manual keyboard + VoiceOver/TalkBack/NVDA passes on search, checkout, and AI planner.

---

## 14. Responsive behaviour summary

| Element | Compact | Medium | Expanded+ |
|---|---|---|---|
| Navigation | Bar (bottom) | Rail | Rail / Drawer |
| Search form | Stacked | 2-col | Single row |
| Filters | Bottom sheet / full-screen dialog | Modal side sheet | Standard side sheet / left column |
| Results | 1-col cards | 1–2 col | List-detail + map |
| Detail booking panel | Bottom bar | Bottom bar / inline | Sticky side card |
| Itinerary | Timeline, map as sheet | Timeline + map toggle | Timeline + sticky map pane |
| AI planner | Conversation → plan (tabs) | Conversation + plan toggle | Two panes |
| Checkout | 1-col + bottom bar | 1-col | Form + sticky summary |
| Dialogs | Full-screen / bottom sheet | Basic dialog | Basic dialog |
| Carousel | Hero/uncontained | Multi-browse | Multi-browse |

---

## 15. Implementation notes

- **Stack:** `@material/web` + CSS custom properties above; theme via `data-theme`. If using React/Vue, wrap Material Web elements; do not substitute MUI/Bootstrap/Tailwind component kits (Tailwind utilities may be mapped to tokens only).
- **Token naming:** `--md-sys-*` (M3 system), `--md-ref-*` (reference), `--wp-*` (Waypoint extras: spacing, breakpoints, brand). Add no new tokens without updating this file.
- **Theming a component:** override via tokens, e.g. `md-filled-button { --md-filled-button-container-color: var(--md-sys-color-primary); }`.
- **Performance:** subset icon font, `font-display: swap`, responsive `srcset` images with `aspect-ratio` set to avoid layout shift, lazy-load below the fold, LCP hero ≤2.5s.
- **Dark theme:** never invert; use the dark tokens. Photos stay unmodified (see §11).
- **Naming:** components `wp-` prefixed only when composing M3 primitives (e.g., `wp-result-card`, `wp-itinerary-item`).

---

## 16. Do's and Don'ts

| Do | Don't |
|---|---|
| Use tokens for every colour, radius, type, motion value | Hard-code hex/px or invent new radii |
| Use tonal surface containers for hierarchy | Stack drop shadows or use glass/blur |
| One filled primary action per region | Multiple competing filled buttons |
| Reserve terracotta/`tertiary` for AI and highlights | Use terracotta for errors (use `error`) |
| Use sage `primary` for confirmation and main CTAs | Put text directly on raw brand colours |
| Show full price with taxes before checkout | Add hidden fees late in the flow |
| Keep AI actions visible, explainable, approvable | Let the AI spend without explicit limits/approval |
| Use organic shapes/illustration as controlled accents | Use gradients, 3D, or decorative shapes behind text |
| Provide list alternatives for maps and drag-drop | Rely on pointer-only interaction |
| Use Material Symbols consistently (Outlined, fill when selected) | Mix icon families or emoji |
| Respect reduced motion and text scaling | Auto-play carousels, parallax, or lock font sizes |
| Preserve user input on errors | Clear forms on failure |
| Sentence case, plain language | ALL CAPS, jargon, dark patterns (fake urgency) |

---

## 17. Definition of done (per screen)

- [ ] Tokens only; no raw values.
- [ ] Light + dark verified; contrast checked.
- [ ] Compact, medium, expanded layouts per §7.2/§14.
- [ ] All states: hover, focus, pressed, selected, disabled, loading, error, empty.
- [ ] Keyboard + screen reader tested; reduced motion honoured.
- [ ] Motion uses §10 patterns and durations.
- [ ] Copy reviewed (sentence case, clear, honest pricing).
