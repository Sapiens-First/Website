# Gifts from Convex

This Apps Script copies gift rows from Convex into the Financial Plan sheet. Names stay off unless `INCLUDE_NAMES` is `1`.

## Script Properties

Set these on the Apps Script project. Do not put the secret or the deployment URL in the sheet or in this file.

| Property             | Required | What it is                                                                                                        |
| -------------------- | -------- | ----------------------------------------------------------------------------------------------------------------- |
| `CONVEX_SITE_URL`    | Yes      | The Convex HTTP origin, such as `https://<deployment>.convex.site`                                                |
| `GIFT_TOTALS_SECRET` | Yes      | The same secret stored on the Convex deployment as `GIFT_TOTALS_SECRET`                                           |
| `INCLUDE_NAMES`      | No       | Set to `1` to request `includeNames=1` and write the `donor_name` column. Leave unset to keep names off the sheet |
| `SHEET_LABEL`        | No       | Text written to A1. Defaults to `Live from Convex. Read-only; do not edit. Refreshed <timestamp>`                 |

The Convex route stays disabled until `GIFT_TOTALS_SECRET` is set on that deployment.

## Setup

1. Open the Financial Plan spreadsheet.
2. Extensions → Apps Script.
3. Paste `gifts-from-convex.gs` into the project.
4. Project Settings → Script Properties, then add `CONVEX_SITE_URL` and `GIFT_TOTALS_SECRET`. Add `INCLUDE_NAMES` only if the sheet should show donor names. Add `SHEET_LABEL` only to replace the default A1 label.
5. Run `refreshGiftsFromConvex` once and approve the UrlFetch permission.
6. Run `installHourlyGiftsRefresh` once to refresh the tab every hour.

The script writes A1 as the live label, headers in row 2, and gifts from row 3 on the tab `Gifts (from Convex)` only. It writes the new block in one `setValues` call, then clears leftover rows below in columns A:Q. It does not touch other tabs. Then it protects that tab as warning-only.

`gift_id` is `source:externalId`, so it stays the same after undo and reimport and after a move to another Convex deployment. `donor_ref` is a hash of the friend's `legacyId` or normalized email, or of the supporter email, plus the Convex variable `GIFT_DONOR_REF_SALT`. Anonymous gifts hash `source:externalId`. Use the same salt on every deployment.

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
