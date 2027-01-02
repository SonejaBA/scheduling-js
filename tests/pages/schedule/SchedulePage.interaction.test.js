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

const { render, screen, cleanup, fireEvent } = await import('@testing-library/react')
const userEvent = (await import('@testing-library/user-event')).default
const { getLocalDateString, addDays } = await import('../../../src/pages/schedule/dateUtils.js')

const loadEmptySchedule = async () => ({})
const saveScheduleWithoutNetwork = async () => {}

// Use Vite to load the React component without starting the development server.
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const { default: SchedulePage } = await vite.ssrLoadModule('/src/pages/schedule/SchedulePage.jsx')
const { default: MasterSchedulePage } = await vite.ssrLoadModule('/src/pages/schedule/MasterSchedulePage.jsx')

async function renderSchedulePage(staff, options = {}) {
  render(createElement(SchedulePage, {
    staff,
    getScheduleForDate: loadEmptySchedule,
    saveScheduleForDate: saveScheduleWithoutNetwork,
    ...options,
  }))

  await screen.findByRole('table', { name: 'Staff schedule' })
}

async function renderMasterSchedulePage(staff, options = {}) {
  render(createElement(MasterSchedulePage, {
    staff,
    getMasterScheduleForWeekday: async () => ({}),
    saveMasterScheduleForWeekday: async () => {},
    ...options,
  }))

  await screen.findByRole('table', { name: 'Staff schedule' })
}

afterEach(() => {
  cleanup()
})

after(async () => {
  cleanup()
  await vite.close()
  dom.window.close()

  // Vite and JSDOM are closed, but the test runtime leaves a referenced MessagePort behind.
  for (const handle of process._getActiveHandles()) {
    if (handle.constructor.name === 'MessagePort') handle.close()
  }
})

test('clicking a schedule cell paints the selected assignment', async () => {
  const user = userEvent.setup()

  await renderSchedulePage([{ id: 'alice-id', name: 'Alice' }])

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

  await renderSchedulePage([{ id: 'alice-id', name: 'Alice' }])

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

  await renderSchedulePage([
    { id: 'alice-id', name: 'Alice' },
    { id: 'bea-id', name: 'Bea' },
    { id: 'cara-id', name: 'Cara' },
  ])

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

  await renderSchedulePage([{ id: 'alice-id', name: 'Alice' }])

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

test('save changes becomes disabled after edits return to the saved schedule', async () => {
  const user = userEvent.setup()

  await renderSchedulePage([{ id: 'alice-id', name: 'Alice' }])
  const saveButton = screen.getByRole('button', { name: 'Save changes' })
  assert.equal(saveButton.disabled, true)

  await user.click(screen.getByRole('button', { name: 'Select Lab' }))
  await user.click(screen.getByRole('button', { name: 'Alice, 8:00 AM: empty' }))
  assert.equal(saveButton.disabled, false)

  await new Promise(resolve => setTimeout(resolve, 501))
  await user.dblClick(screen.getByRole('button', { name: 'Alice, 8:00 AM: Lab' }))

  assert.ok(screen.getByRole('button', { name: 'Alice, 8:00 AM: empty' }))
  assert.equal(saveButton.disabled, true)
})

test('date arrows move one day and the date picker accepts a selected date', async () => {
  const user = userEvent.setup()

  await renderSchedulePage([{ id: 'alice-id', name: 'Alice' }])

  const datePicker = screen.getByLabelText('Schedule date')
  const today = getLocalDateString()
  assert.equal(datePicker.value, today)

  await user.click(screen.getByRole('button', { name: 'Next day' }))
  assert.equal(datePicker.value, addDays(today, 1))
  await screen.findByRole('table', { name: 'Staff schedule' })

  await user.click(screen.getByRole('button', { name: 'Previous day' }))
  assert.equal(datePicker.value, today)
  await screen.findByRole('table', { name: 'Staff schedule' })

  fireEvent.change(datePicker, { target: { value: '2026-05-04' } })
  assert.equal(datePicker.value, '2026-05-04')
  assert.ok(screen.getByText('Monday'))
  await screen.findByRole('table', { name: 'Staff schedule' })

  fireEvent.change(datePicker, { target: { value: '2026-05-09' } })
  assert.ok(screen.getByText('Saturday'))
  await screen.findByRole('table', { name: 'Staff schedule' })
})

test('assignments stay separate when switching between dates', async () => {
  const user = userEvent.setup()

  await renderSchedulePage([{ id: 'alice-id', name: 'Alice' }])

  const datePicker = screen.getByLabelText('Schedule date')
  fireEvent.change(datePicker, { target: { value: '2026-05-04' } })
  await screen.findByRole('table', { name: 'Staff schedule' })

  await user.click(screen.getByRole('button', { name: 'Select Lab' }))
  await user.click(screen.getByRole('button', {
    name: 'Alice, 8:00 AM: empty',
  }))

  fireEvent.change(datePicker, { target: { value: '2026-05-05' } })
  await screen.findByRole('table', { name: 'Staff schedule' })
  assert.ok(screen.getByRole('button', { name: 'Alice, 8:00 AM: empty' }))

  fireEvent.change(datePicker, { target: { value: '2026-05-04' } })
  await screen.findByRole('button', { name: 'Alice, 8:00 AM: Lab' })
  assert.ok(screen.getByRole('button', { name: 'Alice, 8:00 AM: Lab' }))
})

test('summoning copies the selected date weekday template into unsaved daily changes', async () => {
  const user = userEvent.setup()
  const requestedWeekdays = []
  const savedSchedules = []

  await renderSchedulePage([{ id: 'alice-id', name: 'Alice' }], {
    getMasterScheduleForWeekday: async weekday => {
      requestedWeekdays.push(weekday)
      return { 'alice-id': { '8:00 AM': 'lab' } }
    },
    saveScheduleForDate: async (date, schedule) => {
      savedSchedules.push({ date, schedule })
    },
    confirmScheduleReplacement: () => true,
  })

  const datePicker = screen.getByLabelText('Schedule date')
  fireEvent.change(datePicker, { target: { value: '2026-05-06' } })
  await screen.findByRole('table', { name: 'Staff schedule' })

  const summonButton = screen.getByRole('button', { name: 'Summon master' })
  assert.equal(summonButton.disabled, true)
  await user.click(screen.getByRole('button', { name: 'Unlock master summon' }))
  assert.equal(summonButton.disabled, false)

  await user.click(screen.getByRole('button', { name: 'Summon master' }))
  await screen.findByRole('button', { name: 'Alice, 8:00 AM: Lab' })

  assert.deepEqual(requestedWeekdays, [3])
  assert.equal(summonButton.disabled, true)
  assert.equal(savedSchedules.length, 0)
  assert.equal(screen.getByRole('button', { name: 'Save changes' }).disabled, false)

  await user.click(screen.getByRole('button', { name: 'Save changes' }))
  assert.deepEqual(savedSchedules, [{
    date: '2026-05-06',
    schedule: { 'alice-id': { '8:00 AM': 'lab' } },
  }])
})

test('summoning over a populated day asks before replacing it', async () => {
  const user = userEvent.setup()
  let replacementPromptCount = 0
  let masterScheduleLoadCount = 0

  await renderSchedulePage([{ id: 'alice-id', name: 'Alice' }], {
    getScheduleForDate: async () => ({ 'alice-id': { '8:00 AM': 'lobby' } }),
    getMasterScheduleForWeekday: async () => {
      masterScheduleLoadCount += 1
      return { 'alice-id': { '8:00 AM': 'lab' } }
    },
    confirmScheduleReplacement: () => {
      replacementPromptCount += 1
      return false
    },
  })

  await user.click(screen.getByRole('button', { name: 'Unlock master summon' }))
  await user.click(screen.getByRole('button', { name: 'Summon master' }))

  assert.equal(replacementPromptCount, 1)
  assert.equal(masterScheduleLoadCount, 0)
  assert.ok(screen.getByRole('button', { name: 'Alice, 8:00 AM: Lobby' }))
  assert.ok(screen.getByRole('button', { name: 'Unlock master summon' }))
})

test('confirming replacement summons over the populated day', async () => {
  const user = userEvent.setup()
  let replacementPromptCount = 0

  await renderSchedulePage([{ id: 'alice-id', name: 'Alice' }], {
    getScheduleForDate: async () => ({ 'alice-id': { '8:00 AM': 'lobby' } }),
    getMasterScheduleForWeekday: async () => ({
      'alice-id': { '8:00 AM': 'lab' },
    }),
    confirmScheduleReplacement: () => {
      replacementPromptCount += 1
      return true
    },
  })

  await user.click(screen.getByRole('button', { name: 'Unlock master summon' }))
  await user.click(screen.getByRole('button', { name: 'Summon master' }))

  assert.equal(replacementPromptCount, 1)
  await screen.findByRole('button', { name: 'Alice, 8:00 AM: Lab' })
  assert.equal(screen.getByRole('button', { name: 'Save changes' }).disabled, false)
})

test('summon errors are shown without changing the current schedule', async () => {
  const user = userEvent.setup()

  await renderSchedulePage([{ id: 'alice-id', name: 'Alice' }], {
    getMasterScheduleForWeekday: async () => {
      throw new Error('Request denied')
    },
  })

  await user.click(screen.getByRole('button', { name: 'Unlock master summon' }))
  await user.click(screen.getByRole('button', { name: 'Summon master' }))

  assert.match((await screen.findByRole('alert')).textContent, /Request denied/)
  assert.ok(screen.getByRole('button', { name: 'Alice, 8:00 AM: empty' }))
  assert.equal(screen.getByRole('button', { name: 'Save changes' }).disabled, true)
})

test('master schedule loads each weekday from its own saved template', async () => {
  const weekdayLoads = []

  await renderMasterSchedulePage([{ id: 'alice-id', name: 'Alice' }], {
    getMasterScheduleForWeekday: async weekday => {
      weekdayLoads.push(weekday)
      return weekday === 1 ? { 'alice-id': { '8:00 AM': 'lab' } } : {}
    },
  })

  assert.ok(screen.getByRole('button', { name: 'Alice, 8:00 AM: Lab' }))
  assert.equal(screen.getByRole('button', { name: 'Save changes' }).disabled, true)

  await userEvent.setup().click(screen.getByRole('button', { name: 'Tuesday' }))
  await screen.findByRole('button', { name: 'Alice, 8:00 AM: empty' })
  assert.deepEqual(weekdayLoads, [1, 2])
})

test('master schedule saves changed templates and disables save after reverting edits', async () => {
  const user = userEvent.setup()
  const savedTemplates = []

  await renderMasterSchedulePage([{ id: 'alice-id', name: 'Alice' }], {
    saveMasterScheduleForWeekday: async (weekday, schedule) => {
      savedTemplates.push({ weekday, schedule })
    },
  })

  const saveButton = screen.getByRole('button', { name: 'Save changes' })
  assert.equal(saveButton.disabled, true)

  await user.click(screen.getByRole('button', { name: 'Select Lab' }))
  await user.click(screen.getByRole('button', { name: 'Alice, 8:00 AM: empty' }))
  assert.equal(saveButton.disabled, false)

  await new Promise(resolve => setTimeout(resolve, 501))
  await user.dblClick(screen.getByRole('button', { name: 'Alice, 8:00 AM: Lab' }))
  assert.ok(screen.getByRole('button', { name: 'Alice, 8:00 AM: empty' }))
  assert.equal(saveButton.disabled, true)

  await user.click(screen.getByRole('button', { name: 'Alice, 8:00 AM: empty' }))
  assert.equal(saveButton.disabled, false)
  await user.click(saveButton)
  await screen.findByRole('button', { name: 'Save changes' })
  assert.deepEqual(savedTemplates, [{
    weekday: 1,
    schedule: { 'alice-id': { '8:00 AM': 'lab' } },
  }])
  assert.equal(saveButton.disabled, true)
})
