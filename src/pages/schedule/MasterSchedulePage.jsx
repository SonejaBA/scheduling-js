import { useEffect, useState } from 'react'
import AssignmentPalette from './AssignmentPalette.jsx'
import ScheduleGrid from './ScheduleGrid.jsx'
import ScheduleGridSkeleton from './ScheduleGridSkeleton.jsx'
import { timeSlots } from './gridData.js'
import { getMasterSchedule, saveMasterSchedule } from './masterScheduleRepository.js'
import { schedulesAreEqual } from './scheduleComparison.js'

const weekdays = [
  { name: 'Monday', number: 1 },
  { name: 'Tuesday', number: 2 },
  { name: 'Wednesday', number: 3 },
  { name: 'Thursday', number: 4 },
  { name: 'Friday', number: 5 },
]

export default function MasterSchedulePage({
  staff,
  getMasterScheduleForWeekday = getMasterSchedule,
  saveMasterScheduleForWeekday = saveMasterSchedule,
}) {
  const [selectedWeekday, setSelectedWeekday] = useState(weekdays[0])
  const [selectedAssignment, setSelectedAssignment] = useState(null)
  const [isClearing, setIsClearing] = useState(false)
  const [schedulesByWeekday, setSchedulesByWeekday] = useState({})
  const [savedSchedulesByWeekday, setSavedSchedulesByWeekday] = useState({})
  const [loadedWeekday, setLoadedWeekday] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  const weekdayNumber = selectedWeekday.number
  const schedule = schedulesByWeekday[weekdayNumber] ?? {}
  const savedSchedule = savedSchedulesByWeekday[weekdayNumber] ?? {}
  const isDirty = !schedulesAreEqual(schedule, savedSchedule)

  useEffect(() => {
    let isCurrentWeekday = true
    setSaveError('')

    if (Object.hasOwn(schedulesByWeekday, weekdayNumber)) {
      setLoadedWeekday(weekdayNumber)
      setIsLoading(false)
      return () => {
        isCurrentWeekday = false
      }
    }

    setIsLoading(true)
    setLoadedWeekday(null)
    getMasterScheduleForWeekday(weekdayNumber)
      .then(loadedSchedule => {
        if (!isCurrentWeekday) return

        setSchedulesByWeekday(currentSchedules => ({
          ...currentSchedules,
          [weekdayNumber]: loadedSchedule,
        }))
        setSavedSchedulesByWeekday(currentSchedules => ({
          ...currentSchedules,
          [weekdayNumber]: loadedSchedule,
        }))
        setLoadedWeekday(weekdayNumber)
      })
      .catch(error => {
        if (!isCurrentWeekday) return
        setSaveError(`Could not load this template: ${error.message}`)
      })
      .finally(() => {
        if (isCurrentWeekday) setIsLoading(false)
      })

    return () => {
      isCurrentWeekday = false
    }
  }, [weekdayNumber, schedulesByWeekday, getMasterScheduleForWeekday])

  function handleAssignmentSelect(assignmentKey) {
    setSelectedAssignment(assignmentKey)
    setIsClearing(false)
  }

  function handleCellPaint(staffId, time) {
    if (!selectedAssignment) return

    setSaveError('')
    setSchedulesByWeekday(currentSchedules => ({
      ...currentSchedules,
      [weekdayNumber]: {
        ...currentSchedules[weekdayNumber],
        [staffId]: {
          ...currentSchedules[weekdayNumber]?.[staffId],
          [time]: selectedAssignment,
        },
      },
    }))
  }

  function handleCellClear(staffId, time) {
    if (!schedule[staffId]?.[time]) return

    setSaveError('')
    setSchedulesByWeekday(currentSchedules => {
      const currentSchedule = currentSchedules[weekdayNumber] ?? {}
      const updatedStaffSchedule = { ...currentSchedule[staffId] }
      delete updatedStaffSchedule[time]

      const updatedSchedule = { ...currentSchedule }
      if (Object.keys(updatedStaffSchedule).length === 0) delete updatedSchedule[staffId]
      else updatedSchedule[staffId] = updatedStaffSchedule

      return {
        ...currentSchedules,
        [weekdayNumber]: updatedSchedule,
      }
    })
  }

  async function handleSaveChanges() {
    if (!isDirty || isSaving) return

    const weekdayBeingSaved = weekdayNumber
    const scheduleBeingSaved = schedulesByWeekday[weekdayBeingSaved] ?? {}
    setIsSaving(true)
    setSaveError('')

    try {
      await saveMasterScheduleForWeekday(weekdayBeingSaved, scheduleBeingSaved)
      setSavedSchedulesByWeekday(currentSchedules => ({
        ...currentSchedules,
        [weekdayBeingSaved]: scheduleBeingSaved,
      }))
    } catch (error) {
      setSaveError(`Could not save this template: ${error.message}`)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section aria-labelledby="master-schedule-title" className="mx-auto max-w-5xl">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div aria-label="Template weekday" className="glass-surface flex flex-wrap gap-1 rounded-xl p-1" role="group">
          {weekdays.map(weekday => (
            <button
              key={weekday.number}
              type="button"
              aria-pressed={selectedWeekday.number === weekday.number}
              onClick={() => setSelectedWeekday(weekday)}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${selectedWeekday.number === weekday.number ? 'bg-teal-700 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              {weekday.name}
            </button>
          ))}
        </div>

        <AssignmentPalette
          selectedKey={isClearing ? null : selectedAssignment}
          onSelect={handleAssignmentSelect}
        />
      </div>

      {saveError && (
        <p className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {saveError}
        </p>
      )}

      {isLoading ? (
        <ScheduleGridSkeleton staff={staff} timeSlots={timeSlots} />
      ) : loadedWeekday !== weekdayNumber ? (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600" role="status">
          Template unavailable until it can be loaded.
        </p>
      ) : staff.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
          Add staff in <strong>Manage staff</strong> to see the template grid.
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
            onClearStrokeStart={() => setIsClearing(true)}
            onClearStrokeEnd={() => setIsClearing(false)}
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
            disabled={!isDirty || isSaving || isLoading || loadedWeekday !== weekdayNumber}
            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isSaving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </section>
  )
}
