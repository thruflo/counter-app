import express from 'express'
import cors from 'cors'

import { env } from './env.js'
import { createElectricProxyRoute } from './routes/electricProxy.js'
import { todosRouter } from './routes/todos.js'

const app = express()

app.use(cors())
app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/todos', todosRouter)
app.use(
  '/electric/todos',
  createElectricProxyRoute({
    table: 'todos',
    columns: ['id', 'text', 'completed', 'created_at']
  })
)

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err)
  res.status(500).json({ message: 'Internal Server Error' })
})

app.listen(env.PORT, () => {
  console.log(`Server listening on http://localhost:${env.PORT}`)
})
