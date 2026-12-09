import { describe, test, expect, beforeEach, afterEach } from 'vitest'
import { startService, stopService, buildClient } from '@test/utils.js'
import { setRateLimiter } from '@apis/set-rate-limiter.js'
import { getRateLimiterConfiguration } from '@dao/get-rate-limiter-configuration.js'
import { getErrorPromise } from 'return-style'
import { RateLimiterNotFound } from '@src/contract.js'

beforeEach(startService)
afterEach(stopService)

describe('resetRateLimiter', () => {
  test('rate limiter does not exist', async () => {
    const client = await buildClient()
    const id = 'id'

    const err = await getErrorPromise(client.resetRateLimiter(id))

    expect(err).toBeInstanceOf(RateLimiterNotFound)
  })

  test('rate limiter exists', async () => {
    const client = await buildClient()
    const id = 'id'
    setRateLimiter(id, {
      rules: [
        {
          duration: null
        , limit: null
        , state: {
            startedAt: 50
          , usedTokens: 100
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
      ]
    })

    await client.resetRateLimiter(id)

    expect(getRateLimiterConfiguration(id)).toStrictEqual({
      rules: [
        {
          duration: null
        , limit: null
        , state: null
        }
      , {
          duration: 50
        , limit: 40
        , state: null
        }
      ]
    })
  })
})
