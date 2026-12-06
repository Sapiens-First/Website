# Palette C — bright and warm

Selected by Rohan on October 15, 2026 for local implementation and review. Publication requires his approval of the combined localhost preview. Develop in small local commits and publish the approved batch together.

All colors live in `app/globals.css`. Tailwind default colors are switched off (`--color-*: initial`), so only the tokens below exist as classes. Do not add hex values to components; photography, illustration skin and rock tones, and third-party logos are the only exceptions.

## Themes

Two themes share the same token names. The Sapiens First values sit in `@theme`; No Tech Kings overrides them under `[data-theme="ntk"]` with dark surfaces and yellow as its main color. Components never check the theme for color.

## Semantic tokens

| Token                                    | Use                                | Sapiens First               | No Tech Kings       |
| ---------------------------------------- | ---------------------------------- | --------------------------- | ------------------- |
| background / foreground                  | Page canvas and body text          | #FFFDF5 / #18251F           | #070707 / #FFFDF5   |
| card, popover (+ -foreground)            | Raised surfaces                    | #FFFFFF                     | #121212             |
| muted / muted-foreground                 | Alternate sections, secondary copy | #FFF3D6 / #59665E           | #1A1A18 / 76% paper |
| inverse / inverse-foreground             | Dark blocks on light pages         | #18251F / #FFFDF5           | #FFFDF5 / #070707   |
| primary (+ -foreground, -hover, -border) | Main actions, Join                 | #FF7870                     | #FFC928             |
| secondary (+ -foreground)                | Donate and second actions          | #FFC928                     | #FFFDF5             |
| accent (+ -foreground)                   | Pale coral tags and hovers         | #FFE8E3                     | 12% paper           |
| emphasis                                 | Readable red text, eyebrows        | #B53236                     | #FFC928             |
| link / link-hover                        | Text links                         | #18251F / #B53236           | #FFC928 / #FFFDF5   |
| highlight                                | Marker underline                   | #FFC928                     | #FFC928             |
| border / border-strong                   | Hairlines and outlines             | #DBD7C7 / #18251F           | 16% paper / #FFFDF5 |
| input, ring                              | Form outlines and focus            | #18251F                     | 40% paper, #FFC928  |
| destructive                              | Errors                             | #B53236                     | #FFB4A8             |
| success (+ -foreground, -muted)          | Success states                     | #00A878 / #006C4B / #E6F2EA | same                |

## Decorative palette

Same in both themes, for illustrations, charts and accent blocks: coral #FF7870, yellow #FFC928, blue #1678EE, blue-dark #1557A4, blue-light #79B7FF, blue-soft #D8EBFF, purple #8B4DFF, pink #ED3B91, peach #FFD5B5, navy #16344A, glow #FFA62B, glow-soft #FFD08A, ember #FF5A26, white, black, discord #5865F2, discord-dark #4752C4.

Near-identical shades were merged into these on December 6, 2026: amber and orange tints into glow, pale gold into glow-soft, warm creams into muted, sage into success-foreground, purple-dark into purple. The Join button moved from blue to primary coral.

The header and footer use the original orange flame in `public/favicons/android-chrome-192x192.png`. The browser, Apple touch, and installed app icons use the matching sizes. The original files and the blue flame variant are archived with checksums under `design/brand/archive/2026-10-15-flame/`. See `design/brand/README.md` for asset provenance.

The manifest and browser theme match the paper canvas. Atlas circle colors use the selected C tints, retaining record/category assignments and existing label behavior. Its scrolling toolbar sticks at the header height, directly under the header (64px, 72px from `sm`, set in `components/shared/site-header.tsx`); it stays static on smaller screens. Recheck this offset when changing header dimensions. Brand overlays follow the base color at their previous opacity. Photography and skin tones keep their natural colors.
