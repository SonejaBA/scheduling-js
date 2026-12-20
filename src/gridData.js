export const staff = [
  { id: 1, name: 'Maya', color: 'bg-teal-100 text-teal-800' },
  { id: 2, name: 'James', color: 'bg-blue-100 text-blue-800' },
  { id: 3, name: 'Sofia', color: 'bg-violet-100 text-violet-800' },
  { id: 4, name: 'Ethan', color: 'bg-amber-100 text-amber-800' },
  { id: 5, name: 'Olivia', color: 'bg-rose-100 text-rose-800' },
  { id: 6, name: 'Lucas', color: 'bg-sky-100 text-sky-800' },
  { id: 7, name: 'Nina', color: 'bg-emerald-100 text-emerald-800' },
  { id: 8, name: 'Kai', color: 'bg-indigo-100 text-indigo-800' },
]

export const timeSlots = []

// Count minutes from midnight so the grid doesn't depend on a date or time zone.
for (let minutes = 8 * 60; minutes <= 18 * 60; minutes += 30) {
  const hour = Math.floor(minutes / 60)
  const minuteLabel = minutes % 60 === 0 ? '00' : '30'
  const period = hour < 12 ? 'AM' : 'PM'
  const displayHour = hour > 12 ? hour - 12 : hour

  timeSlots.push(`${displayHour}:${minuteLabel} ${period}`)
}
