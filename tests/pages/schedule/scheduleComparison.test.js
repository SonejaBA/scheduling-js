import assert from 'node:assert/strict'
import { test } from 'node:test'
import { schedulesAreEqual } from '../../../src/pages/schedule/scheduleComparison.js'

test('an empty staff entry is equal to a completely blank schedule', () => {
  assert.equal(schedulesAreEqual({}, { 'alice-id': {} }), true)
})

test('schedules are equal when their assignments match, regardless of key order', () => {
  const savedSchedule = {
    'alice-id': { '8:00 AM': 'lab', '8:30 AM': 'lunch' },
    'bea-id': { '9:00 AM': 'front-1' },
  }
  const currentSchedule = {
    'bea-id': { '9:00 AM': 'front-1' },
    'alice-id': { '8:30 AM': 'lunch', '8:00 AM': 'lab' },
  }

  assert.equal(schedulesAreEqual(savedSchedule, currentSchedule), true)
})

test('schedules are different when a cell assignment differs', () => {
  const savedSchedule = { 'alice-id': { '8:00 AM': 'lab' } }
  const changedSchedule = { 'alice-id': { '8:00 AM': 'lunch' } }

  assert.equal(schedulesAreEqual(savedSchedule, changedSchedule), false)
})
