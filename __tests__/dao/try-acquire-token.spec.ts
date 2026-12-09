import { describe, test, expect, beforeEach, afterEach } from 'vitest'
import { tryAcquireToken, Success, Unreachable, WaitForNextAvailableWindow } from '@dao/try-acquire-token.js'
import { initializeDatabases, clearDatabases } from '@test/utils.js'
import { setRawRateLimiter, getRawRateLimiters } from '@test/dao.js'

beforeEach(initializeDatabases)
afterEach(clearDatabases)

describe('tryAcquireToken', () => {
  describe('before the window', () => {
    test('acquired', () => {
      setRawRateLimiter({
        id: 'id'
      , window_duration: 50
      , total_tokens: 40
      , window_started_at: null
      , used_tokens: 0
      })

      const result = tryAcquireToken('id', 30)

      expect(result).toStrictEqual(new Success())
      expect(getRawRateLimiters('id')).toStrictEqual([
        {
          id: 'id'
        , window_duration: 50
        , total_tokens: 40
        , window_started_at: 30
        , used_tokens: 1
        }
      ])
    })

    test('cannot acquire because total tokens is 0', () => {
      setRawRateLimiter({
        id: 'id'
      , window_duration: 50
      , total_tokens: 0
      , window_started_at: null
      , used_tokens: 0
      })

      const result = tryAcquireToken('id', 100)

      expect(result).toStrictEqual(new Unreachable())
      expect(getRawRateLimiters('id')).toStrictEqual([
        {
          id: 'id'
        , window_duration: 50
        , total_tokens: 0
        , window_started_at: null
        , used_tokens: 0
        }
      ])
    })
  })

  describe('in the window', () => {
    test('acquired because used tokens < total tokens', () => {
      setRawRateLimiter({
        id: 'id'
      , window_duration: 50
      , total_tokens: 40
      , window_started_at: 30
      , used_tokens: 0
      })

      const result = tryAcquireToken('id', 30 + 50 - 1)

      expect(result).toStrictEqual(new Success())
      expect(getRawRateLimiters('id')).toStrictEqual([
        {
          id: 'id'
        , window_duration: 50
        , total_tokens: 40
        , window_started_at: 30
        , used_tokens: 1
        }
      ])
    })

    test('cannot acquire because used tokens = total tokens', () => {
      setRawRateLimiter({
        id: 'id'
      , window_duration: 50
      , total_tokens: 40
      , window_started_at: 30
      , used_tokens: 40
      })

      const result = tryAcquireToken('id', 30 + 50 - 1)

      expect(result).toStrictEqual(new WaitForNextAvailableWindow(1))
      expect(getRawRateLimiters('id')).toStrictEqual([
        {
          id: 'id'
        , window_duration: 50
        , total_tokens: 40
        , window_started_at: 30
        , used_tokens: 40
        }
      ])
    })

    test('cannot acquire because used tokens = total tokens and next window is unreachable', () => {
      setRawRateLimiter({
        id: 'id'
      , window_duration: -1
      , total_tokens: 1
      , window_started_at: 0
      , used_tokens: 1
      })

      const result = tryAcquireToken('id', 1)

      expect(result).toStrictEqual(new Unreachable())
      expect(getRawRateLimiters('id')).toStrictEqual([
        {
          id: 'id'
        , window_duration: -1
        , total_tokens: 1
        , window_started_at: 0
        , used_tokens: 1
        }
      ])
    })

    test('cannot acquire because total tokens is 0', () => {
      setRawRateLimiter({
        id: 'id'
      , window_duration: 50
      , total_tokens: 0
      , window_started_at: 30
      , used_tokens: 0
      })

      const result = tryAcquireToken('id', 30 + 50 - 1)

      expect(result).toStrictEqual(new Unreachable())
      expect(getRawRateLimiters('id')).toStrictEqual([
        {
          id: 'id'
        , window_duration: 50
        , total_tokens: 0
        , window_started_at: 30
        , used_tokens: 0
        }
      ])
    })
  })

  describe('after the window', () => {
    test('acquired', () => {
      setRawRateLimiter({
        id: 'id'
      , window_duration: 50
      , total_tokens: 40
      , window_started_at: 30
      , used_tokens: 20
      })

      const result = tryAcquireToken('id', 30 + 50)

      expect(result).toStrictEqual(new Success())
      expect(getRawRateLimiters('id')).toStrictEqual([
        {
          id: 'id'
        , window_duration: 50
        , total_tokens: 40
        , window_started_at: 30 + 50
        , used_tokens: 1
        }
      ])
    })

    test('cannot acquire because total tokens is 0', () => {
      setRawRateLimiter({
        id: 'id'
      , window_duration: 50
      , total_tokens: 0
      , window_started_at: 30
      , used_tokens: 0
      })

      const result = tryAcquireToken('id', 30 + 50)

      expect(result).toStrictEqual(new Unreachable())
      expect(getRawRateLimiters('id')).toStrictEqual([
        {
          id: 'id'
        , window_duration: 50
        , total_tokens: 0
        , window_started_at: 30
        , used_tokens: 0
        }
      ])
    })
  })

  describe('multiple rules', () => {
    test('acquired because all rules are allowing it', () => {
      setRawRateLimiter({
        id: 'id'
      , window_duration: 50
      , total_tokens: 1
      , window_started_at: 100
      , used_tokens: 0
      })
      setRawRateLimiter({
        id: 'id'
      , window_duration: 150
      , total_tokens: 2
      , window_started_at: 0
      , used_tokens: 1
      })

      const result = tryAcquireToken('id', 149)

      expect(result).toStrictEqual(new Success())
      expect(getRawRateLimiters('id')).toStrictEqual([
        {
          id: 'id'
        , window_duration: 50
        , total_tokens: 1
        , window_started_at: 100
        , used_tokens: 1
        }
      , {
          id: 'id'
        , window_duration: 150
        , total_tokens: 2
        , window_started_at: 0
        , used_tokens: 2
        }
      ])
    })

    test('acquired because rules enter next windows', () => {
      setRawRateLimiter({
        id: 'id'
      , window_duration: 50
      , total_tokens: 1
      , window_started_at: 100
      , used_tokens: 1
      })
      setRawRateLimiter({
        id: 'id'
      , window_duration: 150
      , total_tokens: 2
      , window_started_at: 0
      , used_tokens: 2
      })

      const result = tryAcquireToken('id', 150)

      expect(result).toStrictEqual(new Success())
      expect(getRawRateLimiters('id')).toStrictEqual([
        {
          id: 'id'
        , window_duration: 50
        , total_tokens: 1
        , window_started_at: 150
        , used_tokens: 1
        }
      , {
          id: 'id'
        , window_duration: 150
        , total_tokens: 2
        , window_started_at: 150
        , used_tokens: 1
        }
      ])
    })

    test('cannot acquire because a rule is blocking it', () => {
      setRawRateLimiter({
        id: 'id'
      , window_duration: 50
      , total_tokens: 1
      , window_started_at: 100
      , used_tokens: 1
      })
      setRawRateLimiter({
        id: 'id'
      , window_duration: 150
      , total_tokens: 2
      , window_started_at: 0
      , used_tokens: 2
      })

      const result = tryAcquireToken('id', 149)

      expect(result).toStrictEqual(new WaitForNextAvailableWindow(1))
      expect(getRawRateLimiters('id')).toStrictEqual([
        {
          id: 'id'
        , window_duration: 50
        , total_tokens: 1
        , window_started_at: 100
        , used_tokens: 1
        }
      , {
          id: 'id'
        , window_duration: 150
        , total_tokens: 2
        , window_started_at: 0
        , used_tokens: 2
        }
      ])
    })

    test('cannot acquire because a rule is blocking it forever', () => {
      setRawRateLimiter({
        id: 'id'
      , window_duration: -1
      , total_tokens: 0
      , window_started_at: 0
      , used_tokens: 0
      })
      setRawRateLimiter({
        id: 'id'
      , window_duration: 50
      , total_tokens: 1
      , window_started_at: 0
      , used_tokens: 0
      })

      const result = tryAcquireToken('id', 1)

      expect(result).toStrictEqual(new Unreachable())
      expect(getRawRateLimiters('id')).toStrictEqual([
        {
          id: 'id'
        , window_duration: -1
        , total_tokens: 0
        , window_started_at: 0
        , used_tokens: 0
        }
      , {
          id: 'id'
        , window_duration: 50
        , total_tokens: 1
        , window_started_at: 0
        , used_tokens: 0
        }
      ])
    })
  })
})
