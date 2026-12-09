import { describe, test, expect, beforeEach, afterEach } from 'vitest'
import { resetRateLimiter } from '@dao/reset-rate-limiter.js'
import { initializeDatabases, clearDatabases } from '@test/utils.js'
import { setRawRateLimiter, getRawRateLimiters } from '@test/dao.js'

beforeEach(initializeDatabases)
afterEach(clearDatabases)

describe('resetRateLimiter', () => {
  test('rate limiter does not exist', () => {
    const result = resetRateLimiter('id')

    expect(result).toBe(false)
  })

  test('rate limiter exists', () => {
    setRawRateLimiter({
      id: 'id'
    , window_duration: -1
    , total_tokens: -1
    , window_started_at: 50
    , used_tokens: 100
    })
    setRawRateLimiter({
      id: 'id'
    , window_duration: 50
    , total_tokens: 40
    , window_started_at: 30
    , used_tokens: 20
    })

    const result = resetRateLimiter('id')

    expect(result).toBe(true)
    expect(getRawRateLimiters('id')).toStrictEqual([
      {
        id: 'id'
      , window_duration: -1
      , total_tokens: -1
      , window_started_at: null
      , used_tokens: 0
      }
    , {
        id: 'id'
      , window_duration: 50
      , total_tokens: 40
      , window_started_at: null
      , used_tokens: 0
      }
    ])
  })
})
