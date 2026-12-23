CREATE TABLE gotm_votes (
  month TEXT NOT NULL,
  voter_id TEXT NOT NULL,
  universe_id INTEGER NOT NULL,
  PRIMARY KEY (month, voter_id)
) WITHOUT ROWID;

CREATE TABLE gotm_games (
  month TEXT NOT NULL,
  universe_id INTEGER NOT NULL,
  place_id INTEGER NOT NULL DEFAULT 0,
  name TEXT NOT NULL DEFAULT '',
  votes INTEGER NOT NULL DEFAULT 0,
  reached_at INTEGER NOT NULL,
  PRIMARY KEY (month, universe_id)
) WITHOUT ROWID;

CREATE INDEX gotm_games_rank ON gotm_games (month, votes DESC, reached_at, universe_id);

CREATE TRIGGER gotm_votes_insert AFTER INSERT ON gotm_votes BEGIN
  INSERT INTO gotm_games (month, universe_id, votes, reached_at)
  VALUES (NEW.month, NEW.universe_id, 1, unixepoch())
  ON CONFLICT (month, universe_id) DO UPDATE SET votes = votes + 1, reached_at = unixepoch();
END;

CREATE TRIGGER gotm_votes_final BEFORE UPDATE ON gotm_votes BEGIN
  SELECT RAISE(ABORT, 'votes are final');
END;
