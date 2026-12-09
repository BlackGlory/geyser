import { getDatabase } from '../database.js'
import { withLazyStatic, lazyStatic } from 'extra-lazy'
import type { IRateLimiterConfig, IRateLimiterRule } from '@src/contract.js'
import { isntEmptyArray, isntNull } from '@blackglory/prelude'

export const getRateLimiterConfiguration = withLazyStatic((
  id: string
): IRateLimiterConfig | null => {
  const rows = lazyStatic(() => getDatabase().prepare<
    { id: string}
  , {
      window_duration: number
      total_tokens: number
      window_started_at: number | null
      used_tokens: number
    }
  >(`
    SELECT window_duration
         , total_tokens
         , window_started_at
         , used_tokens
      FROM geyser_rate_limiter
     WHERE id = $id;
  `), [getDatabase()])
    .all({ id })

  const rules: IRateLimiterRule[] = rows.map(row => ({
    duration: row.window_duration === -1
            ? null
            : row.window_duration
  , limit: row.total_tokens === -1
         ? null
         : row.total_tokens
  , state: isntNull(row.window_started_at)
          ? {
              startedAt: row.window_started_at
            , usedTokens: row.used_tokens
            }
          : null
  }))

  if (isntEmptyArray(rules)) {
    return { rules }
  } else {
    return null
  }
})
