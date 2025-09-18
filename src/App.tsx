import { TodoForm } from './components/TodoForm'
import { TodoList } from './components/TodoList'

export default function App() {
  return (
    <main>
      <h1>Electric Todos</h1>
      <p>Local-first todos powered by ElectricSQL + TanStack DB.</p>
      <TodoForm />
      <TodoList />
    </main>
  )
}
