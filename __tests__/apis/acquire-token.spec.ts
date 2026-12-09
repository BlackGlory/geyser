import { describe, test, beforeEach, afterEach, expect, vi } from 'vitest'
import { startService, stopService, buildClient } from '@test/utils.js'
import { delay, StatefulPromise, StatefulPromiseState } from 'extra-promise'
import { setRateLimiter } from '@apis/set-rate-limiter.js'
import { removeRateLimiter } from '@apis/remove-rate-limiter.js'
import { resetRateLimiter } from '@apis/reset-rate-limiter.js'
import { AbortController, AbortError } from 'extra-abort'
import { getErrorPromise } from 'return-style'
import { assert, first, isntUndefined, pass } from '@blackglory/prelude'
import { RateLimiterNotFound } from '@src/contract.js'
import { getRateLimiterConfiguration } from '@dao/get-rate-limiter-configuration.js'

beforeEach(startService)
afterEach(stopService)

describe('acquireToken', () => {
  test('rate limiter does not exist', async () => {
    const client = await buildClient()
    const id = 'id'

    const err = await getErrorPromise(client.acquireToken(id))

    expect(err).toBeInstanceOf(RateLimiterNotFound)
  })

  describe('rate limiter exists', () => {
    test('acquired', async () => {
      vi.useFakeTimers({ now: 100 })
      try {
        const client = await buildClient()
        const id = 'id'
        setRateLimiter(id, {
          rules: [
            {
              duration: null
            , limit: null
            , state: null
            }
          ]
        })

        await client.acquireToken(id)

        expect(getRateLimiterConfiguration(id)).toStrictEqual({
          rules: [
            {
              duration: null
            , limit: null
            , state: {
                startedAt: 100
              , usedTokens: 1
              }
            }
          ]
        })
      } finally {
        vi.useRealTimers()
      }
    })

    describe('acquiring', () => {
      test('abort', async () => {
        const client = await buildClient()
        const id = 'id'
        setRateLimiter(id, {
          rules: [
            {
              duration: null
            , limit: 0 // 任何acquire都不会成功.
            , state: null
            }
          ]
        })

        const controller = new AbortController()
        const promise = client.acquireToken(id, controller.signal)
        promise.catch(pass)
        await delay(1000)
        controller.abort()
        await delay(1000)
        const res = await getErrorPromise(promise)

        expect(res).toBeInstanceOf(AbortError)
        expect(getRateLimiterConfiguration(id)).toStrictEqual({
          rules: [
            {
              duration: null
            , limit: 0
            , state: null
            }
          ]
        })
      })

      test('enter the next window', async () => {
        const client = await buildClient()
        const id = 'id'
        const startedAt1 = Date.now()
        setRateLimiter(id, {
          rules: [
            {
              duration: 1000
            , limit: 1
            , state: {
                startedAt: startedAt1
              , usedTokens: 1
              }
            }
          ]
        })

        const startTime = Date.now()
        await client.acquireToken(id)
        const endTime = Date.now()

        expect(endTime - startTime).toBeGreaterThanOrEqual(1000)
        expect(endTime - startTime).toBeLessThan(1500)
        const rateLimiterConfig = getRateLimiterConfiguration(id)
        assert(rateLimiterConfig)
        expect(rateLimiterConfig).toStrictEqual({
          rules: [
            {
              duration: 1000
            , limit: 1
            , state: {
                startedAt: expect.any(Number)
              , usedTokens: 1
              }
            }
          ]
        })
        const startedAt2 = first(rateLimiterConfig.rules).state?.startedAt
        assert(isntUndefined(startedAt2))
        expect(startedAt2).toBeGreaterThan(startedAt1)
        expect(startedAt2 - startedAt1).toBeGreaterThanOrEqual(1000)
        expect(startedAt2 - startedAt1).toBeLessThan(1500)
      })

      test('set rate limiter', async () => {
        const client = await buildClient()
        const id = 'id'
        setRateLimiter(id, {
          rules: [
            {
              duration: null
            , limit: 0
            , state: null
            }
          ]
        })

        const promise = new StatefulPromise<null>((resolve, reject) => {
          client.acquireToken(id).then(resolve, reject)
        })
        await delay(1000)
        const stateBeforeSet = promise.state
        setRateLimiter(id, {
          rules: [
            {
              duration: null
            , limit: 1
            , state: null
            }
          ]
        })
        await promise

        expect(stateBeforeSet).toBe(StatefulPromiseState.Pending)
        expect(getRateLimiterConfiguration(id)).toStrictEqual({
          rules: [
            {
              duration: null
            , limit: 1
            , state: {
                startedAt: expect.any(Number)
              , usedTokens: 1
              }
            }
          ]
        })
      })

      test('reset rate limiter', async () => {
        const client = await buildClient()
        const id = 'id'
        const startedAt = Date.now()
        setRateLimiter(id, {
          rules: [
            {
              duration: null
            , limit: 1
            , state: {
                startedAt
              , usedTokens: 1
              }
            }
          ]
        })

        const promise = new StatefulPromise((resolve, reject) => {
          client.acquireToken(id).then(resolve, reject)
        })
        await delay(1000)
        const stateBeforeReset = promise.state
        resetRateLimiter(id)
        await promise

        expect(stateBeforeReset).toBe(StatefulPromiseState.Pending)
        const config = getRateLimiterConfiguration(id)
        assert(config)
        expect(config).toStrictEqual({
          rules: [
            {
              duration: null
            , limit: 1
            , state: {
                startedAt: expect.any(Number)
              , usedTokens: 1
              }
            }
          ]
        })
        expect(first(config.rules).state?.startedAt).greaterThan(startedAt + 1000)
      })

      test('remove rate limiter', async () => {
        const client = await buildClient()
        const id = 'id'
        setRateLimiter(id, {
          rules: [
            {
              duration: null
            , limit: 0
            , state: null
            }
          ]
        })

        const promise = client.acquireToken(id)
        await delay(1000)
        removeRateLimiter(id)
        const err = await getErrorPromise(promise)

        expect(err).toBeInstanceOf(RateLimiterNotFound)
        expect(getRateLimiterConfiguration(id)).toBe(null)
      })
    })
  })
})
