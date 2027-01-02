import { useEffect, useState } from 'react'
import { Lock, LockOpen } from 'lucide-react'
import AssignmentPalette from './AssignmentPalette.jsx'
import ScheduleDatePicker from './ScheduleDatePicker.jsx'
import ScheduleGridSkeleton from './ScheduleGridSkeleton.jsx'
import { addDays, getIsoWeekday, getLocalDateString, getWeekdayName } from './dateUtils.js'
import { timeSlots } from './gridData.js'
import ScheduleGrid from './ScheduleGrid.jsx'
import { getMasterSchedule } from './masterScheduleRepository.js'
import { getSchedule, saveSchedule } from './scheduleRepository.js'
import { schedulesAreEqual } from './scheduleComparison.js'

export default function SchedulePage({
  staff,
  getScheduleForDate = getSchedule,
  saveScheduleForDate = saveSchedule,
  getMasterScheduleForWeekday = getMasterSchedule,
  confirmScheduleReplacement = message => window.confirm(message),
}) {
  const [selectedDate, setSelectedDate] = useState(getLocalDateString)
  const [selectedAssignment, setSelectedAssignment] = useState(null)
  const [isClearing, setIsClearing] = useState(false)
  const [schedulesByDate, setSchedulesByDate] = useState({})
  const [loadedDate, setLoadedDate] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isSummoning, setIsSummoning] = useState(false)
  const [isSummonUnlocked, setIsSummonUnlocked] = useState(false)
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
    setIsSummonUnlocked(false)
  }

  function handleDateSelect(date) {
    setSelectedDate(date)
    setIsSummonUnlocked(false)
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

  async function handleSummonMaster() {
    if (!isSummonUnlocked || isLoading || isSaving || isSummoning || loadedDate !== selectedDate) return

    const scheduleHasAssignments = !schedulesAreEqual(schedule, {})
    if (scheduleHasAssignments || isDirty) {
      const shouldReplace = confirmScheduleReplacement(
        'Summoning the master schedule will replace this day and its unsaved edits. Continue?',
      )
      if (!shouldReplace) {
        setIsSummonUnlocked(false)
        return
      }
    }

    const dateBeingSummoned = selectedDate
    const weekdayNumber = getIsoWeekday(dateBeingSummoned)
    setIsSummoning(true)
    setSaveError('')

    try {
      const masterSchedule = await getMasterScheduleForWeekday(weekdayNumber)
      setSchedulesByDate(currentSchedules => ({
        ...currentSchedules,
        [dateBeingSummoned]: masterSchedule,
      }))
      setIsSummonUnlocked(false)
    } catch (error) {
      setSaveError(`Could not summon this master schedule: ${error.message}`)
    } finally {
      setIsSummoning(false)
    }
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
          onDateChange={handleDateSelect}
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
        <div aria-busy={isSaving || isSummoning} className={isSaving || isSummoning ? 'pointer-events-none opacity-70' : ''}>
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

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="glass-surface flex rounded-xl p-1">
          <div className="flex overflow-hidden rounded-lg">
            <button
              type="button"
              onClick={handleSummonMaster}
              disabled={!isSummonUnlocked || isLoading || isSaving || isSummoning || loadedDate !== selectedDate}
              className="bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isSummoning ? 'Summoning…' : 'Summon master'}
            </button>

            <button
              type="button"
              aria-label={isSummonUnlocked ? 'Lock master summon' : 'Unlock master summon'}
              aria-pressed={isSummonUnlocked}
              title={isSummonUnlocked ? 'Lock master summon' : 'Unlock master summon'}
              onClick={() => setIsSummonUnlocked(currentlyUnlocked => !currentlyUnlocked)}
              disabled={isLoading || isSaving || isSummoning || loadedDate !== selectedDate}
              className="inline-flex min-w-10 items-center justify-center border-l border-white/30 bg-teal-700 px-2 text-white transition hover:bg-teal-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSummonUnlocked
                ? <LockOpen size={16} aria-hidden="true" />
                : <Lock size={16} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div className="glass-surface flex items-center gap-3 rounded-xl p-1">
          {isDirty && !isSaving && !saveError && (
            <span className="px-1 text-xs text-slate-600">Unsaved changes</span>
          )}
          <button
            type="button"
            onClick={handleSaveChanges}
            disabled={!isDirty || isSaving || isSummoning || isLoading || loadedDate !== selectedDate}
            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isSaving ? 'Saving…' : isSummoning ? 'Summoning…' : 'Save changes'}
          </button>
        </div>
      </div>
    </>
  )
}
