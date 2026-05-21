# ServerVault — Claude Code Context

CLI TUI app quản lý SSH server đa nền tảng (macOS, Windows, Linux), xây dựng bằng **Node.js + Ink (React for terminal) + TypeScript**.

---

## Tech Stack

| Thành phần | Công nghệ |
|---|---|
| TUI Framework | Ink 3.x (React for terminal) |
| UI Library | React 17 + TypeScript |
| Form Input | ink-text-input 4.x |
| Colors | chalk 4.x (CJS) |
| Database | SQLite via better-sqlite3 |
| Credential | keytar (OS Keychain) |
| SSH | node-ssh + child_process |
| Dev runner | tsx |
| Build | tsup (bundles to CJS) |

---

## Cấu trúc thư mục

```
src/
├── cli/                          # TUI entry point & views
│   ├── index.tsx                 # Entry point (render App vào terminal)
│   ├── App.tsx                   # Root component, quản lý navigation state
│   └── views/
│       ├── ServerListView.tsx    # Danh sách servers (arrow keys navigate)
│       ├── ServerDetailView.tsx  # Chi tiết server + paths (SSH/VSCode actions)
│       ├── ServerFormView.tsx    # Form thêm/sửa server (step-by-step)
│       └── PathFormView.tsx      # Form thêm path
│
├── services/                     # Business logic (no Electron dependency)
│   ├── db.service.ts             # SQLite CRUD + migrations
│   ├── ssh.service.ts            # SSH terminal + VS Code Remote
│   ├── keychain.service.ts       # keytar wrapper
│   └── platform.service.ts      # OS detection
│
└── shared/
    └── types.ts                  # Types dùng chung (Server, ServerPath, etc.)
```

---

## Database Schema

### Bảng `servers`
```sql
CREATE TABLE servers (
  id          TEXT PRIMARY KEY,        -- UUID
  name        TEXT NOT NULL,
  ip          TEXT NOT NULL,
  port        INTEGER DEFAULT 22,
  username    TEXT NOT NULL,
  os          TEXT DEFAULT 'linux',    -- "linux" | "windows"
  auth_type   TEXT DEFAULT 'password', -- "password" | "key"
  key_path    TEXT,
  group_name  TEXT,
  notes       TEXT,
  created_at  TEXT DEFAULT (datetime('now')),
  updated_at  TEXT DEFAULT (datetime('now'))
);
```

### Bảng `server_paths`
```sql
CREATE TABLE server_paths (
  id          TEXT PRIMARY KEY,
  server_id   TEXT NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
  label       TEXT NOT NULL,
  path        TEXT NOT NULL,
  is_default  INTEGER DEFAULT 0,
  sort_order  INTEGER DEFAULT 0,
  created_at  TEXT DEFAULT (datetime('now'))
);
```

**Quy tắc:** Mỗi server chỉ có một `is_default = 1`. Password KHÔNG lưu trong DB — lưu trong OS Keychain qua keytar với key là `server.id`.

---

## Key Bindings (TUI)

### ServerListView
| Key | Hành động |
|---|---|
| ↑ / ↓ | Di chuyển |
| Enter | Xem chi tiết server |
| a | Thêm server |
| e | Sửa server |
| d | Xóa server |
| r | Làm mới danh sách |
| q / Ctrl+C | Thoát |

### ServerDetailView
| Key | Hành động |
|---|---|
| ↑ / ↓ | Di chuyển giữa paths |
| s / Enter | Mở SSH terminal |
| v | Mở VS Code Remote |
| f | Đặt default path |
| a | Thêm path |
| d | Xóa path |
| Esc | Quay lại danh sách |

---

## SSH Actions

**SSH Terminal:**
```
ssh -t [-i <key_path>] [-p <port>] <username>@<ip> "cd <path> || cd ~ && exec $SHELL"
```
- macOS: mở qua `osascript` → Terminal.app (dùng `expect` nếu có password)
- Windows: `wt new-tab` → fallback `start cmd`

**VS Code Remote:**
1. Ghi/cập nhật `~/.ssh/config` (entry `Host <server-name>`)
2. Gọi: `code --remote ssh-remote+<server-name> <path>`

---

## Bảo mật

- Password SSH → OS Keychain (keytar), KHÔNG bao giờ lưu vào SQLite hay file
- Export JSON → không bao gồm password
- DB path: `~/Library/Application Support/ServerVault/` (macOS) | `%APPDATA%\ServerVault\` (Windows) | `~/.config/ServerVault/` (Linux)

---

## Commands

```bash
npm run dev          # Chạy dev mode với tsx (hot reload)
npm run build        # Build production với tsup → dist/index.js
npm run start        # Chạy bản build production
npm run typecheck    # Kiểm tra TypeScript
npm run lint         # ESLint
npm run format       # Prettier
```

Sau khi build, có thể dùng CLI toàn cầu:
```bash
npm link             # Cài lệnh `sv` globally
sv                   # Chạy ServerVault
```

---

## Lộ trình phát triển

- **Phase 1** (hoàn thành): Nền tảng CLI TUI — SQLite, services, CRUD server & path, navigation
- **Phase 2**: SSH & VS Code integration hoàn chỉnh, keytar, inline edit paths
- **Phase 3**: UX nâng cao — search/filter, groups, import/export JSON, drag-drop sort
- **Phase 4**: Touch ID (macOS), auto-update, npm publish
