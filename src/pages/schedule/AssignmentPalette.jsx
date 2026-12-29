const assignmentGroups = [
  {
    label: 'Lab',
    defaultKey: 'lab',
    assignments: [
      { key: 'lab', label: 'FA-Lab', color: '#D9F1ED' },
      { key: 'lab-training', label: 'T-Lab', color: '#B6D7A8' },
    ],
  },
  {
    label: 'FC',
    defaultKey: 'front-1',
    assignments: [
      { key: 'front-1', label: 'FC 1', color: '#FFC7FF' },
      { key: 'front-2', label: 'FC 2', color: '#FF81C1' },
      { key: 'front-3', label: 'FC 3', color: '#FF0381' },
      { key: 'front-training', label: 'T-FC', color: '#F4CCCC' },
    ],
  },
  {
    label: 'Lobby',
    defaultKey: 'lobby',
    assignments: [
      { key: 'lobby', label: 'Lobby', color: '#6E9816' },
      { key: 'lobby-training', label: 'T-Lobby', color: '#E2FFC2' },
    ],
  },
  {
    label: 'Lunch',
    assignments: [{ key: 'lunch', label: 'Lunch', color: '#0381FF' }],
  },
  {
    label: '1061',
    assignments: [{ key: '10-61', label: '1061', color: '#CFFFFF' }],
  },
  {
    label: 'Out',
    assignments: [{ key: 'out', label: 'Out', color: '#F0E0E0' }],
  },
]

function findAssignment(key) {
  return assignmentGroups
    .flatMap(group => group.assignments)
    .find(assignment => assignment.key === key)
}

function getTextColor(color) {
  return color === '#6E9816' || color === '#0381FF' || color === '#FF0381'
    ? '#FFFFFF'
    : '#1E293B'
}

export default function AssignmentPalette({ selectedKey, onSelect }) {
  const selectedAssignment = findAssignment(selectedKey)

  return (
    <section aria-label="Schedule assignments" className="mb-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-700">Choose an assignment</h2>
        <p aria-live="polite" className="text-sm text-slate-600">
          {selectedAssignment
            ? <>Selected: <strong className="text-slate-900">{selectedAssignment.label}</strong></>
            : 'No assignment selected'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {assignmentGroups.map(group => {
          const defaultAssignment = group.assignments.find(
            assignment => assignment.key === group.defaultKey,
          ) ?? group.assignments[0]
          const isGroupSelected = group.assignments.some(
            assignment => assignment.key === selectedKey,
          )

          return (
            <div key={group.label} className="group relative">
              <button
                type="button"
                aria-label={`Select ${group.label} default: ${defaultAssignment.label}`}
                aria-pressed={isGroupSelected}
                onClick={() => onSelect(defaultAssignment.key)}
                className={`rounded-lg border px-3 py-2 text-sm font-semibold shadow-sm transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${isGroupSelected ? 'ring-2 ring-teal-700 ring-offset-1' : ''}`}
                style={{
                  backgroundColor: defaultAssignment.color,
                  color: getTextColor(defaultAssignment.color),
                }}
              >
                {group.label}
              </button>

              {group.assignments.length > 1 && (
                <div className="invisible absolute left-0 top-full z-40 min-w-full pt-1 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <div className="flex min-w-max flex-col gap-1 rounded-lg border border-slate-200 bg-white p-1.5 shadow-lg">
                    {group.assignments.map(assignment => (
                      <button
                        key={assignment.key}
                        type="button"
                        aria-pressed={selectedKey === assignment.key}
                        onClick={() => onSelect(assignment.key)}
                        className={`rounded-md border px-3 py-2 text-left text-sm font-medium hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700 ${selectedKey === assignment.key ? 'ring-2 ring-teal-700 ring-offset-1' : ''}`}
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
      </div>
    </section>
  )
}
