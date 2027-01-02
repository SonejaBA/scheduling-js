import { useEffect, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import SchedulePage from './pages/schedule/SchedulePage.jsx'
import MasterSchedulePage from './pages/schedule/MasterSchedulePage.jsx'
import StaffPage from './pages/staff/StaffPage.jsx'
import {
  addStaff,
  deleteStaff,
  getStaff,
  renameStaff,
  saveStaffOrder,
} from './pages/staff/staffRepository.js'

export default function App() {
  const [activePage, setActivePage] = useState('schedule')
  const [staff, setStaff] = useState([])
  const [isLoadingStaff, setIsLoadingStaff] = useState(true)
  const [staffError, setStaffError] = useState('')

  useEffect(() => {
    let isMounted = true

    getStaff()
      .then(loadedStaff => {
        if (isMounted) setStaff(loadedStaff)
      })
      .catch(error => {
        if (isMounted) setStaffError(error.message)
      })
      .finally(() => {
        if (isMounted) setIsLoadingStaff(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  async function handleAddStaff(name) {
    try {
      const nextSortOrder = staff.length
        ? Math.max(...staff.map(person => person.sort_order)) + 1
        : 0
      const newStaffMember = await addStaff(name, nextSortOrder)
      setStaff(currentStaff => [...currentStaff, newStaffMember])
      setStaffError('')
      return true
    } catch (error) {
      setStaffError(error.message)
      return false
    }
  }

  async function handleRenameStaff(staffId, name) {
    try {
      const updatedStaffMember = await renameStaff(staffId, name)
      setStaff(currentStaff => currentStaff.map(person => (
        person.id === staffId ? updatedStaffMember : person
      )))
      setStaffError('')
      return true
    } catch (error) {
      setStaffError(error.message)
      return false
    }
  }

  async function handleDeleteStaff(staffId) {
    try {
      await deleteStaff(staffId)
      setStaff(currentStaff => currentStaff.filter(person => person.id !== staffId))
      setStaffError('')
    } catch (error) {
      setStaffError(error.message)
    }
  }

  async function handleReorderStaff(updatedStaff) {
    try {
      await saveStaffOrder(updatedStaff)
      setStaff(updatedStaff.map((person, sortOrder) => ({ ...person, sort_order: sortOrder })))
      setStaffError('')
    } catch (error) {
      setStaffError(error.message)
    }
  }

  return (
    <div className="app-background min-h-dvh text-slate-900">
      <header className="glass-surface sticky top-0 z-50">
        <div className="mx-auto flex min-h-18 flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <h1 className="flex items-center gap-3 text-2xl font-semibold tracking-tight">
            <span className="rounded-xl bg-teal-700 p-2.5 text-white">
              <CalendarDays size={22} aria-hidden="true" />
            </span>
            Staff schedule
          </h1>

          <nav aria-label="Main pages" className="glass-surface flex items-center gap-1 rounded-xl p-1">
            {[
              { id: 'schedule', label: 'Schedule' },
              { id: 'master-schedule', label: 'Master schedule' },
              { id: 'staff', label: 'Manage staff' },
            ].map(page => (
              <button
                key={page.id}
                type="button"
                aria-current={activePage === page.id ? 'page' : undefined}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${activePage === page.id ? 'bg-teal-700 text-white' : 'text-slate-600 hover:bg-slate-200'}`}
                onClick={() => setActivePage(page.id)}
              >
                {page.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto px-4 py-5 sm:px-8 sm:py-7">
        {staffError && (
          <p role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            Could not load or save staff: {staffError}
          </p>
        )}

        {isLoadingStaff ? (
          <p role="status" className="text-sm text-slate-600">Loading staff…</p>
        ) : activePage === 'schedule' ? (
          <SchedulePage staff={staff} />
        ) : activePage === 'master-schedule' ? (
          <MasterSchedulePage staff={staff} />
        ) : (
          <StaffPage
            staff={staff}
            onAddStaff={handleAddStaff}
            onDeleteStaff={handleDeleteStaff}
            onRenameStaff={handleRenameStaff}
            onReorderStaff={handleReorderStaff}
          />
        )}
      </main>
    </div>
  )
}
