import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { assignmentGroups, getTextColor } from './assignmentData.js'

export default function AssignmentPalette({ selectedKey, onSelect }) {
  const [openGroup, setOpenGroup] = useState(null)
  const [dismissedGroup, setDismissedGroup] = useState(null)

  function handleSelect(event, assignmentKey, groupLabel, keepDropdownOpen = false) {
    onSelect(assignmentKey)

    if (keepDropdownOpen && event.detail === 0) {
      setOpenGroup(groupLabel)
      setDismissedGroup(null)
      return
    }

    setOpenGroup(null)
    setDismissedGroup(groupLabel)

    if (event.detail > 0) {
      event.currentTarget.blur()
    }
  }

  return (
    <section
      aria-label="Schedule assignments"
      className="glass-surface relative z-30 flex min-h-14 shrink-0 flex-nowrap items-center justify-end gap-2 rounded-xl p-1"
    >
      {assignmentGroups.map(group => {
        const defaultAssignment = group.assignments.find(
          assignment => assignment.key === group.defaultKey,
        ) ?? group.assignments[0]
        const activeAssignment = group.assignments.find(
          assignment => assignment.key === selectedKey,
        ) ?? defaultAssignment
        const subAssignments = group.assignments.length > 1
          ? group.assignments
          : []
        const isGroupSelected = group.assignments.some(
          assignment => assignment.key === selectedKey,
        )
        const dropdownId = `assignment-options-${defaultAssignment.key}`
        const isDropdownOpen = openGroup === group.label
        const isDropdownDismissed = dismissedGroup === group.label

        return (
          <div
            key={group.label}
            className="group relative"
            onPointerEnter={event => {
              if (event.pointerType === 'mouse') {
                setOpenGroup(group.label)
                setDismissedGroup(null)
              }
            }}
            onPointerLeave={event => {
              if (event.pointerType === 'mouse') {
                setOpenGroup(currentGroup => (
                  currentGroup === group.label ? null : currentGroup
                ))
                setDismissedGroup(currentGroup => (
                  currentGroup === group.label ? null : currentGroup
                ))
              }
            }}
            onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setOpenGroup(currentGroup => (
                  currentGroup === group.label ? null : currentGroup
                ))
              }
            }}
          >
            <div
              className={`inline-flex items-stretch overflow-hidden rounded-lg shadow-sm ${isGroupSelected ? 'ring-2 ring-teal-700 ring-offset-1' : ''}`}
              style={{ backgroundColor: activeAssignment.color }}
            >
              <button
                type="button"
                aria-label={`Select ${activeAssignment.label}`}
                aria-pressed={isGroupSelected}
                onClick={event => handleSelect(event, activeAssignment.key, group.label)}
                className="min-h-11 border-0 bg-transparent px-2.5 text-sm font-semibold transition hover:brightness-95 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700"
                style={{
                  backgroundColor: activeAssignment.color,
                  color: getTextColor(activeAssignment.color),
                }}
              >
                {activeAssignment.label}
              </button>

              {subAssignments.length > 0 && (
                <button
                  id={`${dropdownId}-toggle`}
                  type="button"
                  aria-label={`Show ${group.label} assignments`}
                  aria-expanded={isDropdownOpen}
                  aria-controls={dropdownId}
                  onClick={() => {
                    setOpenGroup(currentGroup => (
                      currentGroup === group.label ? null : group.label
                    ))
                    setDismissedGroup(currentGroup => (
                      currentGroup === group.label ? group.label : null
                    ))
                  }}
                  className="inline-flex min-h-11 min-w-10 items-center justify-center border-0 border-l border-slate-900/10 bg-transparent text-slate-700 hover:brightness-95 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700"
                >
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={isDropdownOpen ? 'rotate-180' : ''}
                  />
                </button>
              )}
            </div>

            {subAssignments.length > 0 && (
              <div
                id={dropdownId}
                role="group"
                aria-label={`${group.label} assignments`}
                className={`absolute left-0 top-full z-50 min-w-full pt-1 transition ${isDropdownOpen ? 'visible opacity-100' : isDropdownDismissed ? 'invisible pointer-events-none opacity-0' : 'invisible pointer-events-none opacity-0 group-hover:visible group-hover:pointer-events-auto group-hover:opacity-100'}`}
              >
                <div
                  className="flex min-w-max flex-col gap-1 rounded-lg border border-slate-900/10 p-1.5 shadow-lg"
                  style={{ backgroundColor: activeAssignment.color }}
                >
                  {subAssignments.map(assignment => (
                    <button
                      key={assignment.key}
                      type="button"
                      aria-pressed={selectedKey === assignment.key}
                      onClick={event => handleSelect(event, assignment.key, group.label, true)}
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
