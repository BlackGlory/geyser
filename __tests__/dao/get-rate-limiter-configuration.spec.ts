import { describe, test, expect, beforeEach, afterEach } from 'vitest'
import { getRateLimiterConfiguration } from '@dao/get-rate-limiter-configuration.js'
import { initializeDatabases, clearDatabases } from '@test/utils.js'
import { setRawRateLimiter } from '@test/dao.js'

beforeEach(initializeDatabases)
afterEach(clearDatabases)

describe('getRateLimiterConfiguration', () => {
  test('rate limiter does not exist', () => {
    const result = getRateLimiterConfiguration('id')

    expect(result).toBe(null)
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

    const result = getRateLimiterConfiguration('id')

    expect(result).toStrictEqual({
      rules: [
        {
          duration: null
        , limit: null
        , state: null
        }
      , {
          duration: 50
        , limit: 40
        , state: {
            startedAt: 30
          , usedTokens: 20
          }
        }
      ]
    })
  })
})
