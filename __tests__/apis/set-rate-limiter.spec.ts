import { describe, test, expect, beforeEach, afterEach } from 'vitest'
import { startService, stopService, buildClient } from '@test/utils.js'
import { setRateLimiter } from '@apis/set-rate-limiter.js'
import { getRateLimiterConfiguration } from '@dao/get-rate-limiter-configuration.js'

beforeEach(startService)
afterEach(stopService)

describe('setRateLimiter', () => {
  test('rate limiter does not exist', async () => {
    const client = await buildClient()
    const id = 'id'

    await client.setRateLimiter(id, {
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

    expect(getRateLimiterConfiguration(id)).toStrictEqual({
      rules: [
        {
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
        , state: null
        }
      ]
    })
  })

  test('rate limiter exists', async () => {
    const client = await buildClient()
    const id = 'id'
    setRateLimiter(id, {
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

    await client.setRateLimiter(id, {
      rules: [
        {
          duration: 50
        , limit: 40
        , state: null
        }
      ]
    })

    expect(getRateLimiterConfiguration(id)).toStrictEqual({
      rules: [
        {
          duration: 50
        , limit: 40
        , state: null
        }
      ]
    })
  })
})
