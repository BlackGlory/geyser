import type { IRateLimiterConfig } from '@src/contract.js'
import { setRateLimiterConfiguration } from '@dao/set-rate-limiter-configuration.js'
import { eventHub, Event } from '@src/event-hub.js'

export function setRateLimiter(
  rateLimiterId: string
, config: IRateLimiterConfig
) {
  setRateLimiterConfiguration(rateLimiterId, config)

  eventHub.emit(rateLimiterId, Event.RateLimiterSet)

  return null
}
