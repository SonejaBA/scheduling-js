import { useEffect, useRef, useState } from 'react'
import {
  getAssignment,
  getHeadcountColors,
  getStationHeadcount,
  getTextColor,
} from './assignmentData.js'

const trackedStations = ['Lab', 'FC', 'Lobby']
const stationColumnWidth = 64
const headcountWidth = stationColumnWidth * trackedStations.length

function ScheduleFrame({ gridContainerRef, isClearing, onMouseLeave, children }) {
  return (
    <div
      ref={gridContainerRef}
      className={`relative isolate overflow-hidden rounded-xl border bg-white shadow-sm ${
        isClearing ? 'border-red-500' : 'border-slate-200'
      }`}
      onMouseLeave={onMouseLeave}
    >
      <div className="overflow-x-auto">
        {children}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 z-40 w-1.5 bg-linear-to-l from-slate-900/20 to-transparent"
        style={{ right: headcountWidth }}
      />

      {isClearing && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-50 rounded-xl shadow-[inset_0_0_24px_rgba(239,68,68,0.3),inset_0_0_8px_rgba(239,68,68,0.45)]"
        />
      )}
    </div>
  )
}

export default function ScheduleGrid({
  staff,
  timeSlots,
  schedule,
  selectedAssignment,
  isClearing,
  onCellPaint,
  onCellClear,
  onClearStrokeStart,
  onClearStrokeEnd,
}) {
  const [hoveredCell, setHoveredCell] = useState(null)
  const [gridWidth, setGridWidth] = useState(0)
  const [truncatedStaffIds, setTruncatedStaffIds] = useState(() => new Set())
  const isPaintingRef = useRef(false)
  const paintModeRef = useRef('paint')
  const lastPaintCellRef = useRef(null)
  const lastMouseDownCellRef = useRef(null)
  const gridContainerRef = useRef(null)
  const timeColumnWidth = 72
  const tableWidth = Math.max(
    gridWidth,
    672,
    timeColumnWidth + headcountWidth + staff.length * 72,
  )
  const staffColumnWidth = staff.length
    ? (tableWidth - timeColumnWidth - headcountWidth) / staff.length
    : 0

  useEffect(() => {
    const gridContainer = gridContainerRef.current

    if (!gridContainer) return

    const resizeObserver = new ResizeObserver(([entry]) => {
      setGridWidth(entry.contentRect.width)
    })

    resizeObserver.observe(gridContainer)

    return () => resizeObserver.disconnect()
  }, [])

  useEffect(() => {
    const gridContainer = gridContainerRef.current

    if (!gridContainer) return

    const nameLabels = Array.from(gridContainer.querySelectorAll('[data-staff-name]'))

    function updateTruncatedNames() {
      const nextTruncatedIds = new Set(
        nameLabels
          .filter(label => label.scrollWidth > label.clientWidth)
          .map(label => label.dataset.staffName),
      )

      setTruncatedStaffIds(nextTruncatedIds)
    }

    const resizeObserver = new ResizeObserver(updateTruncatedNames)
    nameLabels.forEach(label => resizeObserver.observe(label))
    updateTruncatedNames()

    return () => resizeObserver.disconnect()
  }, [staff])

  useEffect(() => {
    function stopPainting() {
      const wasClearing = paintModeRef.current === 'clear'
      isPaintingRef.current = false
      paintModeRef.current = 'paint'
      lastPaintCellRef.current = null

      if (wasClearing) {
        lastMouseDownCellRef.current = null
        onClearStrokeEnd()
      }
    }

    window.addEventListener('pointerup', stopPainting)
    window.addEventListener('pointercancel', stopPainting)

    return () => {
      window.removeEventListener('pointerup', stopPainting)
      window.removeEventListener('pointercancel', stopPainting)
    }
  }, [])

  function paintPathToCell(targetRowIndex, targetColumnIndex) {
    if (!isPaintingRef.current) return

    const previousCell = lastPaintCellRef.current

    if (!previousCell) {
      const person = staff[targetColumnIndex]
      const time = timeSlots[targetRowIndex]

      if (person && time) {
        if (paintModeRef.current === 'clear') onCellClear(person.id, time)
        else onCellPaint(person.id, time)
      }
      lastPaintCellRef.current = { rowIndex: targetRowIndex, columnIndex: targetColumnIndex }
      return
    }

    const rowDistance = targetRowIndex - previousCell.rowIndex
    const columnDistance = targetColumnIndex - previousCell.columnIndex
    const stepCount = Math.max(Math.abs(rowDistance), Math.abs(columnDistance))

    for (let step = 1; step <= stepCount; step += 1) {
      const progress = step / stepCount
      const rowIndex = Math.round(previousCell.rowIndex + rowDistance * progress)
      const columnIndex = Math.round(previousCell.columnIndex + columnDistance * progress)
      const person = staff[columnIndex]
      const time = timeSlots[rowIndex]

      if (person && time) {
        if (paintModeRef.current === 'clear') onCellClear(person.id, time)
        else onCellPaint(person.id, time)
      }
    }

    lastPaintCellRef.current = { rowIndex: targetRowIndex, columnIndex: targetColumnIndex }
  }

  return (
    <ScheduleFrame
      gridContainerRef={gridContainerRef}
      isClearing={isClearing}
      onMouseLeave={() => setHoveredCell(null)}
    >
      <table
        aria-label="Staff schedule"
        className="h-[calc(100dvh-13.5rem)] w-full table-fixed border-separate border-spacing-0 text-sm lg:h-[calc(100dvh-17rem)]"
        style={{ minWidth: `${tableWidth}px` }}
      >
        {/* Table header */}
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 z-30 w-[4.5rem] bg-slate-100 font-semibold text-slate-700">
              Time
            </th>

            {/* Staff column header */}
            {staff.map(person => {
              const isHoveredColumn = hoveredCell?.staffId === person.id

              return (
                <th
                  key={person.id}
                  scope="col"
                  className={`group relative h-12 border-l border-slate-200 font-semibold ${isHoveredColumn ? 'bg-teal-100' : ''}`}
                >
                  <div className="w-full min-w-0 px-1">
                    <span
                      aria-label={person.name}
                      className="block truncate"
                      data-staff-name={person.id}
                    >
                      {person.name}
                    </span>
                  </div>
                  {truncatedStaffIds.has(String(person.id)) && (
                    <span className="invisible absolute left-1/2 top-full z-20 -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-2 py-1 text-xs font-medium text-white group-hover:visible">
                      {person.name}
                    </span>
                  )}
                </th>
              )
            })}

            {trackedStations.map((station, stationIndex) => (
              <th
                key={station}
                scope="col"
                className="sticky z-30 border-l border-slate-200 bg-slate-100 px-1 text-center text-xs font-semibold text-slate-700"
                style={{
                  width: stationColumnWidth,
                  right: (trackedStations.length - stationIndex - 1) * stationColumnWidth,
                }}
              >
                {station}
              </th>
            ))}
          </tr>
        </thead>
        
        <tbody>
          {timeSlots.map((time, rowIndex) => (
            <tr key={time} className="even:bg-slate-50/70 even:text-slate-500">
              <th
                scope="row"
                className={`sticky left-0 z-30 h-5 w-[4.5rem] border-t border-slate-200 text-xs font-medium tabular-nums ${
                  hoveredCell?.rowIndex === rowIndex ? 'bg-teal-100' : 'bg-slate-100'
                }`}
              >
                {time}
              </th>
              {staff.map((person, staffIndex) => {
                const isHoveredRow = hoveredCell?.rowIndex === rowIndex
                const isHoveredColumn = hoveredCell?.staffId === person.id
                const highlightCell = isHoveredRow || isHoveredColumn
                const assignmentKey = schedule[person.id]?.[time]
                const assignment = getAssignment(assignmentKey)

                return (
                  <td
                    key={person.id}
                    className={`border-t border-l border-slate-200 ${highlightCell ? 'bg-teal-50' : ''}`}
                    onMouseEnter={() => setHoveredCell({ rowIndex, staffId: person.id })}
                    style={assignment ? { backgroundColor: assignment.color } : undefined}
                  >
                    <button
                      type="button"
                      tabIndex={!selectedAssignment && !isClearing ? -1 : undefined}
                      aria-label={`${person.name}, ${time}: ${assignment?.label ?? 'empty'}`}
                      title={
                        assignment?.label ?? (isClearing
                          ? 'Click or drag to clear this cell'
                          : selectedAssignment
                            ? 'Click to paint the selected assignment'
                            : 'Choose an assignment to paint this cell')
                      }
                      className="block h-full min-h-5 w-full select-none overflow-hidden border-0 bg-transparent px-0 text-xs font-medium text-ellipsis whitespace-nowrap focus-visible:outline-2 focus-visible:outline-teal-700"
                      style={assignment ? { color: getTextColor(assignment.color) } : undefined}
                      onPointerDown={event => {
                        if (event.button !== 0) return

                        isPaintingRef.current = true
                        lastPaintCellRef.current = { rowIndex, columnIndex: staffIndex }

                        if (isClearing) {
                          paintModeRef.current = 'clear'
                          onCellClear(person.id, time)
                        } else {
                          paintModeRef.current = 'paint'
                          onCellPaint(person.id, time)
                        }
                      }}
                      onPointerEnter={() => paintPathToCell(rowIndex, staffIndex)}
                      onMouseDown={event => {
                        const previousCell = lastMouseDownCellRef.current
                        const isSameCell = previousCell?.rowIndex === rowIndex
                          && previousCell?.columnIndex === staffIndex
                        const isSecondPressOnSameCell = isSameCell
                          && (event.detail >= 2 || event.timeStamp - previousCell.timeStamp <= 500)

                        lastMouseDownCellRef.current = {
                          rowIndex,
                          columnIndex: staffIndex,
                          timeStamp: event.timeStamp,
                        }

                        if (isSecondPressOnSameCell) {
                          paintModeRef.current = 'clear'
                          onClearStrokeStart()
                          onCellClear(person.id, time)
                        }
                      }}
                      onClick={event => {
                        if (event.detail === 0 && isClearing) {
                          onCellClear(person.id, time)
                          onClearStrokeEnd()
                        } else if (event.detail === 0) {
                          onCellPaint(person.id, time)
                        }
                      }}
                      onDragStart={event => event.preventDefault()}
                    >
                      {assignment && staffColumnWidth >= 72 ? assignment.label : ''}
                    </button>
                  </td>
                )
              })}

              {trackedStations.map((station, stationIndex) => {
                const count = getStationHeadcount(schedule, time, station)
                const colors = getHeadcountColors(count)

                return (
                  <td
                    key={station}
                    aria-label={`${station} headcount`}
                    className="sticky z-10 border-t border-l border-slate-200 text-center"
                    style={{
                      right: (trackedStations.length - stationIndex - 1) * stationColumnWidth,
                      backgroundColor: colors.backgroundColor,
                      color: colors.color,
                    }}
                  >
                    <span className="text-xs font-semibold tabular-nums" title={`${station}: ${count}`}>
                      {count}
                    </span>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </ScheduleFrame>
  )
}
