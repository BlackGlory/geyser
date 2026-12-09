import { describe, test, expect, beforeEach, afterEach } from 'vitest'
import { removeRateLimiter } from '@dao/remove-rate-limiter.js'
import { initializeDatabases, clearDatabases } from '@test/utils.js'
import { setRawRateLimiter, getRawRateLimiters } from '@test/dao.js'

beforeEach(initializeDatabases)
afterEach(clearDatabases)

describe('removeRateLimiter', () => {
  test('rate limiter does not exist', () => {
    removeRateLimiter('id')

    expect(getRawRateLimiters('id')).toHaveLength(0)
  })

  test('rate limiter exists', () => {
    setRawRateLimiter({
      id: 'id'
    , window_duration: -1
    , total_tokens: -1
    , window_started_at: null
    , used_tokens: 0
    })
    setRawRateLimiter({
      id: 'id'
    , window_duration: 50
    , total_tokens: 40
    , window_started_at: 30
    , used_tokens: 20
    })

    removeRateLimiter('id')

    expect(getRawRateLimiters('id')).toHaveLength(0)
  })
})
