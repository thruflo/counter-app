import { Router } from 'express'
import { z } from 'zod'

import type { QueryResult } from 'pg'

import { pool, withTxid } from '../db.js'
import { todoSchema, updateTodoInputSchema } from '../../src/lib/schema.js'

const idParamSchema = z.object({
  id: z.string().uuid()
})

type TodoRow = {
  id: string
  text: string
  completed: boolean
  created_at: Date | string
}

const toTodo = (row: TodoRow) =>
  todoSchema.parse({
    ...row,
    created_at:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : new Date(row.created_at).toISOString()
  })

const router = Router()

router.get('/', async (_req, res, next) => {
  try {
    const { rows }: QueryResult<TodoRow> = await pool.query(
      'SELECT id, text, completed, created_at FROM todos ORDER BY created_at DESC'
    )
    const todos = rows.map(toTodo)
    res.json(todos)
  } catch (error) {
    next(error)
  }
})

router.post('/', async (req, res, next) => {
  try {
    const todo = todoSchema.parse(req.body)
    const { txid, result } = await withTxid(async (client) => {
      const { rows }: QueryResult<TodoRow> = await client.query(
        'INSERT INTO todos (id, text, completed, created_at) VALUES ($1, $2, $3, $4) RETURNING id, text, completed, created_at',
        [todo.id, todo.text, todo.completed, todo.created_at]
      )

      const [inserted] = rows
      if (!inserted) {
        throw new Error('Failed to insert todo')
      }

      return toTodo(inserted)
    })

    res.status(201).json({ todo: result, txid })
  } catch (error) {
    next(error)
  }
})

router.patch('/:id', async (req, res, next) => {
  try {
    const { id } = idParamSchema.parse(req.params)
    const updates = updateTodoInputSchema.parse(req.body)
    const fields = Object.keys(updates) as Array<keyof typeof updates>
    if (fields.length === 0) {
      return res.status(400).json({ message: 'No fields to update' })
    }

    const setFragments = fields.map((field, index) => `${field} = $${index + 2}`)
    const values = fields.map((field) => updates[field]!)

    const { txid, result } = await withTxid(async (client) => {
      const { rows }: QueryResult<TodoRow> = await client.query(
        `UPDATE todos SET ${setFragments.join(', ')} WHERE id = $1 RETURNING id, text, completed, created_at`,
        [id, ...values]
      )
      if (!rows[0]) {
        throw new Error('Todo not found')
      }
      return toTodo(rows[0])
    })

    res.json({ todo: result, txid })
  } catch (error) {
    next(error)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = idParamSchema.parse(req.params)
    const { txid } = await withTxid(async (client) => {
      await client.query('DELETE FROM todos WHERE id = $1', [id])
    })

    res.json({ txid })
  } catch (error) {
    next(error)
  }
})

export const todosRouter = router
