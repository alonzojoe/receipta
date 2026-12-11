# Receipt date fixes: drop Exported, number follows the date, date field fits

## Problem Statement

Three things are wrong for someone writing a receipt:

1. The receipt carries an **Exported** line (added 2026-12-07) that the author does not
   want. It adds a row and a `When downloaded` placeholder for no use.
2. The **Receipt number** is fixed when the form is first opened. Changing the **Receipt
   date** afterwards - on the Payment step or when going back from Review to edit - leaves a
   number that names a different day: date `3 December 2026`, number `REF-20261211-...`.
   A draft restored from localStorage can carry the same mismatch.
3. The **Receipt date** field spills out of the form on phones - iOS Safari, Chrome on
   Android and others - because the native date input keeps its own minimum width and
   centred text instead of fitting its box.

## Solution

1. The Exported line is gone from the preview, the PNG and the PDF. The download's filename
   still carries the moment of export, as it did before 2026-12-07.
2. Whenever the Receipt date changes to a real date, the Receipt number is rebuilt: the
   new date and the **current time**. `REF-20261211-104530`, date changed to 3 December at
   15:42:09, becomes `REF-20261203-154209`. A restored draft whose number names a different
   day than its Receipt date is corrected the same way when it opens; a draft that already
   agrees keeps its number untouched.
3. The Receipt date field fits its column on every browser: it may shrink, its text sits
   left like every other field, and it is the same height as the inputs around it.

## User Stories

1. As an issuer, I want the receipt to show only the Receipt number and the Receipt date
   in its header, so that it has no line I did not ask for.
2. As an issuer, I want the preview to stop showing `When downloaded`, so that the preview
   matches the file I will get.
3. As an issuer, I want the downloaded file's name to still carry when I downloaded it, so
   that two downloads of one receipt do not overwrite each other.
4. As an issuer, I want the Receipt number to change when I change the Receipt date, so that
   the number and the date on the receipt name the same day.
5. As an issuer, I want the number's time part to be the time I made the change, so that two
   receipts I re-date on the same day still get different numbers.
6. As an issuer, I want the number to follow the date when I edit it after going back from
   Review, so that editing in either place behaves the same.
7. As an issuer, I want the number left alone while the date field is empty or half-typed,
   so that it does not jump around or break while I type.
8. As an issuer, I want the number left alone when I change any other field, so that only
   the date drives it.
9. As an issuer returning to a saved draft, I want a number that disagrees with the date to
   be corrected when the draft opens, so that an old draft cannot export a wrong number.
10. As an issuer returning to a saved draft that already agrees, I want its number kept as
    it was, so that reloading the page does not give my receipt a new number.
11. As an issuer, I want the corrected number saved with the draft, so that the next reload
    shows the same number.
12. As a recipient, I want the Receipt number on the PDF and PNG to name the Receipt date,
    so that I can match it against my own records.
13. As an issuer on an iPhone, I want the Receipt date field inside the form, so that it
    does not overflow the screen or push the layout sideways.
14. As an issuer on Android Chrome, I want the same, so that the form fits there too.
15. As an issuer on any device, I want the date text aligned left like the other fields, so
    that the form reads as one column.
16. As an issuer, I want the date field the same height as the other inputs, so that the
    Payment step does not look broken.
17. As an issuer, I want the date picker to keep working as before (native picker, no future
    dates), so that the layout fix does not cost me anything.

## Implementation Decisions

- **Exported line removed** end to end: the view's export time field, the `Exported`
  label, the placeholder, the export-time formatter and the stamping in the export run.
  The export run keeps one clock read for the filename. The 2026-12-07 spec is marked
  reverted, not deleted, so its history stays readable.
- **Receipt number rule** lives in the receipt entity next to the existing number maker, as
  a pure function of a Receipt date and a moment: `REF-` + the date's digits + the moment's
  local `HHMMSS`. A second pure function says whether a number already names a given date.
- **On date change**: the Receipt date field's change, when the new value is a real date,
  sets the Receipt number from that date and the current time. Not on blur, not on submit,
  and not for an empty or impossible date. Wired through TanStack Form's field listener,
  so the Payment step and the edit-from-Review path share it (they render the same field).
- **On draft restore**: the form's initial load corrects a draft whose number does not name
  its Receipt date, using the load moment. The autosave then stores it as usual. Matching
  drafts are not touched.
- **Draft schema unchanged**: the number keeps its `REF-YYYYMMDD-HHMMSS` shape, so stored
  drafts stay valid.
- **Date field layout**: fixed on the date input only, with Tailwind utilities: allowed to
  shrink inside its column, native appearance reset so iOS stops imposing its width, text
  aligned left including WebKit's inner date value, and the same minimum height as the
  other inputs. No fixed widths, per the project's sizing rule.

## Testing Decisions

- Tests assert what a user or a caller sees - the number string, what the rendered receipt
  shows, what the form holds after typing - never how the listener is wired.
- **Seam 1, receipt entity (pure)**: the number-for-date function and the agrees-with-date
  check. Prior art: `receipt_number.test.ts`, `receipt_date.test.ts`, with the pinned test
  timezone.
- **Seam 2, the form as a user drives it**: change the Receipt date on the Payment step and
  read the number on Review; clear the date and see the number unchanged; reopen a draft
  that disagrees and see it corrected, one that agrees and see it kept. Prior art:
  `receipt_wizard_draft.test.tsx`, `payment_step.test.tsx` and the form harness. Time is
  frozen with fake timers faking only `Date`.
- **Removal**: the existing view, document and export-run tests are updated to the header
  without the Exported row; the export-time tests are deleted with the code.
- **Date field layout** is not unit tested: jsdom has no layout. It is checked by the author
  on real phones after merge.

## Out of Scope

- Any other change to the Receipt number's format.
- Letting the user type their own Receipt number.
- Restyling other inputs, or replacing the native date picker with a custom one.
- A time on the receipt itself.

## Further Notes

- The date field fix follows known iOS Safari and Chrome Android behaviour and was not seen
  on a device by the implementer: the author verifies it on a phone.
