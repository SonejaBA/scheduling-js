import { useRef } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'

export default function ScheduleDatePicker({
  date,
  weekday,
  onDateChange,
  onMoveDate,
}) {
  const dateInputRef = useRef(null)

  return (
    <div className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
      <button
        type="button"
        aria-label="Previous day"
        onClick={() => onMoveDate(-1)}
        className="rounded-md p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      <div className="flex min-w-0 flex-col items-start">
        <label htmlFor="schedule-date" className="sr-only">Schedule date</label>
        <input
          ref={dateInputRef}
          id="schedule-date"
          name="schedule-date"
          type="date"
          value={date}
          onChange={event => onDateChange(event.target.value)}
          className="schedule-date-input w-[104px] rounded-md border-0 bg-transparent px-0 py-1 text-center text-sm font-medium text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
        />
        <span className="text-center text-xs font-medium text-slate-600">{weekday}</span>
      </div>
      <button
        type="button"
        aria-label="Choose date"
        onClick={() => {
          if (dateInputRef.current?.showPicker) {
            dateInputRef.current.showPicker()
          } else {
            dateInputRef.current?.click()
          }
        }}
        className="rounded-md p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
      >
        <CalendarDays size={18} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Next day"
        onClick={() => onMoveDate(1)}
        className="rounded-md p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
      >
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
  )
}
