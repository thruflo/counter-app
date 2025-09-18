import { useLiveQuery } from '@tanstack/react-db'

import { todoCollection } from '../collections/todos'

export function TodoList() {
  const { data: todos = [] } = useLiveQuery((q) =>
    q.from({ todos: todoCollection }).orderBy(({ todos }) => todos.created_at, 'desc')
  )

  const handleToggle = (id: string, completed: boolean) => {
    todoCollection.update(id, (draft) => {
      draft.completed = !completed
    })
  }

  const handleDelete = (id: string) => {
    todoCollection.delete(id)
  }

  if (!todos.length) {
    return <p>No todos yet. Add one above to get started.</p>
  }

  return (
    <ul>
      {todos.map((todo) => (
        <li key={todo.id} className="todo-item">
          <div>
            <div className={`todo-text ${todo.completed ? 'completed' : ''}`}>{todo.text}</div>
            <small>{new Date(todo.created_at).toLocaleString()}</small>
          </div>
          <div className="todo-actions">
            <button type="button" onClick={() => handleToggle(todo.id, todo.completed)}>
              {todo.completed ? 'Mark Active' : 'Mark Done'}
            </button>
            <button type="button" onClick={() => handleDelete(todo.id)}>
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}
