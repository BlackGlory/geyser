import { describe, test, expect, beforeEach, afterEach } from 'vitest'
import { startService, stopService, buildClient } from '@test/utils.js'
import { AbortController } from 'extra-abort'
import { setRateLimiter } from '@apis/set-rate-limiter.js'
import { acquireToken } from '@apis/acquire-token.js'
import { getRawRateLimiter } from '@test/dao.js'

beforeEach(startService)
afterEach(stopService)

describe('setRateLimiter', () => {
  test('rate limiter does not exist', async () => {
    const client = await buildClient()
    const id = 'id'

    await client.setRateLimiter(id, {
      duration: null
    , limit: null
    })

    expect(getRawRateLimiter(id)).toStrictEqual({
      id
    , window_duration: null
    , total_tokens: null
    , used_tokens: 0
    , window_started_at: null
    })
  })

  test('rate limiter exists', async () => {
    const client = await buildClient()
    const id = 'id'
    setRateLimiter(id, {
      duration: null
    , limit: null
    })
    const controller = new AbortController()
    await acquireToken(id, controller.signal)

    await client.setRateLimiter(id, {
      duration: 50
    , limit: 100
    })

    expect(getRawRateLimiter(id)).toStrictEqual({
      id
    , window_duration: 50
    , total_tokens: 100
    , used_tokens: 0
    , window_started_at: null
    })
  })
})
