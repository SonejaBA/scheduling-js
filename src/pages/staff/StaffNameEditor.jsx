import { useEffect, useRef, useState } from 'react'
import { Pencil } from 'lucide-react'

export default function StaffNameEditor({ person, isEditing, onStartEditing, onStopEditing, onRename }) {
  const [draftName, setDraftName] = useState(person.name)
  const inputRef = useRef(null)
  const editButtonRef = useRef(null)

  useEffect(() => {
    if (isEditing) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  function closeEditor() {
    onStopEditing()
    requestAnimationFrame(() => editButtonRef.current?.focus())
  }

  async function handleSave(event) {
    event.preventDefault()

    const trimmedName = draftName.trim()
    if (!trimmedName) return

    const wasRenamed = await onRename(trimmedName)
    if (wasRenamed) closeEditor()
  }

  if (isEditing) {
    return (
      <form
        onSubmit={handleSave}
        onKeyDown={event => {
          if (event.key === 'Escape') {
            event.preventDefault()
            closeEditor()
          }
        }}
        className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
      >
        <input
          ref={inputRef}
          aria-label={`New name for ${person.name}`}
          value={draftName}
          onChange={event => setDraftName(event.target.value)}
          required
          className="min-w-0 flex-1 basis-32 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
        />
        <button
          type="submit"
          disabled={!draftName.trim()}
          className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Save
        </button>
        <button type="button" onClick={closeEditor} className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">
          Cancel
        </button>
      </form>
    )
  }

  return (
    <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
      <span className="min-w-0 break-words font-medium">{person.name}</span>
      <button
        ref={editButtonRef}
        type="button"
        aria-label={`Rename ${person.name}`}
        title={`Rename ${person.name}`}
        onClick={() => {
          setDraftName(person.name)
          onStartEditing()
        }}
        className="shrink-0 rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-teal-600"
      >
        <Pencil size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
