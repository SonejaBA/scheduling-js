import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function ScheduleDatePicker({ date, onDateChange, onMoveDate }) {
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
      <label htmlFor="schedule-date" className="sr-only">Schedule date</label>
      <input
        id="schedule-date"
        name="schedule-date"
        type="date"
        value={date}
        onChange={event => onDateChange(event.target.value)}
        className="min-w-0 rounded-md border-0 bg-transparent px-2 py-2 text-sm font-medium text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
      />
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
