import { useEffect, useState } from 'react'
import { UserPlus, UserRoundX } from 'lucide-react'

const STAFF_STORAGE_KEY = 'scheduling-js.staff-manager.v1'

function loadStaff() {
  try {
    const savedStaff = localStorage.getItem(STAFF_STORAGE_KEY)
    return savedStaff ? JSON.parse(savedStaff) : []
  } catch {
    return []
  }
}

export default function StaffPage() {
  const [staff, setStaff] = useState(loadStaff)
  const [name, setName] = useState('')

  useEffect(() => {
    localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(staff))
  }, [staff])

  function handleAddStaff(event) {
    event.preventDefault()

    const trimmedName = name.trim()
    if (!trimmedName) return

    setStaff(currentStaff => [
      ...currentStaff,
      { id: crypto.randomUUID(), name: trimmedName },
    ])
    setName('')
  }

  function handleDeleteStaff(staffId) {
    setStaff(currentStaff => currentStaff.filter(person => person.id !== staffId))
  }

  return (
    <section aria-labelledby="staff-page-title" className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h2 id="staff-page-title" className="text-xl font-semibold tracking-tight">
          Manage staff
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          This list is saved on this device and is separate from the schedule grid.
        </p>
      </div>

      <form onSubmit={handleAddStaff} className="mb-6 flex gap-2">
        <label htmlFor="staff-name" className="sr-only">
          Staff name
        </label>
        <input
          id="staff-name"
          value={name}
          onChange={event => setName(event.target.value)}
          placeholder="Enter a staff name"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
        >
          <UserPlus size={16} aria-hidden="true" />
          Add staff
        </button>
      </form>

      <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {staff.length === 0 ? (
          <li className="px-4 py-6 text-center text-sm text-slate-500">
            No staff added yet.
          </li>
        ) : (
          staff.map(person => (
            <li key={person.id} className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="font-medium">{person.name}</span>
              <button
                type="button"
                aria-label={`Delete ${person.name}`}
                onClick={() => handleDeleteStaff(person.id)}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50"
              >
                <UserRoundX size={16} aria-hidden="true" />
                Delete
              </button>
            </li>
          ))
        )}
      </ul>
    </section>
  )
}
