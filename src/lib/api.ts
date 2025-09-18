import type { Todo } from './schema'

const JSON_HEADERS = {
  'Content-Type': 'application/json'
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await response.text()
    throw new Error(message || response.statusText)
  }
  return response.json() as Promise<T>
}

export const api = {
  todos: {
    async create(todo: Todo) {
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: JSON_HEADERS,
        body: JSON.stringify(todo)
      })
      return handleResponse<{ todo: Todo; txid: number }>(response)
    },
    async update(id: string, changes: Partial<Todo>) {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'PATCH',
        headers: JSON_HEADERS,
        body: JSON.stringify(changes)
      })
      return handleResponse<{ todo: Todo; txid: number }>(response)
    },
    async delete(id: string) {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'DELETE'
      })
      return handleResponse<{ txid: number }>(response)
    }
  }
}
