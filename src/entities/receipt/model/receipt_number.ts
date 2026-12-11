import { pad } from './pad'
import { is_real_date, today_local } from './receipt_date'

/** `YYYY-MM-DD` -> `YYYYMMDD`. */
function date_digits(date: string) {
  return date.replaceAll('-', '')
}

/**
 * `REF-YYYYMMDD-HHMMSS`: the Receipt date's digits, then the local time of `now`. The date
 * part always names the Receipt date (GLOSSARY.md); the time part is when it was set. Call it
 * only with a real `YYYY-MM-DD` date.
 */
export function receipt_number_for(date: string, now: Date) {
  const time = `${pad(now.getHours(), 2)}${pad(now.getMinutes(), 2)}${pad(now.getSeconds(), 2)}`
  return `REF-${date_digits(date)}-${time}`
}

/**
 * `REF-YYYYMMDD-HHMMSS` from the device's local clock, because the person reads this
 * number against their own watch. Local getters, never `toISOString`, which is UTC.
 */
export function make_receipt_number(now: Date) {
  return receipt_number_for(today_local(now), now)
}

/** What a stored Receipt number must look like; group 1 is its date part. */
export const receipt_number_pattern = /^REF-(\d{8})-\d{6}$/

/**
 * The Receipt number for `date`: kept when it already names that date, otherwise rebuilt
 * from the date and `now`. An empty or half-typed date leaves it alone.
 */
export function number_following_date(receipt_no: string, date: string, now: Date) {
  if (!is_real_date(date)) return receipt_no
  if (receipt_number_pattern.exec(receipt_no)?.[1] === date_digits(date)) return receipt_no
  return receipt_number_for(date, now)
}
