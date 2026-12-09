import { describe, test, expect, beforeEach, afterEach } from 'vitest'
import { setRateLimiterConfiguration } from '@dao/set-rate-limiter-configuration.js'
import { initializeDatabases, clearDatabases } from '@test/utils.js'
import { getRawRateLimiters, setRawRateLimiter } from '@test/dao.js'

beforeEach(initializeDatabases)
afterEach(clearDatabases)

describe('setRateLimiterConfiguration', () => {
  test('rate limiter does not exist', () => {
    setRateLimiterConfiguration('id', {
      rules: [
        {
          duration: null
        , limit: null
        , state: null
        }
      , {
          duration: null
        , limit: null
        , state: {
            startedAt: 20
          , usedTokens: 10
          }
        }
      , {
          duration: 50
        , limit: 40
        , state: {
            startedAt: 30
          , usedTokens: 20
          }
        }
      , {
          duration: 50
        , limit: 40
        , state: null
        }
      ]
    })

    expect(getRawRateLimiters('id')).toStrictEqual([
      {
        id: 'id'
      , window_duration: -1
      , total_tokens: -1
      , window_started_at: 20
      , used_tokens: 10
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

    setRateLimiterConfiguration('id', {
      rules: [
        {
          duration: 50
        , limit: 40
        , state: null
        }
      ]
    })

    expect(getRawRateLimiters('id')).toStrictEqual([
      {
        id: 'id'
      , window_duration: 50
      , total_tokens: 40
      , window_started_at: null
      , used_tokens: 0
      }
    ])
  })
})
