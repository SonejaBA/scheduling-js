import { useState } from 'react'

export default function ScheduleGrid({ staff, timeSlots }) {
  const [hoveredCell, setHoveredCell] = useState(null)

  return (
    <div
      className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm"
      onMouseLeave={() => setHoveredCell(null)}
    >
      <table
        aria-label="Staff schedule"
        className="h-[calc(100dvh-9rem)] w-full min-w-[58rem] table-fixed border-separate border-spacing-0 text-sm sm:h-[calc(100dvh-7rem)]"
      >
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 w-24 bg-slate-100 font-semibold text-slate-700">
              Time
            </th>
            {staff.map(person => {
              const isHoveredColumn = hoveredCell?.staffId === person.id

              return (
                <th
                  key={person.id}
                  scope="col"
                  className={`h-14 border-l border-slate-200 font-semibold ${isHoveredColumn ? 'bg-teal-100' : ''}`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <span aria-hidden="true" className={`grid size-7 place-items-center rounded-full text-xs ${person.color}`}>
                      {person.name[0]}
                    </span>
                    {person.name}
                  </div>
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
                className={`sticky left-0 h-6 border-t border-slate-200 text-xs font-medium tabular-nums ${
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
