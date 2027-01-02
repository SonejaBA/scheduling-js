function padNumber(value) {
  return String(value).padStart(2, '0')
}

export function getLocalDateString(date = new Date()) {
  return [
    date.getFullYear(),
    padNumber(date.getMonth() + 1),
    padNumber(date.getDate()),
  ].join('-')
}

export function addDays(dateString, numberOfDays) {
  const [year, month, day] = dateString.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + numberOfDays))

  return [
    date.getUTCFullYear(),
    padNumber(date.getUTCMonth() + 1),
    padNumber(date.getUTCDate()),
  ].join('-')
}

export function getWeekdayName(dateString) {
  const [year, month, day] = dateString.split('-').map(Number)
  const date = new Date(year, month - 1, day, 12)

  return new Intl.DateTimeFormat(undefined, { weekday: 'long' }).format(date)
}

export function getIsoWeekday(dateString) {
  const [year, month, day] = dateString.split('-').map(Number)
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay()

  return weekday === 0 ? 7 : weekday
}

export function formatDateLabel(dateString) {
  const [year, month, day] = dateString.split('-')

  return `${month}/${day}/${year}`
}
