import 'dotenv/config'
import { z } from 'zod'

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  SOURCE_ID: z.string().min(1),
  SOURCE_SECRET: z.string().min(1),
  ELECTRIC_SHAPE_URL: z.string().url(),
  PORT: z.coerce.number().default(4000)
})

export const env = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  SOURCE_ID: process.env.SOURCE_ID,
  SOURCE_SECRET: process.env.SOURCE_SECRET,
  ELECTRIC_SHAPE_URL: process.env.ELECTRIC_SHAPE_URL,
  PORT: process.env.PORT
})
