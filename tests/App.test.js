import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

// Use Vite to load JSX in Node without starting a web server.
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
after(() => vite.close())

const { default: App } = await vite.ssrLoadModule('/src/App.jsx')

function renderSchedule(context, staff) {
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const storage = new Map([['scheduling-js.staff-manager.v1', JSON.stringify(staff)]])

  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: key => storage.get(key) },
  })
  context.after(() => {
    if (originalStorage) {
      Object.defineProperty(globalThis, 'localStorage', originalStorage)
    } else {
      delete globalThis.localStorage
    }
  })

  return renderToStaticMarkup(createElement(App))
}

test('the schedule starts with the saved staff count and column order', context => {
  const html = renderSchedule(context, [
    { id: 'b', name: 'Zoe' },
    { id: 'a', name: 'Alex' },
  ])
  const headers = html.match(/<thead>.*?<\/thead>/s)[0]

  assert.match(html, /2 staff/)
  assert.match(headers, /Zoe.*Alex/)
  assert.equal(headers.match(/scope="col"/g).length, 3) // Time plus two people
})

test('an empty staff list shows instructions instead of sample columns', context => {
  const html = renderSchedule(context, [])

  assert.match(html, /0 staff/)
  assert.match(html, /Add staff in/)
  assert.doesNotMatch(html, /<table/)
})
