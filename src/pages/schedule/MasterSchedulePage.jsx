import { useState } from 'react'

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

export default function MasterSchedulePage() {
  const [selectedWeekday, setSelectedWeekday] = useState(weekdays[0])

  return (
    <section aria-labelledby="master-schedule-title" className="mx-auto max-w-5xl">
      <div className="mb-5">
        <h2 id="master-schedule-title" className="text-xl font-semibold tracking-tight">
          Master schedule
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Set up reusable weekday templates for the daily schedule.
        </p>
      </div>

      <div aria-label="Template weekday" className="mb-4 flex flex-wrap gap-2" role="group">
        {weekdays.map(weekday => (
          <button
            key={weekday}
            type="button"
            aria-pressed={selectedWeekday === weekday}
            onClick={() => setSelectedWeekday(weekday)}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${selectedWeekday === weekday ? 'bg-teal-700 text-white' : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}
          >
            {weekday}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-dashed border-slate-300 bg-white/80 px-5 py-10 text-center">
        <h3 className="font-semibold text-slate-800">{selectedWeekday} template</h3>
        <p className="mt-2 text-sm text-slate-600">
          The template editor will be added here.
        </p>
      </div>
    </section>
  )
}
