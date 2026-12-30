import { useState } from 'react'
import AssignmentPalette from './AssignmentPalette.jsx'
import ScheduleDatePicker from './ScheduleDatePicker.jsx'
import { addDays, getLocalDateString, getWeekdayName } from './dateUtils.js'
import { timeSlots } from './gridData.js'
import ScheduleGrid from './ScheduleGrid.jsx'

export default function SchedulePage({ staff }) {
  const [selectedDate, setSelectedDate] = useState(getLocalDateString)
  const [selectedAssignment, setSelectedAssignment] = useState(null)
  const [isClearing, setIsClearing] = useState(false)
  const [schedulesByDate, setSchedulesByDate] = useState({})
  const schedule = schedulesByDate[selectedDate] ?? {}
  const weekday = getWeekdayName(selectedDate)

  function handleAssignmentSelect(assignmentKey) {
    setSelectedAssignment(assignmentKey)
    setIsClearing(false)
  }

  function handleMoveDate(numberOfDays) {
    setSelectedDate(currentDate => addDays(currentDate, numberOfDays))
  }

  function handleCellPaint(staffId, time) {
    if (!selectedAssignment) return

    setSchedulesByDate(currentSchedules => ({
      ...currentSchedules,
      [selectedDate]: {
        ...currentSchedules[selectedDate],
        [staffId]: {
          ...currentSchedules[selectedDate]?.[staffId],
          [time]: selectedAssignment,
        },
      },
    }))
  }

  function handleCellClear(staffId, time) {
    setSchedulesByDate(currentSchedules => {
      const currentSchedule = currentSchedules[selectedDate] ?? {}
      if (!currentSchedule[staffId]?.[time]) return currentSchedules

      const updatedStaffSchedule = { ...currentSchedule[staffId] }
      delete updatedStaffSchedule[time]

      return {
        ...currentSchedules,
        [selectedDate]: {
          ...currentSchedule,
          [staffId]: updatedStaffSchedule,
        },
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
      <div className="mb-2 flex flex-wrap items-start justify-between gap-1">
        <ScheduleDatePicker
          date={selectedDate}
          weekday={weekday}
          onDateChange={setSelectedDate}
          onMoveDate={handleMoveDate}
        />

        <AssignmentPalette
          selectedKey={isClearing ? null : selectedAssignment}
          isClearing={isClearing}
          onSelect={handleAssignmentSelect}
        />
      </div>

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
