import { createCollection } from '@tanstack/react-db'
import { electricCollectionOptions } from '@tanstack/electric-db-collection'

import { api } from '../lib/api'
import { todoSchema } from '../lib/schema'

export const todoCollection = createTodoCollection()

function createTodoCollection() {
  const requireStringKey = (key: unknown) => {
    if (typeof key === 'string') {
      return key
    }
    throw new Error('Expected todo key to be a string')
  }

  const collection = createCollection(
    electricCollectionOptions({
      id: 'todos',
      schema: todoSchema,
      getKey: (todo) => todo.id,
      shapeOptions: {
        url: '/electric/todos'
      },
      onInsert: async ({ transaction }) => {
        const [mutation] = transaction.mutations
        const newTodo = mutation.modified
        const { txid } = await api.todos.create(newTodo)
        await collection.utils.awaitTxId(txid)
        return { txid }
      },
      onUpdate: async ({ transaction }) => {
        const [mutation] = transaction.mutations
        const todoId = requireStringKey(mutation.key)
        const { txid } = await api.todos.update(todoId, mutation.changes)
        await collection.utils.awaitTxId(txid)
        return { txid }
      },
      onDelete: async ({ transaction }) => {
        const [mutation] = transaction.mutations
        const todoId = requireStringKey(mutation.key)
        const { txid } = await api.todos.delete(todoId)
        await collection.utils.awaitTxId(txid)
        return { txid }
      }
    })
  )

  return collection
}
