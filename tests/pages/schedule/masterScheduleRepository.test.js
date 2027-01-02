import assert from 'node:assert/strict'
import test from 'node:test'
import { createMasterScheduleRepository } from '../../../src/pages/schedule/masterScheduleRepositoryCore.js'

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

test('getMasterSchedule reads a weekday template from Supabase', async () => {
  const schedule = { 'alice-id': { '8:00 AM': 'lab' } }
  const client = createFakeClient(() => ({ data: { schedule }, error: null }))
  const repository = createMasterScheduleRepository(client)

  assert.deepEqual(await repository.getMasterSchedule(1), schedule)
  assert.deepEqual(client.queries[0], {
    table: 'master_schedule_days',
    operation: 'select',
    columns: 'schedule',
    filters: [{ column: 'weekday', value: 1 }],
  })
})

test('getMasterSchedule returns a blank template when no row exists', async () => {
  const client = createFakeClient(() => ({ data: null, error: null }))
  const repository = createMasterScheduleRepository(client)

  assert.deepEqual(await repository.getMasterSchedule(1), {})
})

test('saveMasterSchedule upserts the template using weekday as its conflict key', async () => {
  const client = createFakeClient(() => ({ data: null, error: null }))
  const repository = createMasterScheduleRepository(client)
  const schedule = { 'alice-id': { '8:00 AM': 'lab' } }

  await repository.saveMasterSchedule(1, schedule)

  assert.deepEqual(client.queries[0], {
    table: 'master_schedule_days',
    operation: 'upsert',
    filters: [],
    values: { weekday: 1, schedule },
    options: { onConflict: 'weekday' },
  })
})

test('master schedule repository reports Supabase query errors', async () => {
  const client = createFakeClient(() => ({ data: null, error: new Error('Request denied') }))
  const repository = createMasterScheduleRepository(client)

  await assert.rejects(repository.getMasterSchedule(1), /Request denied/)
  await assert.rejects(repository.saveMasterSchedule(1, {}), /Request denied/)
})
