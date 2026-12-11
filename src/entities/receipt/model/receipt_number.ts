import { pad } from './pad'
import { today_local } from './receipt_date'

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

/** True when the number's date part is `date`. */
export function names_date(receipt_no: string, date: string) {
  return receipt_no.slice(4, 12) === date_digits(date)
}

export const receipt_number_pattern = /^REF-\d{8}-\d{6}$/
