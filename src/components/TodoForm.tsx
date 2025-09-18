import { FormEvent, useState } from 'react'

import { todoCollection } from '../collections/todos'

export function TodoForm() {
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) {
      setError('Please enter something to do')
      return
    }

    setError(null)

    todoCollection.insert({
      id: crypto.randomUUID(),
      text: trimmed,
      completed: false,
      created_at: new Date().toISOString()
    })

    setText('')
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Add a todo..."
        value={text}
        onChange={(event) => setText(event.target.value)}
        aria-label="New todo"
      />
      <button type="submit">Add</button>
      {error ? <small role="alert">{error}</small> : null}
    </form>
  )
}
