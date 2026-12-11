# Stamp the receipt with the moment it is exported

> **Reverted 2026-12-11.** The author removed the Exported line; see
> `docs/specs/2026-12-11-receipt-date-fixes/requirements.md`. The filename still carries the
> moment of export, which predates this spec.

## Goal

The author:

> "make sure that the export date and time that is the time that the receipt is being
> exported since we are saving it on localStorage"

## The bug

The receipt printed one date: the form's **Receipt date**. That field is part of the draft,
and the draft is autosaved to localStorage and restored on the next visit. So a draft
started on Monday and downloaded on Thursday printed Monday, with no time at all, and
nothing on the file said when it was actually made.

The download's **filename** was already right: `build_export_filename` stamps
`MMDDYYYYHHMMSS` from `new Date()` at export. Only the document itself had no export time.

## The decision

Two different facts, two lines (chosen by the author over replacing the date):

```
Receipt number   REF-20261016-154212
Date             16 October 2026            <- Receipt date field, the payment date
Exported         7 December 2026, 3:42 PM   <- the moment Download was clicked
```

- **Date** stays the user's Receipt date. It may be in the past on purpose (a receipt
  written for an earlier payment), so overwriting it with today would remove a feature.
- **Exported** is never stored. It is read from the clock when the export runs.

## How it works

| Where | What |
| --- | --- |
| `entities/receipt/model/long_date.ts` | `export_time(now)` -> `7 December 2026, 3:42 PM`, local calendar day plus `Intl.DateTimeFormat('en-PH')` 12-hour clock |
| `entities/receipt/model/receipt_view.ts` | `ReceiptView.exported_at`. `build_receipt_view(input, exported_at?)`; without a `Date` it is `pending_export` (`When downloaded`) |
| `entities/receipt/ui/receipt_blocks.tsx` | The `Exported` row in the metadata block, under `Date` |
| `features/receipt_export/model/run_export.ts` | Reads the clock **once** per export, stamps the view with it, and uses the same `Date` for the filename |
| `widgets/home_hero/model/demo_receipt.ts` | The landing page demo passes a fixed time so it renders the same on every visit |

The preview shows `When downloaded` because no file exists yet. The PNG and every PDF page
are rendered from the stamped view, so the time on the file and the time in its filename
are the same second.

The draft schema is unchanged: `exported_at` lives on the view, not in the form values, so
no draft migration is needed and an old draft cannot carry a stale export time.

## Acceptance

1. A PNG or PDF made from a restored draft prints the time of the click, not the draft's
   date. (`run_export.test.ts`, "the export time")
2. The printed time and the filename stamp agree to the minute. (same test)
3. The preview shows `When downloaded`, never a time that is not true yet.
   (`receipt_view.test.ts`, `receipt_document.test.tsx`)
4. The day is the device's local day, also just after midnight in Manila.
   (`long_date.test.ts`, `export_time`)
5. The Receipt date field and the `Date` row behave exactly as before.

## Not done

- Continuation pages of a multi-page PDF repeat `Date` in their running head, not
  `Exported`. The first page carries it; adding it to every page head was not asked for.
- The time has no zone label. It is the device's local time, which for this product's
  users is Philippine time.
