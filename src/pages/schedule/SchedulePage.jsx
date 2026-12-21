import { Clock3, Users } from 'lucide-react'
import { staff, timeSlots } from './gridData.js'
import ScheduleGrid from './ScheduleGrid.jsx'

export default function SchedulePage() {
  return (
    <>
      <div className="mb-3 flex items-center gap-4 text-sm font-medium text-slate-600">
        <span className="flex items-center gap-2">
          <Users size={16} aria-hidden="true" /> {staff.length} staff
        </span>
        <span className="flex items-center gap-2 border-l border-slate-300 pl-4">
          <Clock3 size={16} aria-hidden="true" /> 30 min slots
        </span>
      </div>
      <ScheduleGrid staff={staff} timeSlots={timeSlots} />
    </>
  )
}
