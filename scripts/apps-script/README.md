# Gifts from Convex

This Apps Script copies gift rows from Convex into the Financial Plan sheet. Names stay off unless `INCLUDE_NAMES` is `1`.

## Script Properties

Set these on the Apps Script project. Do not put the secret or the deployment URL in the sheet or in this file.

| Property             | Required | What it is                                                                                                        |
| -------------------- | -------- | ----------------------------------------------------------------------------------------------------------------- |
| `CONVEX_SITE_URL`    | Yes      | The Convex HTTP origin, such as `https://<deployment>.convex.site`                                                |
| `GIFT_TOTALS_SECRET` | Yes      | The same secret stored on the Convex deployment as `GIFT_TOTALS_SECRET`                                           |
| `INCLUDE_NAMES`      | No       | Set to `1` to request `includeNames=1` and write the `donor_name` column. Leave unset to keep names off the sheet |

The Convex route stays disabled until `GIFT_TOTALS_SECRET` is set on that deployment.

## Setup

1. Open the Financial Plan spreadsheet.
2. Extensions → Apps Script.
3. Paste `gifts-from-convex.gs` into the project.
4. Project Settings → Script Properties, then add `CONVEX_SITE_URL` and `GIFT_TOTALS_SECRET`. Add `INCLUDE_NAMES` only if the sheet should show donor names.
5. Run `refreshGiftsFromConvex` once and approve the UrlFetch permission.
6. Run `installHourlyGiftsRefresh` once to refresh the tab every hour.

The script clears and rewrites the tab `Gifts (from Convex)` with a header row and one row per gift, then protects that tab as warning-only.

## Columns

The sheet formulas read fixed columns. The header row is always:

| Column | Field                                           |
| ------ | ----------------------------------------------- |
| A      | `gift_id`                                       |
| B      | `date`                                          |
| C      | `month`                                         |
| D      | `donor_ref`                                     |
| E      | `amount`                                        |
| F      | `type`                                          |
| G      | `channel`                                       |
| H      | `fund`                                          |
| I      | `fee`                                           |
| J      | `net`                                           |
| K      | `recurring`                                     |
| L      | `stage`                                         |
| M      | `mercury_match`                                 |
| N      | `project`                                       |
| O      | `notes`                                         |
| P      | `tags`                                          |
| Q      | `donor_name` (only when `INCLUDE_NAMES` is `1`) |

`amount` is the gross gift in dollars. The general fund display name is `Sapiens First`.
