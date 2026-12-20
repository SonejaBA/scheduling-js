export default function ScheduleGrid({ staff, timeSlots }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table
        aria-label="Staff schedule"
        className="h-[calc(100dvh-9rem)] w-full min-w-[58rem] table-fixed border-separate border-spacing-0 text-sm sm:h-[calc(100dvh-7rem)]"
      >
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 w-24 bg-slate-100 font-semibold text-slate-700">
              Time
            </th>
            {staff.map(person => (
              <th key={person.id} scope="col" className="h-14 border-l border-slate-200 font-semibold">
                <div className="flex items-center justify-center gap-2">
                  <span aria-hidden="true" className={`grid size-7 place-items-center rounded-full text-xs ${person.color}`}>
                    {person.name[0]}
                  </span>
                  {person.name}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {timeSlots.map(time => (
            <tr key={time} className="even:bg-slate-50/70 even:text-slate-500">
              <th scope="row" className="sticky left-0 h-6 border-t border-slate-200 bg-slate-100 text-xs font-medium tabular-nums">
                {time}
              </th>
              {staff.map(person => (
                <td key={person.id} className="border-t border-l border-slate-200">
                  <input className="w-full border-none bg-transparent focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
