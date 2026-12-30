import assert from 'node:assert/strict'
import { after, afterEach, test } from 'node:test'
import { createElement } from 'react'
import { JSDOM } from 'jsdom'
import { createServer } from 'vite'

// Give React Testing Library a simulated browser document.
const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  pretendToBeVisual: true,
  url: 'http://localhost',
})

globalThis.window = dom.window
globalThis.document = dom.window.document
globalThis.HTMLElement = dom.window.HTMLElement
globalThis.Node = dom.window.Node
globalThis.MutationObserver = dom.window.MutationObserver
globalThis.requestAnimationFrame = dom.window.requestAnimationFrame.bind(dom.window)
globalThis.cancelAnimationFrame = dom.window.cancelAnimationFrame.bind(dom.window)
globalThis.IS_REACT_ACT_ENVIRONMENT = true

Object.defineProperty(globalThis, 'navigator', {
  configurable: true,
  value: dom.window.navigator,
})

// ScheduleGrid uses ResizeObserver to measure its grid in a real browser.
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

const { render, screen, cleanup } = await import('@testing-library/react')
const userEvent = (await import('@testing-library/user-event')).default

// Use Vite to load the React component without starting the development server.
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const { default: SchedulePage } = await vite.ssrLoadModule('/src/pages/schedule/SchedulePage.jsx')

afterEach(() => {
  cleanup()
})

after(async () => {
  cleanup()
  await vite.close()
  dom.window.close()
})

test('clicking a schedule cell paints the selected assignment', async () => {
  const user = userEvent.setup()

  render(createElement(SchedulePage, {
    staff: [{ id: 'alice-id', name: 'Alice' }],
  }))

  await user.click(screen.getByRole('button', { name: 'Select Lab' }))

  const emptyCell = screen.getByRole('button', {
    name: 'Alice, 8:00 AM: empty',
  })
  await user.click(emptyCell)

  const paintedCell = screen.getByRole('button', {
    name: 'Alice, 8:00 AM: Lab',
  })
  assert.equal(paintedCell.getAttribute('aria-label'), 'Alice, 8:00 AM: Lab')
})

test('dragging across schedule cells paints the selected assignment', async () => {
  const user = userEvent.setup()

  render(createElement(SchedulePage, {
    staff: [{ id: 'alice-id', name: 'Alice' }, ]
  }))

  await user.click(screen.getByRole('button', { name: 'Select Lunch' }))

  const firstCell = screen.getByRole('button', {
    name: 'Alice, 8:00 AM: empty',
  })

  const secondCell = screen.getByRole('button', {
    name: 'Alice, 5:00 PM: empty',
  })

  await user.pointer([
    { keys: '[MouseLeft>]', target: firstCell },
    { target: secondCell },
    { keys: '[/MouseLeft]' },
  ])

  const middleCell = screen.getByRole('button', {
    name: 'Alice, 12:00 PM: Lunch',
  })
  assert.equal(middleCell.getAttribute('aria-label'), 'Alice, 12:00 PM: Lunch')
})

test('diagonal dragging paints the cells along its path', async () => {
  const user = userEvent.setup()

  render(createElement(SchedulePage, {
    staff: [
      { id: 'alice-id', name: 'Alice' },
      { id: 'bea-id', name: 'Bea' },
      { id: 'cara-id', name: 'Cara' },
    ],
  }))

  await user.click(screen.getByRole('button', { name: 'Select Lunch' }))

  const firstCell = screen.getByRole('button', {
    name: 'Alice, 8:00 AM: empty',
  })
  const lastCell = screen.getByRole('button', {
    name: 'Cara, 9:00 AM: empty',
  })

  await user.pointer([
    { keys: '[MouseLeft>]', target: firstCell },
    { target: lastCell },
    { keys: '[/MouseLeft]' },
  ])

  assert.ok(screen.getByRole('button', { name: 'Alice, 8:00 AM: Lunch' }))
  assert.ok(screen.getByRole('button', { name: 'Bea, 8:30 AM: Lunch' }))
  assert.ok(screen.getByRole('button', { name: 'Cara, 9:00 AM: Lunch' }))
})

test('double-clicking a painted cell clears it', async () => {
  const user = userEvent.setup()

  render(createElement(SchedulePage, {
    staff: [{ id: 'alice-id', name: 'Alice' }],
  }))

  await user.click(screen.getByRole('button', { name: 'Select Lab' }))
  await user.click(screen.getByRole('button', {
    name: 'Alice, 8:00 AM: empty',
  }))

  // Keep the painting click outside the grid's 500 ms repeat-click window.
  await new Promise(resolve => setTimeout(resolve, 501))

  await user.dblClick(screen.getByRole('button', {
    name: 'Alice, 8:00 AM: Lab',
  }))

  assert.ok(screen.getByRole('button', { name: 'Alice, 8:00 AM: empty' }))
})
