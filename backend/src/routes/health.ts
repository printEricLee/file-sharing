import { Router, Response } from 'express'
import { HealthCheckResponse } from '../types.js'

const router = Router()
const startTime = Date.now()

router.get(
  '/health',
  (_req, res: Response<HealthCheckResponse>) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: Math.floor((Date.now() - startTime) / 1000),
    })
  }
)

export default router