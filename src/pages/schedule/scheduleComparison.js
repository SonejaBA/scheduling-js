function getStaffIds(schedule) {
  return Object.keys(schedule ?? {}).filter(staffId =>
    Object.keys(schedule[staffId] ?? {}).length > 0,
  ).sort()
}

export function schedulesAreEqual(firstSchedule, secondSchedule) {
  const firstStaffIds = getStaffIds(firstSchedule)
  const secondStaffIds = getStaffIds(secondSchedule)

  if (firstStaffIds.length !== secondStaffIds.length) return false

  return firstStaffIds.every((staffId, staffIndex) => {
    if (staffId !== secondStaffIds[staffIndex]) return false

    const firstAssignments = firstSchedule[staffId] ?? {}
    const secondAssignments = secondSchedule[staffId] ?? {}
    const firstTimes = Object.keys(firstAssignments).sort()
    const secondTimes = Object.keys(secondAssignments).sort()

    if (firstTimes.length !== secondTimes.length) return false

    return firstTimes.every((time, timeIndex) =>
      time === secondTimes[timeIndex]
      && firstAssignments[time] === secondAssignments[time],
    )
  })
}
