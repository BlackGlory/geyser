import { describe, test, expect, beforeEach, afterEach } from 'vitest'
import { getAllRateLimiterIds } from '@dao/get-all-rate-limiter-ids.js'
import { initializeDatabases, clearDatabases } from '@test/utils.js'
import { setRawRateLimiter } from '@test/dao.js'

beforeEach(initializeDatabases)
afterEach(clearDatabases)

describe('getAllRateLimiterIds', () => {
  test('empty', () => {
    const result = getAllRateLimiterIds()

    expect(result).toStrictEqual([])
  })

  test('non-empty', () => {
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

    const result = getAllRateLimiterIds()

    expect(result).toStrictEqual(['id'])
  })
})
