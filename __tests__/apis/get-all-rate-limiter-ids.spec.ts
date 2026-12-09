import { describe, test, expect, beforeEach, afterEach } from 'vitest'
import { startService, stopService, buildClient } from '@test/utils.js'
import { setRateLimiter } from '@apis/set-rate-limiter.js'

beforeEach(startService)
afterEach(stopService)

describe('getAllRateLimiterIds', () => {
  test('empty', async () => {
    const client = await buildClient()

    const result = await client.getAllRateLimiterIds()

    expect(result).toStrictEqual([])
  })

  test('non-empty', async () => {
    const client = await buildClient()
    setRateLimiter('id', {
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

    const result = await client.getAllRateLimiterIds()

    expect(result).toStrictEqual(['id'])
  })
})
