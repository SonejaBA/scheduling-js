import { useState } from 'react'
import { Clock3, Users } from 'lucide-react'
import AssignmentPalette from './AssignmentPalette.jsx'
import { timeSlots } from './gridData.js'
import ScheduleGrid from './ScheduleGrid.jsx'

export default function SchedulePage({ staff }) {
  const [selectedAssignment, setSelectedAssignment] = useState(null)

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

      <AssignmentPalette
        selectedKey={selectedAssignment}
        onSelect={setSelectedAssignment}
      />

      {staff.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
          Add staff in <strong>Manage staff</strong> to see the schedule grid.
        </p>
      ) : (
        <ScheduleGrid staff={staff} timeSlots={timeSlots} />
      )}
    </>
  )
}
