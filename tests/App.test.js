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
const { default: SchedulePage } = await vite.ssrLoadModule('/src/pages/schedule/SchedulePage.jsx')
const { default: ScheduleGrid } = await vite.ssrLoadModule('/src/pages/schedule/ScheduleGrid.jsx')
const { timeSlots } = await vite.ssrLoadModule('/src/pages/schedule/gridData.js')

function renderSchedule(staff) {
  return renderToStaticMarkup(createElement(SchedulePage, { staff }))
}

test('the app shell shows navigation and a loading state before staff loads', () => {
  const html = renderToStaticMarkup(createElement(App))

  assert.match(html, /Staff schedule/)
  assert.match(html, /Manage staff/)
  assert.match(html, /Loading staff/)
})

test('the grid keeps staff columns in the supplied order', () => {
  const html = renderToStaticMarkup(createElement(ScheduleGrid, {
    staff: [
      { id: 'b', name: 'Zoe' },
      { id: 'a', name: 'Alex' },
    ],
    timeSlots,
    schedule: {},
    selectedAssignment: null,
    isClearing: false,
    onCellPaint() {},
    onCellClear() {},
    onClearStrokeStart() {},
    onClearStrokeEnd() {},
  }))
  const headers = html.match(/<thead>.*?<\/thead>/s)[0]

  assert.match(headers, /Zoe.*Alex/)
  assert.equal(headers.match(/scope="col"/g).length, 6) // Time plus two people + three station headers
})

test('schedule page shows a loading state while its date loads', () => {
  const html = renderSchedule([])

  assert.match(html, /Loading schedule/)
  assert.match(html, /role="status"/)
  assert.match(html, /aria-hidden="true".*?<table/s)
})
