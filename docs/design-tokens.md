# Design tokens

`@theme` in `app/globals.css` is the only token source. There is no second tokens file and no `tailwind.config`. `components.json` points Tailwind at that same stylesheet. Color and font-family values already lived there; this note records the type, spacing, and radius values the site already uses, pinned to the Tailwind CSS 4.3.5 defaults. Do not invent a parallel scale.

The human color guide is [brand-colors.md](./brand-colors.md). Hex values below are the current `@theme` values, copied here so this page can be read on its own. Change colors in `app/globals.css`, not in this file.

## Color

| Token                        | Value                    | Notes                                                                      |
| ---------------------------- | ------------------------ | -------------------------------------------------------------------------- |
| `paper`                      | `#FFFDF5`                | Page canvas                                                                |
| `soft`                       | `#FFF3D6`                | Alternate bands                                                            |
| `ink`                        | `#18251F`                | Text, outlines                                                             |
| `coral` / `primary`          | `#FF7870`                | Primary fill. Ink label is 6.18:1                                          |
| `coral-dark`                 | `#B53236`                | Red text, not a filled action                                              |
| `coral-soft` / `accent`      | `#FFE8E3`                | Primary hover. Ink label                                                   |
| `brand-yellow` / `secondary` | `#FFC928`                | Donate fill. Ink label is 10.31:1                                          |
| `brand-blue`                 | `#1678EE`                | Accents. Ink, paper, and white on this fill are all under 4.5:1            |
| `brand-blue-dark`            | `#1557A4`                | Blue text on light                                                         |
| `brand-blue-light`           | `#79B7FF`                | Blue on ink                                                                |
| `brand-blue-soft`            | `#D8EBFF`                | Pale blue surfaces                                                         |
| `success`                    | `#00A878`                | Teal / green accent                                                        |
| `success-dark`               | `#006C4B`                | Green text on light                                                        |
| `navy` / `navy-soft`         | `#16344A` / `#E6EEF3`    |                                                                            |
| `rule`                       | `#DBD7C7`                | Dividers                                                                   |
| `muted`                      | alias of `soft`          | The CSS token `--color-muted` is `soft`, not the gray                      |
| `muted-foreground`           | `#59665E`                | Secondary copy                                                             |
| `line`                       | `rgba(24, 37, 31, 0.22)` | Soft rules                                                                 |
| `surface`                    | `rgba(24, 37, 31, 0.05)` | Light ink wash                                                             |
| `brand-purple`               | `#8B4DFF`                | White (`#FFFFFF`, the `card` token) on this is 4.56:1                      |
| `brand-purple-dark`          | `#6B32C9`                | Purple text on light                                                       |
| `brand-pink`                 | `#ED3B91`                | White on pink is 3.73:1 and fails WCAG AA. Do not put white labels on pink |
| `brand-peach`                | `#FFD5B5`                | Decorative                                                                 |
| `brick` / `brick-soft`       | `#8D3A32` / `#F8E8E4`    | Campaign / No Tech Kings, not a marketing default                          |
| `sage` / `sage-soft`         | `#2F6A4F` / `#E6F2EA`    | Campaign / No Tech Kings, not a marketing default                          |
| `card` / `popover`           | `#FFFFFF`                | White surfaces                                                             |

Ink on `paper` is about 15.6:1. Semantic aliases: `primary-foreground`, `secondary-foreground`, and `accent-foreground` are ink. `ring` is ink.

Memo status tints (`#FFF5D4`, `#E0F3E6`, `#FFEDE5`, `#F3F1E8`) are out of this slice.

## Font families

Already pinned. Do not change them.

| Token            | Face                                          | Loaded weights          |
| ---------------- | --------------------------------------------- | ----------------------- |
| `--font-display` | Barlow Condensed. Fallback Impact, sans-serif | 400, 600, 700, 800      |
| `--font-body`    | DM Sans (variable, normal and italic)         | Variable, including 900 |
| `--font-quote`   | DM Sans. Quote fallback includes system-ui    | Same face as body       |

Display headings use `font-extrabold` (800). Buttons, kickers, and labels use `font-black` (900) on **body** only. Barlow is not loaded at 900, so do not pair `font-black` with `font-display`.

`font-mono` appears once, on the APK page. It is not a brand token and is not pinned here.

## Type scale

These are the Tailwind CSS 4.3.5 defaults, pinned in `@theme`. Use the existing classes. Default line-height is the value below unless a role names another `leading-*`.

| Class       | Size            | Default line-height                           |
| ----------- | --------------- | --------------------------------------------- |
| `text-xs`   | 0.75rem / 12px  | `calc(1 / 0.75)` → 1rem / 16px (1.333)        |
| `text-sm`   | 0.875rem / 14px | `calc(1.25 / 0.875)` → 1.25rem / 20px (1.429) |
| `text-base` | 1rem / 16px     | `calc(1.5 / 1)` → 1.5rem / 24px (1.5)         |
| `text-lg`   | 1.125rem / 18px | `calc(1.75 / 1.125)` → 1.75rem / 28px (1.556) |
| `text-xl`   | 1.25rem / 20px  | `calc(1.75 / 1.25)` → 1.75rem / 28px (1.4)    |
| `text-2xl`  | 1.5rem / 24px   | `calc(2 / 1.5)` → 2rem / 32px (1.333)         |
| `text-3xl`  | 1.875rem / 30px | `calc(2.25 / 1.875)` → 2.25rem / 36px (1.2)   |
| `text-4xl`  | 2.25rem / 36px  | `calc(2.5 / 2.25)` → 2.5rem / 40px (1.111)    |
| `text-5xl`  | 3rem / 48px     | 1 (48px)                                      |
| `text-6xl`  | 3.75rem / 60px  | 1 (60px)                                      |
| `text-7xl`  | 4.5rem / 72px   | 1 (72px)                                      |
| `text-8xl`  | 6rem / 96px     | 1 (96px)                                      |
| `text-9xl`  | 8rem / 128px    | 1 (128px)                                     |

Named line-heights pinned from the 4.3.5 theme:

| Class             | Value |
| ----------------- | ----- |
| `leading-tight`   | 1.25  |
| `leading-snug`    | 1.375 |
| `leading-normal`  | 1.5   |
| `leading-relaxed` | 1.625 |
| `leading-loose`   | 2     |

`leading-none` is 1. In Tailwind CSS 4.3.5 it is a hardcoded utility, not a `--leading-none` theme key, so it is not added to `@theme`. Canonical display leading is `leading-none` (already on global `h1, h2`). Canonical body-copy leading is `leading-relaxed`. Rare `leading-6`, `leading-7`, and arbitrary `leading-[0.95]` (and similar) are not pinned.

Arbitrary sizes are not part of this scale and stay in the source: `text-[11px]`, `[13px]`, `[15px]`, `[17px]`, `[22px]`, `[28px]`, `[30px]`, `[31px]`, `[32px]`, `[34px]`, `[40px]`, `[56px]`, plus one-off rems and clamps. Most of those are Atlas, the footer, charter art, and No Tech Kings.

## Type roles

Recorded from the live pages. This slice does not restyle those pages.

| Role                           | Family         | Size                                                                                          | Line-height                              | Weight                                    | Tracking                                              | Case                           |
| ------------------------------ | -------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------- | ----------------------------------------- | ----------------------------------------------------- | ------------------------------ |
| Body default                   | `font-body`    | `text-base` (implicit)                                                                        | 1.5                                      | 400                                       | normal                                                | sentence                       |
| Body large / Learn `.doc-body` | `font-body`    | `text-lg`                                                                                     | `leading-relaxed`                        | 400                                       | normal                                                | sentence                       |
| UI copy                        | `font-body`    | `text-sm` or `text-xs`                                                                        | default                                  | 400–700                                   | —                                                     | sentence                       |
| Button (`size=default`)        | `font-body`    | `text-sm`                                                                                     | default                                  | `font-black` 900                          | —                                                     | `uppercase`                    |
| Kicker / label / fact-pill     | `font-body`    | `text-xs`                                                                                     | default                                  | `font-black` 900                          | `tracking-widest`                                     | `uppercase`                    |
| Deck (`Text.tsx`)              | `font-body`    | `text-xl` → `lg:text-2xl` → `xl:text-3xl`                                                     | `leading-snug`                           | 400; compact is `font-medium` + `text-lg` | —                                                     | sentence                       |
| Display H1                     | `font-display` | Inconsistent. See below                                                                       | `leading-none`                           | `font-extrabold` 800                      | `tracking-tight`; `tracking-tighter` on small screens | `uppercase`                    |
| Display H2                     | `font-display` | Inconsistent. See below                                                                       | `leading-none`                           | `font-extrabold` 800                      | `tracking-tight`                                      | `uppercase`                    |
| Display H3 / section           | `font-display` | `text-2xl xl:text-3xl` (also `text-3xl`)                                                      | `leading-tight` or `leading-none`        | 800, sometimes 700                        | — or tight                                            | `uppercase`                    |
| Pull quote                     | `font-quote`   | `text-3xl xl:text-4xl`                                                                        | `leading-tight`                          | `font-medium` 500                         | `tracking-tight`                                      | sentence                       |
| Learn guide headings           | `.doc-body`    | h1 `text-4xl xl:text-5xl`; h2 `text-3xl xl:text-4xl`; h3 `text-2xl xl:text-3xl`; h4 `text-lg` | h1–h3 `leading-tight`; h4 `leading-snug` | h1–h2 800; h3–h4 700                      | h1 `tracking-tight`; h2 `tracking-normal`             | h1–h3 `uppercase`; h4 sentence |

Display H1 and H2 sizes are inconsistent. Do not pick a new scale and do not change the pages.

H1 clusters already on the site:

- Home: `text-7xl max-sm:text-6xl lg:text-7xl 2xl:text-8xl`
- About, circle, fellowship: `text-6xl lg:text-8xl`
- Donate: `text-5xl sm:text-6xl lg:text-7xl xl:text-8xl`
- Human charter: `text-6xl max-sm:text-5xl lg:text-8xl xl:text-9xl`
- Campaigns `PageTitle`: often `text-6xl leading-[0.9] lg:text-8xl`

H2 clusters:

- About, circle, fellowship: `text-4xl lg:text-5xl xl:text-6xl max-sm:text-5xl`
- Home: `text-5xl lg:text-6xl xl:text-7xl`
- Human charter / builder: `text-5xl lg:text-6xl xl:text-7xl`

The internal reference page's display sample is not a new H1 decision. It uses `font-display text-5xl leading-none font-extrabold tracking-tight uppercase`.

## Spacing

`--spacing: 0.25rem` (4px). `p-4` is 1rem. `gap-2` is 0.5rem. One token covers the scale; there is not a separate custom property per step.

Core steps in heavy use: 0, 0.5 (2px), 1 (4px), 1.5 (6px), 2 (8px), 2.5 (10px), 3 (12px), 3.5 (14px), 4 (16px), 5 (20px), 6 (24px), 7 (28px), 8 (32px), 10 (40px), 12 (48px), 14 (56px), 16 (64px), 20 (80px), 24 (96px).

Rarer steps stay available and are not given special tokens: 9, 11, 28, 4.5, 6.5, 3.25, and the other one-off multiples already in the source.

Usual action padding is `px-4 py-3`. Usual chrome is `border-2` and ink.

## Radius

Canonical for buttons, kickers, fact pills, and most marketing chrome: **0**. That is no `rounded-*` class, or `rounded-none`. `components/ui/button.tsx` has no radius class. Do not add one.

`rounded-full` is the other canonical radius: pills, dots, decorative circles, Atlas chips, and the `marker` underline.

In Tailwind CSS 4.3.5, `rounded-none` and `rounded-full` are hardcoded utilities. They do not read `--radius-none` or `--radius-full`, so those keys are not added.

| Class          | What 4.3.5 emits                      |
| -------------- | ------------------------------------- |
| `rounded-none` | `border-radius: 0`                    |
| `rounded-full` | `border-radius: calc(infinity * 1px)` |

`calc(infinity * 1px)` is the 4.3.5 form of the pill radius (the value older Tailwind docs called 9999px). The `marker` utility already uses that infinity radius and is unchanged.

These default theme keys are pinned so existing classes, including Atlas, keep the same computed radius. Do not restyle Atlas to sharp corners.

| Token          | Value          | Class         |
| -------------- | -------------- | ------------- |
| `--radius`     | 0.25rem / 4px  | `rounded`     |
| `--radius-xs`  | 0.125rem / 2px | `rounded-xs`  |
| `--radius-sm`  | 0.25rem / 4px  | `rounded-sm`  |
| `--radius-md`  | 0.375rem / 6px | `rounded-md`  |
| `--radius-lg`  | 0.5rem / 8px   | `rounded-lg`  |
| `--radius-xl`  | 0.75rem / 12px | `rounded-xl`  |
| `--radius-2xl` | 1rem / 16px    | `rounded-2xl` |
| `--radius-3xl` | 1.5rem / 24px  | `rounded-3xl` |
| `--radius-4xl` | 2rem / 32px    | `rounded-4xl` |

## Button

Source: `components/ui/button.tsx`. One component. Do not invent a second button.

Shared classes: `font-body font-black uppercase`, `border-2 border-ink` on the filled and outline variants, no radius. Focus-visible is `outline-2 outline-offset-4 outline-ring` (ink). Disabled sets `opacity-60`.

| Variant    | Fill                    | Label                                                  | Hover                                                |
| ---------- | ----------------------- | ------------------------------------------------------ | ---------------------------------------------------- |
| `primary`  | `bg-primary` (coral)    | `text-primary-foreground` (ink, 6.18:1)                | `bg-accent text-accent-foreground` (coral-soft, ink) |
| `outline`  | transparent             | `text-ink`                                             | `bg-ink text-paper`                                  |
| `donation` | `bg-secondary` (yellow) | `text-secondary-foreground` (ink, 10.31:1)             | `bg-secondary/80`                                    |
| `link`     | none                    | `text-ink`, `text-xs`, `tracking-wider`, bottom border | `border-coral-dark text-coral-dark`                  |

| Size      | Classes                                                                                          |
| --------- | ------------------------------------------------------------------------------------------------ |
| `default` | `px-4 py-3 text-sm`                                                                              |
| `inline`  | no size classes. The `link` variant uses `size="inline"` so `text-sm` does not replace `text-xs` |

`ActionLink` uses the same variants at the default size. `TextLink` is the `link` variant at `size="inline"`.

Header Join and Donate stay custom CSS. They are not this component.

## Reference page

`/internal/design-system` shows this button, the swatches, and the roles. It is `noindex`, disallowed in `app/robots.ts`, and absent from `app/sitemap.ts` and from the header and footer nav.
