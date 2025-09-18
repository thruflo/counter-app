import { z } from 'zod'

export const todoSchema = z.object({
  id: z.string().uuid(),
  text: z.string().min(1),
  completed: z.boolean(),
  created_at: z.string().datetime({ offset: true })
})

export type Todo = z.infer<typeof todoSchema>

export const newTodoInputSchema = z.object({
  text: z.string().min(1, 'Todo text is required')
})

export const updateTodoInputSchema = z.object({
  text: z.string().min(1).optional(),
  completed: z.boolean().optional()
})
