import { getDatabase } from '@src/database.js'
import { withLazyStatic, lazyStatic } from 'extra-lazy'
import type { IRateLimiterConfig } from '@src/contract.js'
import { removeRateLimiter } from './remove-rate-limiter.js'

export const setRateLimiterConfiguration = withLazyStatic((
  id: string
, config: IRateLimiterConfig
): void => {
  lazyStatic(() => getDatabase().transaction((
    id: string
  , config: IRateLimiterConfig
  ) => {
    removeRateLimiter(id)

    const insertRule = lazyStatic(() => getDatabase().prepare<{
      id: string
      windowDuration: number
      totalTokens: number
      windowStartedAt: number | null
      usedTokens: number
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
             , $windowDuration
             , $totalTokens
             , $windowStartedAt
             , $usedTokens
             )
          -- 处理存在重复规则的情况, 位置靠后的规则将覆盖之前的规则.
          ON CONFLICT
          DO UPDATE SET window_started_at = $windowStartedAt
                      , used_tokens = $usedTokens
    `), [getDatabase()])

    for (const rule of config.rules) {
      insertRule.run({
        id
      , windowDuration: rule.duration ?? -1
      , totalTokens: rule.limit ?? -1
      , windowStartedAt: rule.state?.startedAt ?? null
      , usedTokens: rule.state?.usedTokens ?? 0
      })
    }
  }), [getDatabase()])(id, config)
})
