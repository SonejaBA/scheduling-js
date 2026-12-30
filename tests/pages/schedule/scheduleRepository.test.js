import assert from 'node:assert/strict'
import test from 'node:test'
import { createScheduleRepository } from '../../../src/pages/schedule/scheduleRepositoryCore.js'

function createFakeClient(resolveQuery) {
  const queries = []

  return {
    queries,
    from(table) {
      const query = { table, operation: 'select', filters: [] }
      queries.push(query)

      const builder = {
        select(columns) {
          query.columns = columns
          return builder
        },
        eq(column, value) {
          query.filters.push({ column, value })
          return builder
        },
        maybeSingle() {
          return Promise.resolve(resolveQuery(query))
        },
        upsert(values, options) {
          query.operation = 'upsert'
          query.values = values
          query.options = options
          return builder
        },
        then(resolve, reject) {
          return Promise.resolve(resolveQuery(query)).then(resolve, reject)
        },
      }

      return builder
    },
  }
}

test('getSchedule reads the requested date and returns its saved matrix', async () => {
  const schedule = { 'alice-id': { '8:00 AM': 'lab' } }
  const client = createFakeClient(() => ({ data: { schedule }, error: null }))
  const repository = createScheduleRepository(client)

  assert.deepEqual(await repository.getSchedule('2026-05-04'), schedule)
  assert.deepEqual(client.queries[0], {
    table: 'schedule_days',
    operation: 'select',
    columns: 'schedule',
    filters: [{ column: 'schedule_date', value: '2026-05-04' }],
  })
})

test('getSchedule returns a blank schedule when no row exists for that date', async () => {
  const client = createFakeClient(() => ({ data: null, error: null }))
  const repository = createScheduleRepository(client)

  assert.deepEqual(await repository.getSchedule('2026-05-04'), {})
})

test('saveSchedule upserts the date and matrix with the date as conflict key', async () => {
  const client = createFakeClient(() => ({ data: null, error: null }))
  const repository = createScheduleRepository(client)
  const schedule = { 'alice-id': { '8:00 AM': 'lab' } }

  await repository.saveSchedule('2026-05-04', schedule)

  assert.deepEqual(client.queries[0], {
    table: 'schedule_days',
    operation: 'upsert',
    filters: [],
    values: { schedule_date: '2026-05-04', schedule },
    options: { onConflict: 'schedule_date' },
  })
})

test('schedule repository reports Supabase query errors', async () => {
  const client = createFakeClient(() => ({ data: null, error: new Error('Request denied') }))
  const repository = createScheduleRepository(client)

  await assert.rejects(repository.getSchedule('2026-05-04'), /Request denied/)
  await assert.rejects(repository.saveSchedule('2026-05-04', {}), /Request denied/)
})
