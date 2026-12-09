import { CustomError } from '@blackglory/errors'
import { NonEmptyArray } from '@blackglory/prelude'

export interface IRateLimiterConfig {
  rules: NonEmptyArray<IRateLimiterRule>
}

export interface IRateLimiterRule {
  /**
   * 一个窗口的时间长度.
   * 毫秒, null表示无限.
   */
  duration: number | null

  /**
   * 一个窗口的token上限.
   * null表示无限.
   */
  limit: number | null

  /**
   * 当前窗口的状态.
   * null表示未初始化.
   */
  state: {
    /**
     * 窗口的起始时间戳(毫秒).
     */
    startedAt: number

    /**
     * 窗口已用的token数量.
     */
    usedTokens: number
  } | null
}

export interface IAPI {
  getAllRateLimiterIds(): string[]

  getRateLimiter(rateLimiterId: string): IRateLimiterConfig | null
  setRateLimiter(rateLimiterId: string, config: IRateLimiterConfig): null
  removeRateLimiter(rateLimiterId: string): null

  /**
   * 重置速率限制器的状态.
   * 
   * @throws {RateLimiterNotFound}
   */
  resetRateLimiter(rateLimiterId: string): null

  /**
   * @throws {RateLimiterNotFound}
   */
  acquireToken(rateLimiterId: string): null
}

/**
 * 速率限制器在未经配置的情况下, 相当于不存在.
 */
export class RateLimiterNotFound extends CustomError {}
