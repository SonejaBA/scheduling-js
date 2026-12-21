import assert from 'node:assert/strict'
import test from 'node:test'
import { staff, timeSlots } from '../src/gridData.js'

test('each staff column has its own ID', () => {
  const ids = staff.map(person => person.id)
  assert.equal(new Set(ids).size, staff.length)
})

test('the grid has half-hour rows from 8 AM through 6 PM', () => {
  assert.deepEqual(timeSlots, [
    '8:00 AM', '8:30 AM', '9:00 AM', '9:30 AM',
    '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM',
    '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM',
    '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM',
    '6:00 PM',
  ])
})
