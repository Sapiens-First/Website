# Palette C — bright and warm

Selected by Rohan on October 15, 2026 for local implementation and review. Publication requires his approval of the combined localhost preview. Develop in small local commits and publish the approved batch together.

All colors live in `app/globals.css`. Tailwind default colors are switched off (`--color-*: initial`), so only the tokens below exist as classes. Do not add hex values to components; photography, illustration skin and rock tones, and third-party logos are the only exceptions.

## Themes

Two themes share the same token names. The Sapiens First values sit in `@theme`; No Tech Kings overrides them under `[data-theme="ntk"]` with dark surfaces and yellow as its main color. Components never check the theme: color, heading type and card surface all come from tokens.

## Semantic tokens

Text on card, popover and accent surfaces uses `foreground`; text on secondary uses `primary-foreground`. Tints use opacity on a base token (`bg-success/10`, `bg-blue/15`).

| Token                            | Use                                | Sapiens First     | No Tech Kings        |
| -------------------------------- | ---------------------------------- | ----------------- | -------------------- |
| background / foreground          | Page canvas and body text          | #FFFDF5 / #18251F | #070707 / #FFFDF5    |
| card                             | Raised surfaces                    | #FFFFFF           | 60% #070707, blurred |
| popover                          | Menus and dropdowns                | #FFFFFF           | #121212              |
| muted / muted-foreground         | Alternate sections, secondary copy | #FFF3D6 / #59665E | #1A1A18 / 76% paper  |
| subtle                           | Skeletons, chips, hover tints      | 5% ink            | 5% paper             |
| inverse / inverse-foreground     | Dark blocks on light pages         | #18251F / #FFFDF5 | #FFFDF5 / #070707    |
| primary (+ -foreground, -border) | Main actions, Join                 | #FF7870           | #FFC928              |
| secondary                        | Donate and second actions          | #FFC928           | #FFFDF5              |
| accent                           | Pale coral tags and hovers         | #FFE8E3           | 12% paper            |
| emphasis                         | Readable red text, eyebrows        | #B53236           | #FFC928              |
| link / link-hover                | Text links                         | #18251F / #B53236 | #FFC928 / #FFFDF5    |
| border / border-strong           | Hairlines and outlines             | #DBD7C7 / #18251F | 16% paper / #FFFDF5  |
| frame                            | Card outlines and FAQ rules        | #18251F           | 16% paper            |
| input, ring                      | Form outlines and focus            | #18251F           | 40% paper, #FFC928   |
| destructive                      | Errors                             | #B53236           | #FFB4A8              |
| success (+ -foreground)          | Success states                     | #00A878 / #006C4B | same                 |

## Type and shape tokens

| Token                   | Use                    | Sapiens First             | No Tech Kings         |
| ----------------------- | ---------------------- | ------------------------- | --------------------- |
| font-display, font-body | Heading and body fonts | Barlow Condensed, DM Sans | NTK display, NTK sans |
| font-weight-heading     | h1, h2 and `Heading`   | 800                       | 400                   |
| leading-heading         | Heading line height    | 1                         | 0.88                  |
| text-shadow-heading     | Heading shadow         | none                      | soft drop shadow      |
| blur-card               | Card backdrop blur     | 0                         | 8px                   |

Corners are square everywhere. The radius scale is removed from the theme, so `rounded-sm` to `rounded-3xl` do not exist; `rounded-full` is kept only for true circles such as dots, avatars and illustrations.

Font weights are limited to four: `font-normal`, `font-medium`, `font-bold` and `font-extrabold`; other weights are removed from the theme. Body copy uses `<Text>` (sizes `lead`, default, `base`, `sm`, `caption`; tone `muted`) and small uppercase labels use `<Eyebrow>`. All display-font text uses `<Heading>` (sizes `display`, `xl`, `lg` default, `md`, `sm`, and `title` for body-font card titles); pass `as="p"`, `"span"`, `"strong"` or `"dt"` for stats and numbers that are not headings. Page widths use `<Container>` (`narrow`, `content`, `wide`, `site`; `layout="split"` for two columns). Page bands use `<Section>` (tone clear by default, `muted`, `yellow`, `inverse`; spacing default, `compact`, `none`); boxes inside a band use `<Card>` (`size="sm"` for tighter padding, `tone="subtle"` for the light hairline used in Atlas), never `Section`.

Shadows: `shadow-hard-sm`, `shadow-hard`, `shadow-hard-lg` and `shadow-hard-xl` are offset ink shadows; add any color class to tint them (`shadow-hard shadow-yellow`). `inset-shadow-bar` marks a selected or hovered row. Buttons: `primary`, `secondary`, `outline`, `ghost`, `link`, with sizes `sm`, default, `lg` and `icon` (`size="sm"` on `link` for inline actions); `buttonVariants` styles a button look on a non-button element. Badges: `accent`, `yellow`, `purple`, `inverse`, `outline`, `success` (`size="lg"` for the large home section labels); choices use `ToggleGroup` (`variant="segment"` for view switches, `variant="chip"` for answer or filter chips; `type="single"` behaves as a radio group).

Forms: wrap each control in `Field` with a `FieldLabel` (and `FieldDescription` for help text); use `orientation="horizontal"` for a checkbox and its label. Group related controls in `FieldSet` with a `FieldLegend` (`variant="label"` for a small inline legend). Disclosure: `Collapsible` for a single show/hide, `Accordion` for a list, `Popover` for help text. Loading states use `Skeleton` blocks sized like the content they stand in for.

## Decorative palette

Same in both themes, for illustrations, charts and accent blocks: coral #FF7870, yellow #FFC928, blue #1678EE, blue-light #79B7FF, purple #8B4DFF, pink #ED3B91, peach #FFD5B5, navy #16344A, glow #FFA62B, glow-soft #FFD08A, ember #FF5A26, white, black, discord #5865F2.

Near-identical shades were merged into these on December 6, 2026: amber and orange tints into glow, pale gold into glow-soft, warm creams into muted, sage into success-foreground, purple-dark into purple. The Join button moved from blue to primary coral. On December 7, 2026 aliases and single-use tokens were removed: card-, popover-, accent- and secondary-foreground, highlight, success-muted, primary-hover (buttons brighten on hover), discord-dark, blue-dark (now blue or navy) and blue-soft (now `blue/15`).

The header and footer use the original orange flame in `public/favicons/android-chrome-192x192.png`. The browser, Apple touch, and installed app icons use the matching sizes. The original files and the blue flame variant are archived with checksums under `design/brand/archive/2026-10-15-flame/`. See `design/brand/README.md` for asset provenance.

The manifest and browser theme match the paper canvas. Atlas circle colors use the selected C tints, retaining record/category assignments and existing label behavior. Its scrolling toolbar sticks at the header height, directly under the header (64px, 72px from `sm`, set in `components/shared/site-header.tsx`); it stays static on smaller screens. Recheck this offset when changing header dimensions. Brand overlays follow the base color at their previous opacity. Photography and skin tones keep their natural colors.
