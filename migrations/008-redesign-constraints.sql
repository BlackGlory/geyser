--------------------------------------------------------------------------------
-- Up
--------------------------------------------------------------------------------

CREATE TABLE new_geyser_rate_limiter (
  id                VARCHAR(255) NOT NULL

, window_duration   INTEGER      NOT NULL DEFAULT -1
, total_tokens      INTEGER      NOT NULL DEFAULT -1

, window_started_at INTEGER -- 时间窗口开始时的毫秒时间戳
, used_tokens       INTEGER      NOT NULL DEFAULT 0

, UNIQUE (id, window_duration, total_tokens)
, CHECK (
    total_tokens < 0
    OR
    used_tokens <= total_tokens
  )
);

INSERT INTO new_geyser_rate_limiter (
              id
            , window_duration
            , total_tokens
            , window_started_at
            , used_tokens
            )
     SELECT id
          , COALESCE(window_duration, -1)
          , COALESCE(total_tokens, -1)
          , window_started_at
          , used_tokens
       FROM geyser_rate_limiter;

DROP TABLE geyser_rate_limiter;

ALTER TABLE new_geyser_rate_limiter
RENAME TO geyser_rate_limiter;

CREATE INDEX geyser_rate_limiter_idx_id
          ON geyser_rate_limiter (id);

--------------------------------------------------------------------------------
-- Down
--------------------------------------------------------------------------------

DROP INDEX geyser_rate_limiter_idx_id;

CREATE TABLE old_geyser_rate_limiter (
  id                VARCHAR(255) NOT NULL UNIQUE

, window_duration   INTEGER -- 时间窗口的毫秒数
, total_tokens      INTEGER

, window_started_at INTEGER -- 时间窗口开始时的毫秒时间戳
, used_tokens       INTEGER      NOT NULL DEFAULT 0
);

INSERT INTO old_geyser_rate_limiter (
              id
            , window_duration
            , total_tokens 
            , window_started_at
            , used_tokens
            )
     SELECT id
          , IIF(window_duration < 0, NULL, window_duration)
          , IIF(total_tokens < 0, NULL, total_tokens)
          , window_started_at
          , used_tokens
       FROM geyser_rate_limiter;
         ON CONFLICT (id)
         DO NOTHING

DROP TABLE geyser_rate_limiter;

ALTER TABLE old_geyser_rate_limiter
RENAME TO geyser_rate_limiter;
