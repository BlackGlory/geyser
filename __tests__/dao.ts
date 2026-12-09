import { getDatabase } from '@src/database.js'

interface IRawRateLimiter {
  id: string
  window_duration: number
  total_tokens: number
  window_started_at: number | null
  used_tokens: number
}

export function setRawRateLimiter<T extends IRawRateLimiter>(item: T): T {
  getDatabase().prepare<{
    id: string
    window_duration: number
    total_tokens: number
    window_started_at: number | null
    used_tokens: number
  }>(`
    INSERT INTO geyser_rate_limiter (
      id
    , window_duration
    , total_tokens
    , window_started_at
    , used_tokens
    )
    VALUES (
      $id
    , $window_duration
    , $total_tokens
    , $window_started_at
    , $used_tokens
    )
  `).run(item)

  return item
}

export function getRawRateLimiters(id: string): IRawRateLimiter[] {
  const rows = getDatabase().prepare<
    { id: string }
  , {
      id: string
      window_duration: number
      total_tokens: number
      window_started_at: number | null
      used_tokens: number
    }
  >(`
    SELECT *
      FROM geyser_rate_limiter
     WHERE id = $id
  `).all({ id })

  return rows
}
