import { getDatabase } from '@src/database.js'
import { withLazyStatic, lazyStatic } from 'extra-lazy'
import { RateLimiterNotFound } from '@src/contract.js'
import { assert } from '@blackglory/prelude'
import { hasRateLimiter } from './has-rate-limiter.js'

/**
 * 表示获取令牌成功.
 */
export class Success {}

/**
 * 表示在当前设置下不可能获取到令牌.
 */
export class Unreachable {}

/**
 * 表示可能在下个时间窗口获取到令牌.
 */
export class WaitForNextAvailableWindow {
  /**
   * @param timeout 距离下一个时间窗口的毫秒数.
   */
  constructor(public readonly timeout: number) {}
}

/**
 * @throws {RateLimiterNotFound}
 */
export const tryAcquireToken = withLazyStatic((
  id: string
, timestamp: number
): Success | Unreachable | WaitForNextAvailableWindow => {
  return lazyStatic(() => getDatabase().transaction((
    id: string
  , timestamp: number
  ): Success | Unreachable | WaitForNextAvailableWindow => {
    if (!hasRateLimiter(id)) throw new RateLimiterNotFound()

    const acquireTokenStatement = lazyStatic(() => getDatabase().prepare<{
      id: string
      timestamp: number
    }>(`
      UPDATE geyser_rate_limiter
             -- 虽然用了多层IIF, 但可读性显著优于单层IIF和CASE表达式.
         SET window_started_at = IIF(
               window_started_at IS NULL
             , $timestamp
             , IIF(
                 window_duration = -1
               , $timestamp
               , IIF(
                   window_started_at + window_duration <= $timestamp
                 , $timestamp
                 , window_started_at
                 )
               )
             )
           , used_tokens = IIF(
                             window_duration = -1
                           , used_tokens + 1
                           , IIF(
                               window_started_at + window_duration <= $timestamp
                             , 1
                             , used_tokens + 1
                             )
                           )
       WHERE id = $id
    `), [getDatabase()])

    const computeNextAvailableWindowTimeoutStatement = lazyStatic(() => getDatabase().prepare<
      {
        id: string
        timestamp: number
      }
    , { timeout: number | null }
    >(`
      SELECT IIF(
               total_tokens = -1
             , 0
             , IIF(
                 total_tokens < 1
               , NULL -- 由于可用token数量永远不足, 即使到了下一个窗口也无法获取token.
               , IIF(
                   used_tokens < total_tokens
                 , 0
                 , IIF(
                     window_duration = -1
                   , NULL -- 由于duration是无限, 不存在下一个窗口.
                   , MAX(
                       window_duration - ($timestamp - window_started_at)
                     , 0
                     )
                     -- 等价于
                     -- IIF(
                     --   ($timestamp - window_started_at) < window_duration
                     -- , window_duration - ($timestamp - window_started_at)
                     -- , 0
                     -- )
                   )
                 )
               )
             ) AS timeout
        FROM geyser_rate_limiter
       WHERE id = $id
       ORDER BY timeout DESC NULLS FIRST
       LIMIT 1
    `), [getDatabase()])

    const row = computeNextAvailableWindowTimeoutStatement.get({ id, timestamp })
    assert(row)

    const { timeout } = row
    switch (timeout) {
      case null: return new Unreachable()
      case 0: {
        acquireTokenStatement.run({ id, timestamp })
        return new Success()
      }
      default: return new WaitForNextAvailableWindow(timeout)
    }
  }), [getDatabase()])(id, timestamp)
})
