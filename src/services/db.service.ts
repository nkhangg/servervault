import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'
import os from 'os'
import type { Server, ServerPath, CreateServerInput, CreatePathInput, UpdatePathInput } from '../shared/types'

function getDbPath(): string {
  const p = process.platform
  let dataDir: string
  if (p === 'darwin') {
    dataDir = path.join(os.homedir(), 'Library', 'Application Support', 'ServerVault')
  } else if (p === 'win32') {
    dataDir = path.join(process.env.APPDATA ?? os.homedir(), 'ServerVault')
  } else {
    dataDir = path.join(os.homedir(), '.config', 'ServerVault')
  }
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })
  return path.join(dataDir, 'servervault.db')
}

let db: Database.Database

export function getDB(): Database.Database {
  if (!db) {
    const dbPath = getDbPath()
    db = new Database(dbPath)
    db.pragma('journal_mode = WAL')
    db.pragma('foreign_keys = ON')
    runMigrations()
  }
  return db
}

function runMigrations(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS servers (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      ip          TEXT NOT NULL,
      port        INTEGER DEFAULT 22,
      username    TEXT NOT NULL,
      os          TEXT DEFAULT 'linux',
      auth_type   TEXT DEFAULT 'password',
      key_path    TEXT,
      group_name  TEXT,
      notes       TEXT,
      created_at  TEXT DEFAULT (datetime('now')),
      updated_at  TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS server_paths (
      id          TEXT PRIMARY KEY,
      server_id   TEXT NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
      label       TEXT NOT NULL,
      path        TEXT NOT NULL,
      is_default  INTEGER DEFAULT 0,
      sort_order  INTEGER DEFAULT 0,
      created_at  TEXT DEFAULT (datetime('now'))
    );
  `)

  const cols = db.prepare("PRAGMA table_info(servers)").all() as { name: string }[]
  if (!cols.find((c) => c.name === 'group_name')) {
    db.exec("ALTER TABLE servers ADD COLUMN group_name TEXT")
  }
  if (!cols.find((c) => c.name === 'shell_cmd')) {
    db.exec("ALTER TABLE servers ADD COLUMN shell_cmd TEXT")
  }
}

// ── Servers ────────────────────────────────────────────

export function getAllServers(): Server[] {
  return getDB().prepare('SELECT * FROM servers ORDER BY group_name, name').all() as Server[]
}

export function getServerById(id: string): Server | undefined {
  return getDB().prepare('SELECT * FROM servers WHERE id = ?').get(id) as Server | undefined
}

export function createServer(input: CreateServerInput): Server {
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  getDB()
    .prepare(
      `INSERT INTO servers (id, name, ip, port, username, os, auth_type, key_path, shell_cmd, group_name, notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      id,
      input.name,
      input.ip,
      input.port ?? 22,
      input.username,
      input.os ?? 'linux',
      input.auth_type ?? 'password',
      input.key_path ?? null,
      input.shell_cmd ?? null,
      input.group_name ?? null,
      input.notes ?? null,
      now,
      now
    )
  return getServerById(id)!
}

export function updateServer(id: string, input: Partial<CreateServerInput>): Server {
  const fields = Object.keys(input)
    .map((k) => `${k} = ?`)
    .join(', ')
  const values = Object.values(input)
  getDB()
    .prepare(`UPDATE servers SET ${fields}, updated_at = ? WHERE id = ?`)
    .run(...values, new Date().toISOString(), id)
  return getServerById(id)!
}

export function deleteServer(id: string): void {
  getDB().prepare('DELETE FROM servers WHERE id = ?').run(id)
}

// ── Paths ──────────────────────────────────────────────

export function getPathsByServer(serverId: string): ServerPath[] {
  return getDB()
    .prepare('SELECT * FROM server_paths WHERE server_id = ? ORDER BY sort_order, created_at')
    .all(serverId) as ServerPath[]
}

export function createPath(input: CreatePathInput): ServerPath {
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  getDB()
    .prepare(
      `INSERT INTO server_paths (id, server_id, label, path, is_default, sort_order, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(id, input.server_id, input.label, input.path, input.is_default ?? 0, input.sort_order ?? 0, now)
  return getDB().prepare('SELECT * FROM server_paths WHERE id = ?').get(id) as ServerPath
}

export function updatePath(id: string, input: UpdatePathInput): ServerPath {
  const fields = Object.keys(input)
    .map((k) => `${k} = ?`)
    .join(', ')
  const values = Object.values(input)
  getDB()
    .prepare(`UPDATE server_paths SET ${fields} WHERE id = ?`)
    .run(...values, id)
  return getDB().prepare('SELECT * FROM server_paths WHERE id = ?').get(id) as ServerPath
}

export function setDefaultPath(serverId: string, pathId: string): void {
  const db = getDB()
  db.prepare('UPDATE server_paths SET is_default = 0 WHERE server_id = ?').run(serverId)
  db.prepare('UPDATE server_paths SET is_default = 1 WHERE id = ?').run(pathId)
}

export function deletePath(id: string): void {
  getDB().prepare('DELETE FROM server_paths WHERE id = ?').run(id)
}
