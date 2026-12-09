import { getDatabase } from '@src/database.js'
import { withLazyStatic, lazyStatic } from 'extra-lazy'

export const resetRateLimiter = withLazyStatic((id: string): boolean => {
  const { changes } = lazyStatic(() => getDatabase().prepare<{ id: string }>(`
    UPDATE geyser_rate_limiter
       SET window_started_at = NULL
         , used_tokens = 0
     WHERE id = $id;
  `), [getDatabase()])
    .run({ id })

  return changes !== 0
})
