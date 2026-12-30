import assert from 'node:assert/strict'
import test from 'node:test'
import {
  addDays,
  formatDateLabel,
  getLocalDateString,
  getWeekdayName,
} from '../../../src/pages/schedule/dateUtils.js'

test('today is formatted as a local calendar date', () => {
  const date = new Date(2026, 4, 4, 23, 30)

  assert.equal(getLocalDateString(date), '2026-05-04')
})

test('adding days handles month, year, and leap-day boundaries', () => {
  assert.equal(addDays('2024-02-28', 1), '2024-02-29')
  assert.equal(addDays('2024-02-29', 1), '2024-03-01')
  assert.equal(addDays('2025-12-31', 1), '2026-01-01')
  assert.equal(addDays('2026-01-01', -1), '2025-12-31')
})

test('weekday name matches the selected calendar date', () => {
  assert.equal(getWeekdayName('2026-05-04'), 'Monday')
  assert.equal(getWeekdayName('2026-05-09'), 'Saturday')
})

test('date label uses the month/day/year display format', () => {
  assert.equal(formatDateLabel('2026-12-30'), '12/30/2026')
})
