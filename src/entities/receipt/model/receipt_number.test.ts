import { describe, expect, it } from 'vitest'

import { set_timezone } from '@/test/timezone'

import { make_receipt_number, number_following_date, receipt_number_for, receipt_number_pattern } from './receipt_number'

describe('make_receipt_number', () => {
  it('zero-pads a single-digit month and day just after midnight', () => {
    expect(make_receipt_number(new Date(2026, 0, 5, 0, 5, 9))).toBe('REF-20260105-000509')
  })

  it('handles the last second of the year', () => {
    expect(make_receipt_number(new Date(2026, 11, 31, 23, 59, 59))).toBe(
      'REF-20261231-235959',
    )
  })

  it('always matches the documented pattern', () => {
    const samples = [
      new Date(2026, 0, 5, 0, 5, 9),
      new Date(2026, 11, 31, 23, 59, 59),
      new Date(2026, 8, 9, 9, 9, 9),
      new Date(2026, 1, 28, 12, 0, 0),
    ]
    for (const sample of samples) {
      expect(make_receipt_number(sample)).toMatch(receipt_number_pattern)
    }
  })

  it('reads the local clock, not UTC', () => {
    let restore = () => {}
    try {
      // The same instant, 22:00 UTC on 4 January, is a different local day per zone.
      const instant = new Date(Date.UTC(2026, 0, 4, 22, 0, 0))
      restore = set_timezone('Asia/Manila')
      expect(make_receipt_number(instant)).toBe('REF-20260105-060000')
      restore()
      restore = set_timezone('America/Los_Angeles')
      expect(make_receipt_number(instant)).toBe('REF-20260104-140000')
    } finally {
      restore()
    }
  })
})

describe('receipt_number_for', () => {
  it('takes the Receipt date for its date part and the moment for its time part', () => {
    expect(receipt_number_for('2026-12-03', new Date(2026, 11, 11, 15, 42, 9))).toBe('REF-20261203-154209')
  })
})

describe('number_following_date', () => {
  const now = new Date(2026, 11, 11, 15, 42, 9)

  it('rebuilds a number that names another day from the date and the moment', () => {
    expect(number_following_date('REF-20261211-104530', '2026-12-03', now)).toBe('REF-20261203-154209')
  })

  it('keeps a number that already names the date', () => {
    expect(number_following_date('REF-20261203-104530', '2026-12-03', now)).toBe('REF-20261203-104530')
  })

  it('leaves the number alone for an empty or impossible date', () => {
    expect(number_following_date('REF-20261211-104530', '', now)).toBe('REF-20261211-104530')
    expect(number_following_date('REF-20261211-104530', '2026-02-30', now)).toBe('REF-20261211-104530')
  })
})
