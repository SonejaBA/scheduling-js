const trackedStations = ['Lab', 'FC', 'Lobby']
const stationColumnWidth = 64
const timeColumnWidth = 72

export default function ScheduleGridSkeleton({ staff, timeSlots }) {
  const tableWidth = Math.max(
    672,
    timeColumnWidth + stationColumnWidth * trackedStations.length + staff.length * 72,
  )

  return (
    <div role="status" className="relative">
      <span className="sr-only">Loading schedule…</span>

      <div
        aria-hidden="true"
        className="relative isolate overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="overflow-x-auto">
          <table
            className="h-[calc(100dvh-13.5rem)] w-full table-fixed border-separate border-spacing-0 text-sm lg:h-[calc(100dvh-17rem)]"
            style={{ minWidth: `${tableWidth}px` }}
          >
            <thead>
              <tr>
                <th scope="col" className="sticky left-0 z-30 w-[4.5rem] bg-slate-100 font-semibold text-slate-700">
                  Time
                </th>
                {staff.map(person => (
                  <th
                    key={person.id}
                    scope="col"
                    className="h-12 border-l border-slate-200 font-semibold"
                  >
                    <div className="w-full min-w-0 px-1">
                      <span className="block truncate">{person.name}</span>
                    </div>
                  </th>
                ))}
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
              {timeSlots.map(time => (
                <tr key={time} className="even:bg-slate-50/70">
                  <th
                    scope="row"
                    className="sticky left-0 z-30 h-5 border-t border-slate-200 bg-slate-100 text-xs font-medium tabular-nums text-slate-500"
                  >
                    {time}
                  </th>
                  {staff.map(person => (
                    <td key={person.id} className="border-t border-l border-slate-200 px-1">
                      <div className="h-2.5 w-2/3 animate-pulse rounded bg-slate-200" />
                    </td>
                  ))}
                  {trackedStations.map(station => (
                    <td key={station} className="border-t border-l border-slate-200 px-2">
                      <div className="mx-auto h-2.5 w-5 animate-pulse rounded bg-slate-200" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
