import { useEffect, useRef, useState } from 'react'

export default function ScheduleGrid({ staff, timeSlots }) {
  const [hoveredCell, setHoveredCell] = useState(null)
  const [gridWidth, setGridWidth] = useState(0)
  const gridContainerRef = useRef(null)
  const timeColumnWidth = 96
  const staffColumnWidth = staff.length
    ? (gridWidth - timeColumnWidth) / staff.length
    : 0
  const showStaffNames = staffColumnWidth >= 88

  useEffect(() => {
    const gridContainer = gridContainerRef.current

    if (!gridContainer) return

    const resizeObserver = new ResizeObserver(([entry]) => {
      setGridWidth(entry.contentRect.width)
    })

    resizeObserver.observe(gridContainer)

    return () => resizeObserver.disconnect()
  }, [])

  return (
    <div
      ref={gridContainerRef}
      className="isolate overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm"
      onMouseLeave={() => setHoveredCell(null)}
    >
      <table
        aria-label="Staff schedule"
        className="h-[calc(100dvh-9rem)] w-full min-w-[42rem] table-fixed border-separate border-spacing-0 text-sm sm:h-[calc(100dvh-7rem)]"
      >
        {/* Table header */}
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 z-30 w-24 bg-slate-100 font-semibold text-slate-700">
              Time
            </th>

            {/* Staff column header */}
            {staff.map(person => {
              const isHoveredColumn = hoveredCell?.staffId === person.id

              return (
                <th
                  key={person.id}
                  scope="col"
                  className={`group relative h-14 border-l border-slate-200 font-semibold ${isHoveredColumn ? 'bg-teal-100' : ''}`}
                >
                  <div className="flex items-center justify-center">
                    <span aria-label={person.name}>
                      {showStaffNames ? person.name : person.name[0]}
                    </span>
                  </div>
                  {!showStaffNames && (
                    <span className="invisible absolute left-1/2 top-full z-20 -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-2 py-1 text-xs font-medium text-white group-hover:visible">
                      {person.name}
                    </span>
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        
        <tbody>
          {timeSlots.map((time, rowIndex) => (
            <tr key={time} className="even:bg-slate-50/70 even:text-slate-500">
              <th
                scope="row"
                className={`sticky left-0 z-30 h-6 border-t border-slate-200 text-xs font-medium tabular-nums ${
                  hoveredCell?.rowIndex === rowIndex ? 'bg-teal-100' : 'bg-slate-100'
                }`}
              >
                {time}
              </th>
              {staff.map(person => {
                const isHoveredRow = hoveredCell?.rowIndex === rowIndex
                const isHoveredColumn = hoveredCell?.staffId === person.id
                const highlightCell = isHoveredRow || isHoveredColumn

                return (
                  <td
                    key={person.id}
                    className={`border-t border-l border-slate-200 ${highlightCell ? 'bg-teal-50' : ''}`}
                    onMouseEnter={() => setHoveredCell({ rowIndex, staffId: person.id })}
                  >
                    <input className="w-full border-none bg-transparent focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
