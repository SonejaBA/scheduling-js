export const staff = [
  { id: 1, name: 'Maya' },
  { id: 2, name: 'James' },
  { id: 3, name: 'Sofia' },
  { id: 4, name: 'Ethan' },
  { id: 5, name: 'Olivia' },
  { id: 6, name: 'Lucas' },
  { id: 7, name: 'Nina' },
  { id: 8, name: 'Kai' },
]

const SCHEDULE_START_MINUTES = 8 * 60
const SCHEDULE_END_MINUTES = 18 * 60
const SLOT_LENGTH_MINUTES = 30

function formatTimeSlot(minutes) {
  const hour = Math.floor(minutes / 60)
  const minuteLabel = minutes % 60 === 0 ? '00' : '30'
  const period = hour < 12 ? 'AM' : 'PM'
  const displayHour = hour > 12 ? hour - 12 : hour

  return `${displayHour}:${minuteLabel} ${period}`
}

// Count minutes from midnight so the grid doesn't depend on a date or time zone.
function createTimeSlots(startMinutes, endMinutes, slotLengthMinutes) {
  const slots = []

  for (let minutes = startMinutes; minutes <= endMinutes; minutes += slotLengthMinutes) {
    slots.push(formatTimeSlot(minutes))
  }

  return slots
}

export const timeSlots = createTimeSlots(
  SCHEDULE_START_MINUTES,
  SCHEDULE_END_MINUTES,
  SLOT_LENGTH_MINUTES,
)
