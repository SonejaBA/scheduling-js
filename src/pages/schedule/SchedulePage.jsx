import { useEffect, useState } from 'react'
import AssignmentPalette from './AssignmentPalette.jsx'
import ScheduleDatePicker from './ScheduleDatePicker.jsx'
import ScheduleGridSkeleton from './ScheduleGridSkeleton.jsx'
import { addDays, getLocalDateString, getWeekdayName } from './dateUtils.js'
import { timeSlots } from './gridData.js'
import ScheduleGrid from './ScheduleGrid.jsx'
import { getSchedule, saveSchedule } from './scheduleRepository.js'
import { schedulesAreEqual } from './scheduleComparison.js'

export default function SchedulePage({
  staff,
  getScheduleForDate = getSchedule,
  saveScheduleForDate = saveSchedule,
}) {
  const [selectedDate, setSelectedDate] = useState(getLocalDateString)
  const [selectedAssignment, setSelectedAssignment] = useState(null)
  const [isClearing, setIsClearing] = useState(false)
  const [schedulesByDate, setSchedulesByDate] = useState({})
  const [loadedDate, setLoadedDate] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [savedSchedulesByDate, setSavedSchedulesByDate] = useState({})
  const [saveError, setSaveError] = useState('')
  const schedule = schedulesByDate[selectedDate] ?? {}
  const savedSchedule = savedSchedulesByDate[selectedDate] ?? {}
  const isDirty = !schedulesAreEqual(schedule, savedSchedule)
  const weekday = getWeekdayName(selectedDate)

  useEffect(() => {
    let isCurrentDate = true
    setSaveError('')

    if (Object.hasOwn(schedulesByDate, selectedDate)) {
      setLoadedDate(selectedDate)
      setIsLoading(false)
      return () => {
        isCurrentDate = false
      }
    }

    setIsLoading(true)
    setLoadedDate(null)
    getScheduleForDate(selectedDate)
      .then(savedSchedule => {
        if (!isCurrentDate) return

        setSchedulesByDate(currentSchedules => ({
          ...currentSchedules,
          [selectedDate]: savedSchedule,
        }))
        setSavedSchedulesByDate(currentSchedules => ({
          ...currentSchedules,
          [selectedDate]: savedSchedule,
        }))
        setLoadedDate(selectedDate)
      })
      .catch(error => {
        if (!isCurrentDate) return
        setSaveError(`Could not load this schedule: ${error.message}`)
      })
      .finally(() => {
        if (isCurrentDate) setIsLoading(false)
      })

    return () => {
      isCurrentDate = false
    }
  }, [selectedDate, schedulesByDate, getScheduleForDate])

  function handleAssignmentSelect(assignmentKey) {
    setSelectedAssignment(assignmentKey)
    setIsClearing(false)
  }

  function handleMoveDate(numberOfDays) {
    setSelectedDate(currentDate => addDays(currentDate, numberOfDays))
  }

  function handleCellPaint(staffId, time) {
    if (!selectedAssignment) return

    setSaveError('')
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
    if (!schedule[staffId]?.[time]) return

    setSaveError('')
    setSchedulesByDate(currentSchedules => {
      const currentSchedule = currentSchedules[selectedDate] ?? {}
      const updatedStaffSchedule = { ...currentSchedule[staffId] }
      delete updatedStaffSchedule[time]

      const updatedSchedule = { ...currentSchedule }
      if (Object.keys(updatedStaffSchedule).length === 0) delete updatedSchedule[staffId]
      else updatedSchedule[staffId] = updatedStaffSchedule

      return {
        ...currentSchedules,
        [selectedDate]: updatedSchedule,
      }
    })
  }

  function handleClearStrokeEnd() {
    setIsClearing(false)
  }

  function handleClearStrokeStart() {
    setIsClearing(true)
  }

  async function handleSaveChanges() {
    if (!isDirty || isSaving) return

    const dateBeingSaved = selectedDate
    const scheduleBeingSaved = schedulesByDate[dateBeingSaved] ?? {}
    setIsSaving(true)
    setSaveError('')

    try {
      await saveScheduleForDate(dateBeingSaved, scheduleBeingSaved)
      setSavedSchedulesByDate(currentSchedules => ({
        ...currentSchedules,
        [dateBeingSaved]: scheduleBeingSaved,
      }))
    } catch (error) {
      setSaveError(`Could not save this schedule: ${error.message}`)
    } finally {
      setIsSaving(false)
    }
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
          onSelect={handleAssignmentSelect}
        />
      </div>

      {saveError && (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {saveError}
        </p>
      )}

      {isLoading ? (
        <ScheduleGridSkeleton staff={staff} timeSlots={timeSlots} />
      ) : loadedDate !== selectedDate ? (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600" role="status">
          Schedule unavailable until it can be loaded.
        </p>
      ) : staff.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
          Add staff in <strong>Manage staff</strong> to see the schedule grid.
        </p>
      ) : (
        <div aria-busy={isSaving} className={isSaving ? 'pointer-events-none opacity-70' : ''}>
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
        </div>
      )}

      <div className="mt-4 flex justify-end">
        <div className="glass-surface flex items-center gap-3 rounded-xl p-1">
          {isDirty && !isSaving && !saveError && (
            <span className="px-1 text-xs text-slate-600">Unsaved changes</span>
          )}
          <button
            type="button"
            onClick={handleSaveChanges}
            disabled={!isDirty || isSaving || isLoading || loadedDate !== selectedDate}
            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isSaving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </>
  )
}
