import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { formatDateLabel } from "./dateUtils.js";

export default function ScheduleDatePicker({
  date,
  weekday,
  onDateChange,
  onMoveDate,
}) {
  return (
    <div className="inline-grid shrink-0 grid-cols-[auto_auto_auto_auto] grid-rows-[auto_auto] items-center gap-x-1 rounded-lg border border-slate-200 bg-white p-1">
      <button
        type="button"
        aria-label="Previous day"
        onClick={() => onMoveDate(-1)}
        className="col-start-1 row-start-1 rounded-md p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>

      <div className="col-start-2 row-start-1 flex flex-col items-center justify-center">
        <span className="text-center text-sm font-medium text-slate-800 -mb-1">
          {formatDateLabel(date)}
        </span>
        <span className="text-center text-xs font-medium text-slate-600">
          {weekday}
        </span>
      </div>
      
      <div className="relative col-start-3 row-start-1">
        <label
          htmlFor="schedule-date"
          className="flex cursor-pointer rounded-md p-2 text-slate-600 hover:bg-slate-100"
        >
          <CalendarDays size={18} aria-hidden="true" />
          <span className="sr-only">Schedule date</span>
        </label>
        <input
          id="schedule-date"
          name="schedule-date"
          type="date"
          aria-label="Schedule date"
          value={date}
          onChange={(event) => onDateChange(event.target.value)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0 focus-visible:outline-2 focus-visible:outline-teal-700"
        />
      </div>
      <button
        type="button"
        aria-label="Next day"
        onClick={() => onMoveDate(1)}
        className="col-start-4 row-start-1 rounded-md p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700"
      >
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
