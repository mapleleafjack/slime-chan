-- Vercel Postgres database schema for Slime-chan game
-- Run this in your Vercel Postgres database

-- Game state table (one row per device, upserted on save)
CREATE TABLE IF NOT EXISTS game_state (
  device_id TEXT PRIMARY KEY,
  creatures JSONB NOT NULL DEFAULT '[]'::jsonb,
  active_creature_id TEXT,
  debug_time TIMESTAMP,
  last_saved BIGINT NOT NULL,
  version VARCHAR(20) NOT NULL DEFAULT '1.0',
  CONSTRAINT valid_creatures CHECK (jsonb_typeof(creatures) = 'array')
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_game_state_device_id ON game_state(device_id);
CREATE INDEX IF NOT EXISTS idx_game_state_last_saved ON game_state(last_saved);

-- Optional: Add a function to update last_saved automatically
CREATE OR REPLACE FUNCTION update_last_saved()
RETURNS TRIGGER AS $$
BEGIN
  NEW.last_saved = EXTRACT(EPOCH FROM NOW())::BIGINT * 1000;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_last_saved
  BEFORE UPDATE ON game_state
  FOR EACH ROW
  EXECUTE FUNCTION update_last_saved();
