-- 在WAL模式下, better-sqlite3可充分发挥性能
PRAGMA journal_mode = WAL;

CREATE TABLE geyser_rate_limiter (
  id                VARCHAR(255) NOT NULL

  -- 一个窗口的时长(毫秒), 不使用NULL是因为SQLite中的NULL不适用于唯一约束.
, window_duration   INTEGER      NOT NULL DEFAULT -1 
  -- 一个窗口的token数量, 不使用NULL是因为SQLite中的NULL不适用于唯一约束.
, total_tokens      INTEGER      NOT NULL DEFAULT -1

  -- 时间窗口开始时的毫秒时间戳, -1表示未初始化.
, window_started_at INTEGER
, used_tokens       INTEGER      NOT NULL DEFAULT 0

, UNIQUE (id, window_duration, total_tokens)
, CHECK (
    window_duration = -1
    OR
    window_duration >= 0
  )
, CHECK (
    total_tokens < 0
    OR
    used_tokens <= total_tokens
  )
);

CREATE INDEX geyser_rate_limiter_idx_id
          ON geyser_rate_limiter (id);
