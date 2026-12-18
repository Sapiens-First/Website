# Design system

Every page is built from the tokens in `app/globals.css` and the components in `components/ui` and `components/shared`. If something you need is missing, extend the system in one place instead of styling around it.

## Principles

- **Tokens, not values.** Colors, fonts, weights, radius and shadows come from theme tokens. Tailwind's default palette, radius scale and extra weights are switched off, so only our tokens exist as classes.
- **Components, not class strings.** Text uses `Text`, `Eyebrow` or `Heading`; boxes use `Card`; bands use `Section`; actions use `Button`; labels use `Badge`. A page only adds layout classes (grid, flex, gap, margin, width) on top.
- **One place per decision.** Variants live in the component's `cva` definition. If two pages need the same new look, add a variant; do not copy classes.
- **Themes are invisible to components.** Sapiens First and No Tech Kings share the same token names. Components never check the theme.

## Tokens

All tokens live in `app/globals.css`: base values in `@theme static`, shadows in `@theme inline`, and the No Tech Kings overrides under `[data-theme="ntk"]`.

### Semantic colors

| Token                            | Use                                |
| -------------------------------- | ---------------------------------- |
| background / foreground          | Page canvas and body text          |
| card                             | Raised surfaces                    |
| popover                          | Menus and dropdowns                |
| muted / muted-foreground         | Alternate sections, secondary copy |
| subtle                           | Skeletons, chips, hover tints      |
| inverse / inverse-foreground     | Dark blocks on light pages         |
| primary (+ -foreground, -border) | Main actions, Join                 |
| secondary                        | Donate and second actions          |
| accent                           | Pale tags and hovers               |
| emphasis                         | Readable accent text, eyebrows     |
| link / link-hover                | Text links                         |
| border / border-strong           | Hairlines and outlines             |
| frame                            | Card outlines and FAQ rules        |
| input, ring                      | Form outlines and focus            |
| destructive                      | Errors                             |
| success                          | Success states                     |

Values for both themes are in `app/globals.css`. Text on card, popover and accent uses `foreground`; text on secondary uses `primary-foreground`; text on inverse uses `inverse-foreground`. Tints are opacity on a base token (`bg-success/10`, `bg-blue/15`), not new tokens.

### Decorative palette

The same in both themes, for illustrations, charts and accent blocks: coral, yellow, blue, blue-light, purple, pink, peach, navy, glow, glow-soft, ember, white, black and discord. Use them for art and brand blocks, not for meaning (errors, success, links).

### Type, shape and depth

Fonts, heading weight, heading line height, heading shadow and card blur are tokens too, so the No Tech Kings theme can change them without touching components.

- Weights: `font-normal`, `font-medium`, `font-bold`, `font-extrabold` only.
- Corners are square. The radius scale is removed; `rounded-full` is kept only for true circles (dots, avatars).
- Shadows: `shadow-hard-sm`, `shadow-hard`, `shadow-hard-lg`, `shadow-hard-xl` are offset ink shadows. Add a color class to tint one (`shadow-hard shadow-yellow`).

### Adding or changing a token

Add the value to `@theme static`, add the No Tech Kings value if it differs, and add a row above. Never add a hex value in a component; the only exceptions are photography, illustration skin tones, third-party logos and Open Graph images, which cannot read CSS variables.

## Components

### Typography (`components/shared/text.tsx`, `heading.tsx`)

| Component | Variants                                                                       | Use                                              |
| --------- | ------------------------------------------------------------------------------ | ------------------------------------------------ |
| `Text`    | size `lead`, default, `base`, `sm`, `caption`; tone `muted`; `as` p, span, div | All body copy                                    |
| `Eyebrow` | tone `emphasis` (default), `muted`, `plain`                                    | Small uppercase labels above headings and in nav |
| `Heading` | size `display`, `xl`, `lg` (default), `md`, `sm`, `title`                      | All display-font text                            |

`Heading` takes `as` (`h1`–`h4`, `p`, `span`, `div`, `strong`, `dt`), so stats and numbers that are not headings still use it. `title` is the body-font card title. Each page has exactly one `h1`.

### Layout (`components/shared`)

- `Container`: page width (`narrow`, `content`, `wide`, `site`; `layout="split"` for two columns).
- `Section`: a full-width page band with a bottom rule. Tone `clear` (default), `muted`, `yellow`, `inverse`; spacing default, `compact`, `none`.
- `SplitSection`, `Faq`, `SiteHeader`, `SiteFooter`, `SiteBackdrop`: shared page parts.

### Surfaces and actions (`components/ui`)

- `Card`: any box inside a band. `size="sm"` for tighter padding, `tone="subtle"` for the light hairline used in Atlas, `asChild` to render as `article`, `li` and so on. Never use `Section` as a box.
- `Button`: `primary`, `secondary`, `outline`, `ghost`, `link`; sizes `sm`, default, `lg`, `icon`. Use `asChild` with `Link`. `buttonVariants` gives a button look to a non-button element.
- `Badge`: `accent`, `yellow`, `purple`, `inverse`, `outline`; `size="lg"` for the large home section labels.
- `ToggleGroup`: `variant="segment"` for view switches, `variant="chip"` for answer and filter chips.
- Forms: wrap each control in `Field` with `FieldLabel` (and `FieldDescription`); group with `FieldSet` and `FieldLegend`. Choices use `Combobox`: a search field and a scrolling list, in a bottom sheet on a phone and a popover from `sm` up. Typing narrows the list.
- Disclosure: `Collapsible` for one show/hide, `Accordion` for a list, `Popover` for help text, `Sheet` for side panels, `AlertDialog` for confirmations.
- Loading: `Skeleton` blocks sized like the content they replace.

`components/ui` holds shadcn components only. Add new ones with the shadcn CLI and adapt them to our tokens; do not hand-write look-alikes elsewhere.

## Styling rules

- Merge classes with `cn` from `lib/cn` (clsx plus tailwind-merge). Pass `className` through on every component so callers can add layout.
- Define variants with `cva` inside the component file and export the variants function only when another file needs the look (`buttonVariants`).
- Pages may add layout, spacing and positioning classes. They should not add type sizes, weights, colors, borders or shadows that a component variant already covers.
- No arbitrary values (`text-[17px]`, `bg-[#fff]`) outside `components/ui` and `components/shared`.
- CSS modules (`*.module.css`) are only for artwork and keyframe animation that Tailwind cannot express. Layout and type stay in Tailwind.

## Frontend practice

- Server components by default. Add `"use client"` only to the component that needs state, effects or browser APIs, and keep it as low in the tree as possible.
- Use `next/image` for images (with `sizes`, and `preload` only for the main above-the-fold image) and `next/font` for fonts.
- Use `Link` for internal navigation and `ExternalLink` for other sites.
- Respect reduced motion: animations use `motion-safe:` or a CSS module with a `prefers-reduced-motion` guard, and `scrollIntoView()` follows the global smooth-scroll setting.
- Accessibility: every control has a label, focus stays visible (`:focus-visible` ring), color contrast meets WCAG AA, status changes use `role="status"` or `aria-live`, embedded iframes have a `title` and `loading="lazy"`.
- Breakpoints: design mobile first; use `sm`, `md`, `lg`, `xl` and `max-*` variants rather than JavaScript width checks. Use `useWide` from `components/shared/in-view` only when behavior, not layout, must change.

## The special session pages (`/action`)

`public/action` is static HTML outside the Next.js build, so it cannot use these components. Its `assets/css/style.css` copies the Sapiens First tokens instead: the `--color-*` values at the top match `app/globals.css`, and its rules use only those variables (no hex or `rgb()`), the same fonts and the same square corners and hard shadows. To change a color, change it in `app/globals.css` and then in `style.css`; `scripts/action.test.ts` fails if they differ. Illustrations in `public/action/assets/img` keep their own colors.

## Brand assets

The logo and icons are in `public/favicons`; the manifest and theme color match the paper canvas. Photography and skin tones keep their natural colors.
