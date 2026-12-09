import { getDatabase } from '../database.js'
import { withLazyStatic, lazyStatic } from 'extra-lazy'

export const getAllRateLimiterIds = withLazyStatic((): string[] => {
  const result = lazyStatic(() => getDatabase().prepare<[], { id: string }>(`
    SELECT DISTINCT id
      FROM geyser_rate_limiter;
  `), [getDatabase()])
    .all()

  return result.map(x => x['id'])
})
