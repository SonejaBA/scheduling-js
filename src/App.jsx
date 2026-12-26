import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import SchedulePage from './pages/schedule/SchedulePage.jsx'
import StaffPage from './pages/staff/StaffPage.jsx'

const STAFF_STORAGE_KEY = 'scheduling-js.staff-manager.v1'

function loadStaff() {
  try {
    const savedStaff = localStorage.getItem(STAFF_STORAGE_KEY)
    return savedStaff ? JSON.parse(savedStaff) : []
  } catch {
    return []
  }
}

export default function App() {
  const [activePage, setActivePage] = useState('schedule')
  const [staff, setStaff] = useState(loadStaff)

  function handleStaffChange(updatedStaff) {
    setStaff(updatedStaff)
    localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(updatedStaff))
  }

  return (
    <main className="min-h-dvh bg-slate-50 px-4 py-6 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-screen-2xl">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-3 text-2xl font-semibold tracking-tight">
            <span className="rounded-xl bg-teal-700 p-2.5 text-white">
              <CalendarDays size={22} aria-hidden="true" />
            </span>
            Staff schedule
          </h1>

          <nav aria-label="Main pages" className="flex items-center gap-2">
            <button
              type="button"
              aria-current={activePage === 'schedule' ? 'page' : undefined}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${activePage === 'schedule' ? 'bg-teal-700 text-white' : 'text-slate-600 hover:bg-slate-200'}`}
              onClick={() => setActivePage('schedule')}
            >
              Schedule
            </button>
            <button
              type="button"
              aria-current={activePage === 'staff' ? 'page' : undefined}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${activePage === 'staff' ? 'bg-teal-700 text-white' : 'text-slate-600 hover:bg-slate-200'}`}
              onClick={() => setActivePage('staff')}
            >
              Manage staff
            </button>
          </nav>
        </header>

        {activePage === 'schedule' ? (
          <SchedulePage staff={staff} />
        ) : (
          <StaffPage staff={staff} onStaffChange={handleStaffChange} />
        )}
      </div>
    </main>
  )
}
