import type Database from "better-sqlite3";

export function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS disputes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      problem_statement TEXT NOT NULL,
      creator_nickname TEXT NOT NULL,
      status TEXT NOT NULL,
      deadline_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS dispute_options (
      id TEXT PRIMARY KEY,
      dispute_id TEXT NOT NULL,
      label TEXT NOT NULL,
      display_order INTEGER NOT NULL,
      FOREIGN KEY (dispute_id) REFERENCES disputes(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS dispute_attachments (
      id TEXT PRIMARY KEY,
      dispute_id TEXT NOT NULL,
      original_filename TEXT NOT NULL,
      storage_path TEXT NOT NULL,
      public_url TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      width INTEGER,
      height INTEGER,
      created_at TEXT NOT NULL,
      FOREIGN KEY (dispute_id) REFERENCES disputes(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS dispute_opinions (
      id TEXT PRIMARY KEY,
      dispute_id TEXT NOT NULL,
      option_id TEXT NOT NULL,
      nickname TEXT NOT NULL,
      opinion_text TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (dispute_id) REFERENCES disputes(id) ON DELETE CASCADE,
      FOREIGN KEY (option_id) REFERENCES dispute_options(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS dispute_verdicts (
      id TEXT PRIMARY KEY,
      dispute_id TEXT NOT NULL UNIQUE,
      chosen_option_id TEXT NOT NULL,
      persona TEXT NOT NULL,
      reasoning_text TEXT NOT NULL,
      raw_provider_response TEXT NOT NULL,
      judged_at TEXT NOT NULL,
      FOREIGN KEY (dispute_id) REFERENCES disputes(id) ON DELETE CASCADE,
      FOREIGN KEY (chosen_option_id) REFERENCES dispute_options(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS system_settings (
      singleton_key TEXT PRIMARY KEY,
      provider_type TEXT NOT NULL,
      api_key TEXT NOT NULL,
      base_url TEXT NOT NULL,
      model TEXT NOT NULL,
      configured_at TEXT NOT NULL
    );
  `);
}
