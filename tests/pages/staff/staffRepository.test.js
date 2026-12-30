import assert from 'node:assert/strict'
import test from 'node:test'
import { createStaffRepository } from '../../../src/pages/staff/staffRepositoryCore.js'

const storageKey = 'scheduling-js.staff-manager.v1'

function createStorage(savedValue = null) {
  const values = new Map(savedValue === null ? [] : [[storageKey, savedValue]])

  return {
    getItem(key) {
      return values.get(key) ?? null
    },
    removeItem(key) {
      values.delete(key)
    },
    has(key) {
      return values.has(key)
    },
  }
}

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
        order(column, options) {
          query.orderBy = { column, ...options }
          return builder
        },
        insert(values) {
          query.operation = 'insert'
          query.values = values
          return builder
        },
        update(values) {
          query.operation = 'update'
          query.values = values
          return builder
        },
        delete() {
          query.operation = 'delete'
          return builder
        },
        eq(column, value) {
          query.filters.push({ column, value })
          return builder
        },
        single() {
          return Promise.resolve(resolveQuery(query))
        },
        then(resolve, reject) {
          return Promise.resolve(resolveQuery(query)).then(resolve, reject)
        },
      }

      return builder
    },
  }
}

test('Supabase rows take priority and are requested in staff order', async () => {
  const remoteStaff = [{ id: 'remote-1', name: 'Rae', sort_order: 0 }]
  const storage = createStorage(JSON.stringify([{ id: 'local-1', name: 'Local' }]))
  const client = createFakeClient(() => ({ data: remoteStaff, error: null }))
  const repository = createStaffRepository(client, () => storage)

  assert.deepEqual(await repository.getStaff(), remoteStaff)
  assert.deepEqual(client.queries[0].orderBy, {
    column: 'sort_order',
    ascending: true,
  })
  assert.equal(client.queries.length, 1)
  assert.equal(storage.has(storageKey), true)
})

test('empty Supabase imports saved staff with stable IDs and clears local storage after success', async () => {
  const oldStaff = [
    { id: 'staff-b', name: 'Bea' },
    { id: 'staff-a', name: 'Ari' },
  ]
  const storage = createStorage(JSON.stringify(oldStaff))
  const importedStaff = oldStaff.map((person, sort_order) => ({ ...person, sort_order }))
  const client = createFakeClient(query => (
    query.operation === 'select'
      ? { data: [], error: null }
      : { data: importedStaff, error: null }
  ))
  const repository = createStaffRepository(client, () => storage)

  assert.deepEqual(await repository.getStaff(), importedStaff)
  assert.deepEqual(client.queries[1].values, importedStaff)
  assert.equal(storage.has(storageKey), false)
})

test('failed local import keeps the saved staff for a later retry', async () => {
  const savedStaff = JSON.stringify([{ id: 'staff-1', name: 'Alex' }])
  const storage = createStorage(savedStaff)
  const client = createFakeClient(query => (
    query.operation === 'select'
      ? { data: [], error: null }
      : { data: null, error: new Error('Insert denied') }
  ))
  const repository = createStaffRepository(client, () => storage)

  await assert.rejects(repository.getStaff(), /Insert denied/)
  assert.equal(storage.getItem(storageKey), savedStaff)
})

test('invalid saved JSON is left untouched when Supabase is empty', async () => {
  const storage = createStorage('{broken json')
  const client = createFakeClient(() => ({ data: [], error: null }))
  const repository = createStaffRepository(client, () => storage)

  assert.deepEqual(await repository.getStaff(), [])
  assert.equal(storage.getItem(storageKey), '{broken json')
})

test('add uses the database-generated ID and stores the requested order', async () => {
  const added = { id: 'generated-id', name: 'Mina', sort_order: 3 }
  const client = createFakeClient(() => ({ data: added, error: null }))
  const repository = createStaffRepository(client)

  assert.deepEqual(await repository.addStaff('Mina', 3), added)
  assert.deepEqual(client.queries[0].values, { name: 'Mina', sort_order: 3 })
})

test('rename and delete target the stable staff ID', async () => {
  const renamed = { id: 'staff-7', name: 'Updated', sort_order: 2 }
  const client = createFakeClient(query => (
    query.operation === 'update'
      ? { data: renamed, error: null }
      : { data: null, error: null }
  ))
  const repository = createStaffRepository(client)

  assert.deepEqual(await repository.renameStaff('staff-7', 'Updated'), renamed)
  await repository.deleteStaff('staff-7')
  assert.deepEqual(client.queries[0].filters, [{ column: 'id', value: 'staff-7' }])
  assert.deepEqual(client.queries[1].filters, [{ column: 'id', value: 'staff-7' }])
})

test('reorder writes each staff member with their new position', async () => {
  const client = createFakeClient(() => ({ data: null, error: null }))
  const repository = createStaffRepository(client)

  await repository.saveStaffOrder([
    { id: 'staff-b', name: 'Bea' },
    { id: 'staff-a', name: 'Ari' },
  ])

  assert.deepEqual(client.queries.map(query => ({
    values: query.values,
    filters: query.filters,
  })), [
    { values: { sort_order: 0 }, filters: [{ column: 'id', value: 'staff-b' }] },
    { values: { sort_order: 1 }, filters: [{ column: 'id', value: 'staff-a' }] },
  ])
})

test('repository reports when Supabase is not configured', async () => {
  const repository = createStaffRepository(null)

  await assert.rejects(repository.getStaff(), /Supabase is not configured/)
})
