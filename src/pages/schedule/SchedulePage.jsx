import { useState } from 'react'
import AssignmentPalette from './AssignmentPalette.jsx'
import { timeSlots } from './gridData.js'
import ScheduleGrid from './ScheduleGrid.jsx'

export default function SchedulePage({ staff }) {
  const [selectedAssignment, setSelectedAssignment] = useState(null)
  const [schedule, setSchedule] = useState({})

  function handleCellPaint(staffId, time) {
    if (!selectedAssignment) return

    setSchedule(currentSchedule => ({
      ...currentSchedule,
      [staffId]: {
        ...currentSchedule[staffId],
        [time]: selectedAssignment,
      },
    }))
  }

  return (
    <>
      <AssignmentPalette
        selectedKey={selectedAssignment}
        onSelect={setSelectedAssignment}
      />

      {staff.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
          Add staff in <strong>Manage staff</strong> to see the schedule grid.
        </p>
      ) : (
        <ScheduleGrid
          staff={staff}
          timeSlots={timeSlots}
          schedule={schedule}
          selectedAssignment={selectedAssignment}
          onCellPaint={handleCellPaint}
        />
      )}
    </>
  )
}
