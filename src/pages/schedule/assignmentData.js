export const assignmentGroups = [
  {
    label: 'Lab',
    defaultKey: 'lab',
    assignments: [
      { key: 'lab', label: 'Lab', color: '#D9F1ED' },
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

const assignmentsByKey = Object.fromEntries(
  assignmentGroups.flatMap(group => group.assignments.map(assignment => [
    assignment.key,
    assignment,
  ])),
)

export function getAssignment(key) {
  return assignmentsByKey[key]
}

export function getTextColor(color) {
  return color === '#6E9816' || color === '#0381FF' || color === '#FF0381'
    ? '#FFFFFF'
    : '#1E293B'
}
