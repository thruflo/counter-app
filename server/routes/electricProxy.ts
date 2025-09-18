import { Router } from 'express'
import { Readable } from 'node:stream'
import type { ReadableStream as NodeReadableStream } from 'node:stream/web'
import { ELECTRIC_PROTOCOL_QUERY_PARAMS } from '@electric-sql/client'

import { env } from '../env.js'

const FORWARDED_HEADERS = ['if-none-match', 'if-modified-since'] as const

export interface ElectricProxyOptions {
  table: string
  where?: string
  params?: unknown[]
  columns?: string[]
}

export function createElectricProxyRoute(options: ElectricProxyOptions) {
  const router = Router()

  router.get('/', async (req, res, next) => {
    try {
      const url = new URL(req.protocol + '://' + req.get('host') + req.originalUrl)
      const electricUrl = new URL(env.ELECTRIC_SHAPE_URL)

      for (const [key, value] of url.searchParams.entries()) {
        if (ELECTRIC_PROTOCOL_QUERY_PARAMS.includes(key)) {
          electricUrl.searchParams.set(key, value)
        }
      }

      electricUrl.searchParams.set('table', options.table)

      if (options.columns?.length) {
        electricUrl.searchParams.set('columns', options.columns.join(','))
      }

      if (options.where) {
        electricUrl.searchParams.set('where', options.where)
      }

      if (options.params?.length) {
        electricUrl.searchParams.set('params', JSON.stringify(options.params))
      }

      electricUrl.searchParams.set('source_id', env.SOURCE_ID)
      electricUrl.searchParams.set('secret', env.SOURCE_SECRET)

      const headers = new Headers()
      for (const header of FORWARDED_HEADERS) {
        const value = req.header(header)
        if (value) headers.set(header, value)
      }

      const response = await fetch(electricUrl, { headers })

      res.status(response.status)
      response.headers.forEach((value, key) => {
        if (key === 'content-encoding' || key === 'content-length') return
        res.setHeader(key, value)
      })

      const body = response.body as NodeReadableStream | null

      if (!body) {
        res.end()
        return
      }

      const nodeStream = Readable.fromWeb(body)
      nodeStream.pipe(res)
    } catch (error) {
      next(error)
    }
  })

  return router
}
