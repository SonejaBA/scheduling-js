import { useState } from 'react'
import { assignmentGroups, getTextColor } from './assignmentData.js'

export default function AssignmentPalette({ selectedKey, isClearing, onSelect }) {
  const [dismissedGroup, setDismissedGroup] = useState(null)

  function handleSelect(event, assignmentKey, groupLabel) {
    onSelect(assignmentKey)

    if (event.detail > 0) {
      event.currentTarget.blur()
      setDismissedGroup(groupLabel)
    }
  }

  return (
    <section
      aria-label="Schedule assignments"
      className="flex flex-wrap justify-end gap-2 rounded-xl border border-slate-200 bg-white p-1.5"
    >
      {isClearing && (
        <span
          role="status"
          title="Drag over cells to clear them. Select a station to paint again."
          className="self-center rounded-lg bg-rose-100 px-3 py-2 text-sm font-semibold text-rose-800"
        >
          Clear mode
        </span>
      )}

      {assignmentGroups.map(group => {
        const defaultAssignment = group.assignments.find(
          assignment => assignment.key === group.defaultKey,
        ) ?? group.assignments[0]
        const activeAssignment = group.assignments.find(
          assignment => assignment.key === selectedKey,
        ) ?? defaultAssignment
        const subAssignments = group.assignments.filter(
          assignment => assignment.key !== activeAssignment.key,
        )
        const isGroupSelected = group.assignments.some(
          assignment => assignment.key === selectedKey,
        )

        return (
          <div
            key={group.label}
            className="group relative"
            onMouseLeave={() => {
              if (dismissedGroup === group.label) setDismissedGroup(null)
            }}
          >
            <button
              type="button"
              aria-label={`Select ${activeAssignment.label}`}
              aria-pressed={isGroupSelected}
              onClick={event => handleSelect(event, activeAssignment.key, group.label)}
              className={`rounded-lg border-0 px-2.5 py-1 text-sm font-semibold shadow-sm transition hover:brightness-95 focus-visible:outline-2 mb-0.5 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${isGroupSelected ? 'ring-2 ring-teal-700 ring-offset-1' : ''}`}
              style={{
                backgroundColor: activeAssignment.color,
                color: getTextColor(activeAssignment.color),
              }}
            >
              {activeAssignment.label}
            </button>

            {subAssignments.length > 0 && (
              <div className={`absolute left-0 top-full z-40 min-w-full pt-1 transition ${dismissedGroup === group.label ? 'invisible pointer-events-none opacity-0' : 'invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100'}`}>
                <div className="flex min-w-max flex-col gap-1 rounded-lg border border-slate-200 bg-white p-1.5 shadow-lg">
                  {subAssignments.map(assignment => (
                    <button
                      key={assignment.key}
                      type="button"
                      aria-pressed={selectedKey === assignment.key}
                      onClick={event => handleSelect(event, assignment.key, group.label)}
                      className={`rounded-sm border-0 px-2.5 py-1 text-left text-sm font-medium hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700 ${selectedKey === assignment.key ? 'ring-2 ring-teal-700 ring-offset-1' : ''}`}
                      style={{
                        backgroundColor: assignment.color,
                        color: getTextColor(assignment.color),
                      }}
                    >
                      {assignment.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )
      })}
    </section>
  )
}
