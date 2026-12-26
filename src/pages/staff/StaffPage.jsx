import { useState } from 'react'
import { GripVertical, UserPlus, UserRoundX } from 'lucide-react'
import StaffNameEditor from './StaffNameEditor.jsx'

export default function StaffPage({ staff, onStaffChange }) {
  const [name, setName] = useState('')
  const [draggedStaffId, setDraggedStaffId] = useState(null)
  const [dropTarget, setDropTarget] = useState(null)
  const [editingStaffId, setEditingStaffId] = useState(null)

  function handleAddStaff(event) {
    event.preventDefault()

    const trimmedName = name.trim()
    if (!trimmedName) return

    onStaffChange([
      ...staff,
      { id: crypto.randomUUID(), name: trimmedName },
    ])
    setName('')
  }

  function handleDrop(targetStaffId, insertAfter) {
    if (!draggedStaffId || draggedStaffId === targetStaffId) {
      setDraggedStaffId(null)
      setDropTarget(null)
      return
    }

    const draggedPerson = staff.find(person => person.id === draggedStaffId)
    const reorderedStaff = staff.filter(person => person.id !== draggedStaffId)
    const targetIndex = reorderedStaff.findIndex(person => person.id === targetStaffId)

    if (draggedPerson && targetIndex >= 0) {
      const insertIndex = targetIndex + Number(insertAfter)
      reorderedStaff.splice(insertIndex, 0, draggedPerson)
      onStaffChange(reorderedStaff)
    }

    setDraggedStaffId(null)
    setDropTarget(null)
  }

  function handleDeleteStaff(staffId) {
    onStaffChange(staff.filter(person => person.id !== staffId))
  }

  function handleRenameStaff(staffId, updatedName) {
    onStaffChange(staff.map(person => (
      person.id === staffId ? { ...person, name: updatedName } : person
    )))
  }

  return (
    <section aria-labelledby="staff-page-title" className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h2 id="staff-page-title" className="text-xl font-semibold tracking-tight">
          Manage staff
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Drag names to set the column order on the schedule. This list is saved in this browser.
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
            <li
              key={person.id}
              draggable={editingStaffId !== person.id}
              onDragStart={event => {
                event.dataTransfer.effectAllowed = 'move'
                event.dataTransfer.setData('text/plain', person.id)
                setDraggedStaffId(person.id)
              }}
              onDragOver={event => {
                event.preventDefault()
                const bounds = event.currentTarget.getBoundingClientRect()
                const insertAfter = event.clientY > bounds.top + bounds.height / 2
                setDropTarget({ staffId: person.id, insertAfter })
              }}
              onDrop={event => {
                event.preventDefault()
                const bounds = event.currentTarget.getBoundingClientRect()
                const insertAfter = event.clientY > bounds.top + bounds.height / 2
                handleDrop(person.id, insertAfter)
              }}
              onDragEnd={() => {
                setDraggedStaffId(null)
                setDropTarget(null)
              }}
              className={`flex items-center justify-between gap-1 px-4 py-3 ${
                draggedStaffId === person.id ? 'opacity-40' : ''
              } ${
                dropTarget?.staffId === person.id
                  ? dropTarget.insertAfter
                    ? 'border-b-2 border-teal-600'
                    : 'border-t-2 border-teal-600'
                  : ''
              }`}
            >
              <div className="flex min-w-0 flex-1 items-center">
                <GripVertical size={16} aria-hidden="true" className="mr-2 shrink-0 cursor-grab text-slate-400" />
                <StaffNameEditor
                  person={person}
                  isEditing={editingStaffId === person.id}
                  onStartEditing={() => setEditingStaffId(person.id)}
                  onStopEditing={() => setEditingStaffId(null)}
                  onRename={updatedName => handleRenameStaff(person.id, updatedName)}
                />
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  aria-label={`Delete ${person.name}`}
                  onClick={() => handleDeleteStaff(person.id)}
                  className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50"
                >
                  <UserRoundX size={16} aria-hidden="true" />
                  Delete
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
    </section>
  )
}
