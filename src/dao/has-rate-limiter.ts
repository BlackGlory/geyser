import { assert } from '@blackglory/prelude'
import { getDatabase } from '@src/database.js'
import { withLazyStatic, lazyStatic } from 'extra-lazy'

export const hasRateLimiter = withLazyStatic((id: string): boolean => {
  const row = lazyStatic(() => getDatabase().prepare<
    { id: string }
  , { matched: 1 | 0 }
  >(`
    SELECT EXISTS(
             SELECT 1
               FROM geyser_rate_limiter
              WHERE id = $id
           ) AS matched
  `), [getDatabase()])
    .get({ id })
  assert(row)

  return !!row.matched
})
