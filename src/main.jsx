import { createRoot } from 'react-dom/client'
import { CalendarDays, Clock3, Users } from 'lucide-react'
import { staff, timeSlots } from './gridData.js'
import ScheduleGrid from './ScheduleGrid.jsx'
import './styles.css'

function App() {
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

          <div className="flex items-center gap-4 text-sm font-medium text-slate-600">
            <span className="flex items-center gap-2">
              <Users size={16} aria-hidden="true" /> {staff.length} staff
            </span>

            <span className="flex items-center gap-2 border-l border-slate-300 pl-4">
              <Clock3 size={16} aria-hidden="true" /> 30 min slots
            </span>
          </div>
        </header>

        <ScheduleGrid staff={staff} timeSlots={timeSlots} />
      </div>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
