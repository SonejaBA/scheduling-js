import { useState } from 'react'
import AssignmentPalette from './AssignmentPalette.jsx'
import { timeSlots } from './gridData.js'
import ScheduleGrid from './ScheduleGrid.jsx'

export default function SchedulePage({ staff }) {
  const [selectedAssignment, setSelectedAssignment] = useState(null)
  const [isClearing, setIsClearing] = useState(false)
  const [schedule, setSchedule] = useState({})

  function handleAssignmentSelect(assignmentKey) {
    setSelectedAssignment(assignmentKey)
    setIsClearing(false)
  }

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

  function handleCellClear(staffId, time) {
    setSchedule(currentSchedule => {
      if (!currentSchedule[staffId]?.[time]) return currentSchedule

      const updatedStaffSchedule = { ...currentSchedule[staffId] }
      delete updatedStaffSchedule[time]

      return {
        ...currentSchedule,
        [staffId]: updatedStaffSchedule,
      }
    })
  }

  function handleClearStrokeEnd() {
    setIsClearing(false)
  }

  function handleClearStrokeStart() {
    setIsClearing(true)
  }

  return (
    <>
      <AssignmentPalette
        selectedKey={isClearing ? null : selectedAssignment}
        isClearing={isClearing}
        onSelect={handleAssignmentSelect}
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
          isClearing={isClearing}
          onCellPaint={handleCellPaint}
          onCellClear={handleCellClear}
          onClearStrokeStart={handleClearStrokeStart}
          onClearStrokeEnd={handleClearStrokeEnd}
        />
      )}
    </>
  )
}
