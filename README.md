# TÀI LIỆU HƯỚNG DẪN SỬ DỤNG
# USER GUIDE / USER MANUAL
# ServerVault — SSH Server Manager CLI
# Phiên bản / Version 1.0.0

**[VI] Theo dõi phiên bản tài liệu**

| Ngày | Phiên bản | Lý do thay đổi | Mô tả thay đổi | Tác giả |
| :---: | :---: | ----- | ----- | ----- |
| 21/05/2026 | 1.0.0 | Lập hướng dẫn sử dụng | Lập mới | ServerVault Team |

**[EN] Document Version History**

| Date | Version | Change Reason | Change Description | Author |
| :---: | :---: | ----- | ----- | ----- |
| 21/05/2026 | 1.0.0 | Initial User Guide | New document | ServerVault Team |

---

**MỤC LỤC / TABLE OF CONTENTS**

- [I. Giới thiệu / Introduction](#i-giới-thiệu--introduction)
- [II. Cài đặt / Installation](#ii-cài-đặt--installation)
- [III. Bắt đầu sử dụng / Getting Started](#iii-bắt-đầu-sử-dụng--getting-started)
- [IV. Hướng dẫn chức năng / Feature Guide](#iv-hướng-dẫn-chức-năng--feature-guide)
- [V. Phím tắt / Key Bindings](#v-phím-tắt--key-bindings)
- [VI. Bảo mật / Security](#vi-bảo-mật--security)
- [VII. Xử lý sự cố / Troubleshooting](#vii-xử-lý-sự-cố--troubleshooting)

---

# I. Giới thiệu / Introduction

## I.1. Mục đích / Purpose

ServerVault là công cụ CLI TUI (Terminal User Interface) giúp quản lý danh sách SSH server đa nền tảng. Thay vì ghi nhớ IP, username, port của từng server, ServerVault lưu trữ toàn bộ thông tin và cho phép kết nối SSH hoặc mở VS Code Remote chỉ với vài phím bấm.

ServerVault is a cross-platform CLI TUI (Terminal User Interface) tool for managing SSH server connections. Instead of memorizing each server's IP, username, and port, ServerVault stores all connection info and lets you SSH or open VS Code Remote in just a few keystrokes.

## I.2. Tính năng chính / Key Features

**[VI]**

| STT | Tính năng | Mô tả |
| :---: | ----- | ----- |
| 1 | Quản lý server | Thêm, sửa, xóa, tìm kiếm server SSH |
| 2 | Quản lý path | Lưu nhiều đường dẫn cho mỗi server, đặt default |
| 3 | SSH terminal | Mở SSH trong Terminal.app chỉ với 1 phím |
| 4 | VS Code Remote | Mở thẳng VS Code Remote SSH vào path chỉ định |
| 5 | Shell tùy chỉnh | Chạy lệnh tùy ý khi SSH (fish, tmux, clear...) |
| 6 | Bảo mật | Password lưu OS Keychain, không lưu plaintext |
| 7 | Tìm kiếm | Filter realtime theo tên, IP, group, notes |
| 8 | Đa nền tảng | macOS, Windows, Linux |

**[EN]**

| No. | Feature | Description |
| :---: | ----- | ----- |
| 1 | Server management | Add, edit, delete, search SSH servers |
| 2 | Path management | Multiple paths per server, set default |
| 3 | SSH terminal | Open SSH in Terminal.app with one keystroke |
| 4 | VS Code Remote | Open VS Code Remote SSH directly to a specified path |
| 5 | Custom shell | Run any command on SSH entry (fish, tmux, clear...) |
| 6 | Security | Passwords stored in OS Keychain, never plaintext |
| 7 | Search | Realtime filter by name, IP, group, notes |
| 8 | Cross-platform | macOS, Windows, Linux |

## I.3. Yêu cầu hệ thống / System Requirements

**[VI]**

| Thành phần | Phiên bản tối thiểu | Ghi chú |
| ----- | :---: | ----- |
| Node.js | 18+ | Khuyến nghị dùng nvm |
| npm | 8+ | Đi kèm Node.js |
| macOS | 12+ | Để dùng SSH terminal & Keychain |
| VS Code | 1.80+ | Chỉ cần nếu dùng chức năng VS Code Remote |
| Remote - SSH extension | 0.100+ | Extension VS Code, cài từ Marketplace |

**[EN]**

| Component | Min Version | Notes |
| ----- | :---: | ----- |
| Node.js | 18+ | Recommended: use nvm |
| npm | 8+ | Bundled with Node.js |
| macOS | 12+ | Required for SSH terminal & Keychain |
| VS Code | 1.80+ | Only needed for VS Code Remote feature |
| Remote - SSH extension | 0.100+ | VS Code extension, install from Marketplace |

---

# II. Cài đặt / Installation

## II.1. Clone và cài dependencies / Clone & Install Dependencies

```bash
git clone <repo-url> servervault
cd servervault
npm install
```

## II.2. Build và cài lệnh global / Build & Link Global Command

```bash
npm run build   # Build ra dist/index.js
npm link        # Cài lệnh 'sv' toàn cục
```

Sau bước này, lệnh `sv` khả dụng trong mọi terminal session.

After these steps, the `sv` command is available in any terminal session.

## II.3. Cập nhật sau khi thay đổi code / Update After Code Changes

```bash
npm run build
```

> `npm link` chỉ cần chạy **một lần** — `sv` trỏ thẳng vào `dist/index.js` qua symlink, build lại là tự cập nhật.
>
> `npm link` only needs to run **once** — `sv` points directly to `dist/index.js` via symlink, rebuilding is enough to update.

## II.4. Cài đặt VS Code Remote SSH / VS Code Remote SSH Setup

Cài extension **Remote - SSH** trong VS Code (ID: `ms-vscode-remote.remote-ssh`), sau đó thêm setting sau vào `settings.json`:

Install the **Remote - SSH** extension in VS Code (ID: `ms-vscode-remote.remote-ssh`), then add this setting to `settings.json`:

```json
{
  "remote.SSH.useExecServer": false
}
```

---

# III. Bắt đầu sử dụng / Getting Started

## III.1. Các lệnh CLI / CLI Commands

```bash
sv              # Mở TUI / Open TUI
sv --help       # Xem hướng dẫn / Show help
sv -h           # Tương đương / Alias
sv --version    # Xem phiên bản / Show version
sv -v           # Tương đương / Alias
```

## III.2. Tổng quan giao diện / Interface Overview

ServerVault có 4 màn hình chính / ServerVault has 4 main screens:

```
┌──────────────────────────────────────────────────────────────────┐
│                   ══════ ServerVault ══════                       │
│                                                                  │
│   NAME                  IP              USER    PORT  OS         │
│  ──────────────────────────────────────────────────────────────  │
│ > zelda                 203.0.113.101    root    22    linux       │
│   nginx-landingpage     203.0.113.102    root    22    linux       │
│   payment-prod          203.0.113.103    root    22    linux       │
│  ──────────────────────────────────────────────────────────────  │
│  [↑↓] Di chuyển  [Enter] Chi tiết  [/] Tìm  [a] Thêm ...        │
└──────────────────────────────────────────────────────────────────┘
                           ↓ Enter
┌──────────────────────────────────────────────────────────────────┐
│              ══ zelda (203.0.113.101:22) ══                        │
│   root | linux | password | shell: clear => fish                  │
│                                                                  │
│   LABEL                PATH                       DEFAULT        │
│  ──────────────────────────────────────────────────────────────  │
│ > web-root             /var/www/html              [default]       │
│   config               /etc/nginx                                │
│  ──────────────────────────────────────────────────────────────  │
│  [s] SSH  [v] VSCode  [f] Default  [a] Thêm  [e] Sửa  [Esc]     │
└──────────────────────────────────────────────────────────────────┘
```

**[VI]**

| Màn hình | Mô tả | Truy cập |
| ----- | ----- | ----- |
| Server List | Danh sách toàn bộ server | Màn hình khởi động |
| Server Detail | Chi tiết server + paths | Enter từ List |
| Server Form | Form thêm / sửa server | `a` hoặc `e` từ List / Detail |
| Path Form | Form thêm path | `a` từ Detail |

**[EN]**

| Screen | Description | Access |
| ----- | ----- | ----- |
| Server List | All servers overview | Startup screen |
| Server Detail | Server info + paths | Enter from List |
| Server Form | Add / edit server form | `a` or `e` from List / Detail |
| Path Form | Add path form | `a` from Detail |

---

# IV. Hướng dẫn chức năng / Feature Guide

## IV.1. Thêm server / Add Server

**[VI]**

**Bước 1:** Từ màn hình danh sách, nhấn `a`

**Bước 2:** Điền lần lượt từng trường, nhấn `Enter` để sang trường tiếp theo

| Trường | Bắt buộc | Mô tả | Ví dụ |
| ----- | :---: | ----- | ----- |
| Tên server | ✓ | Tên hiển thị, dùng làm alias SSH config | `zelda` |
| IP / Hostname | ✓ | Địa chỉ IP hoặc hostname | `203.0.113.101` |
| Port SSH | ✓ | Cổng SSH (mặc định 22) | `22` |
| Username | ✓ | Tên đăng nhập SSH | `root` |
| Xác thực | ✓ | `[p]` Password hoặc `[k]` SSH Key | |
| Password | — | Lưu vào OS Keychain (nếu dùng password auth) | |
| SSH Key path | — | Đường dẫn private key (nếu dùng key auth) | `~/.ssh/id_rsa` |
| Lệnh khởi động | — | Lệnh chạy khi SSH, dùng `=>` để nối nhiều lệnh | `clear => fish` |
| Nhóm | — | Phân nhóm server | `production` |
| Ghi chú | — | Ghi chú tùy ý | `Nginx + PHP 8.2` |

**Bước 3:** Trường cuối nhấn `Enter` → server được lưu, quay về danh sách.

**[EN]**

**Step 1:** From the server list, press `a`

**Step 2:** Fill in each field sequentially, press `Enter` to proceed

| Field | Required | Description | Example |
| ----- | :---: | ----- | ----- |
| Server name | ✓ | Display name, used as SSH config alias | `zelda` |
| IP / Hostname | ✓ | IP address or hostname | `203.0.113.101` |
| SSH Port | ✓ | SSH port (default 22) | `22` |
| Username | ✓ | SSH login username | `root` |
| Auth type | ✓ | `[p]` Password or `[k]` SSH Key | |
| Password | — | Stored in OS Keychain (password auth only) | |
| SSH Key path | — | Path to private key (key auth only) | `~/.ssh/id_rsa` |
| Startup command | — | Command on SSH entry, use `=>` to chain | `clear => fish` |
| Group | — | Group label for organizing servers | `production` |
| Notes | — | Free-form notes | `Nginx + PHP 8.2` |

**Step 3:** Press `Enter` on the last field → server saved, returns to list.

## IV.2. Sửa server / Edit Server

**[VI]**

**Bước 1:** Chọn server bằng `↑↓`, nhấn `e` (từ danh sách hoặc màn hình chi tiết)

**Bước 2:** Điều hướng qua từng trường — nhấn `Enter` để giữ nguyên giá trị và đi tiếp

| Lưu ý | Chi tiết |
| ----- | ----- |
| Password | Để trống + `Enter` = giữ nguyên password cũ trong Keychain |
| Loại xác thực | `Enter` = giữ nguyên; `p` / `k` = đổi sang password / key |
| Sau khi lưu | Từ Detail → quay về Detail; từ List → quay về List |

**[EN]**

**Step 1:** Select a server with `↑↓`, press `e` (from list or detail screen)

**Step 2:** Navigate through fields — press `Enter` to keep the current value and continue

| Note | Detail |
| ----- | ----- |
| Password | Leave blank + `Enter` = keep existing Keychain password |
| Auth type | `Enter` = keep current; `p` / `k` = switch to password / key |
| After saving | From Detail → returns to Detail; from List → returns to List |

## IV.3. Tìm kiếm server / Search Servers

**[VI]**

**Bước 1:** Nhấn `/` để bật chế độ tìm kiếm — thanh search hiện phía dưới

**Bước 2:** Gõ từ khóa — kết quả lọc realtime, hiển thị `(n/tổng)` bên phải

**Bước 3:** Dùng `↑↓` để chọn, `Enter` để vào chi tiết, `Esc` để hủy

| Phạm vi tìm kiếm | Ví dụ |
| ----- | ----- |
| Tên server | `zelda`, `nginx` |
| Địa chỉ IP | `203.0.113`, `192.168` |
| Nhóm | `production`, `staging` |
| Ghi chú | `php`, `mysql` |

**[EN]**

**Step 1:** Press `/` to activate search mode — search bar appears at the bottom

**Step 2:** Type a query — results filter in realtime, showing `(n/total)` on the right

**Step 3:** Use `↑↓` to select, `Enter` to open detail, `Esc` to cancel

| Search Scope | Example |
| ----- | ----- |
| Server name | `zelda`, `nginx` |
| IP address | `203.0.113`, `192.168` |
| Group | `production`, `staging` |
| Notes | `php`, `mysql` |

## IV.4. Kết nối SSH / SSH Connection

**[VI]**

**Bước 1:** Vào màn hình chi tiết server → nhấn `s` hoặc `Enter`

**Bước 2:** Terminal.app mở tab mới với SSH connection

- Password auth: password tự động copy vào clipboard → dán bằng `⌘V` khi SSH hỏi
- Password tự xóa khỏi clipboard sau 30 giây

**Lệnh khởi động tùy chỉnh:** `shell_cmd` thay thế `exec $SHELL` mặc định. Dùng `=>` để nối lệnh:

| Giá trị | Kết quả |
| ----- | ----- |
| `fish` | Khởi động fish shell |
| `clear => fish` | Clear màn hình rồi vào fish |
| `tmux attach \|\| tmux` | Attach tmux hoặc tạo session mới |

**[EN]**

**Step 1:** Open server detail screen → press `s` or `Enter`

**Step 2:** Terminal.app opens a new tab with the SSH connection

- Password auth: password is auto-copied to clipboard → paste with `⌘V` when SSH prompts
- Password is cleared from clipboard after 30 seconds

**Custom startup command:** `shell_cmd` replaces the default `exec $SHELL`. Use `=>` to chain commands:

| Value | Result |
| ----- | ----- |
| `fish` | Start fish shell |
| `clear => fish` | Clear screen then start fish |
| `tmux attach \|\| tmux` | Attach or create a new tmux session |

## IV.5. Mở VS Code Remote / Open VS Code Remote

**[VI]**

**Bước 1:** Vào màn hình chi tiết → chọn path bằng `↑↓` → nhấn `v`

**Bước 2:** VS Code mở window mới kết nối SSH trực tiếp vào path đó

- `~/.ssh/config` được cập nhật tự động với entry của server
- Password auth: password copy vào clipboard → dán khi VS Code hỏi

**⚠️ Yêu cầu:** Cần setting `"remote.SSH.useExecServer": false` trong VS Code

**[EN]**

**Step 1:** Open server detail → select path with `↑↓` → press `v`

**Step 2:** VS Code opens a new window with SSH Remote connected to that path

- `~/.ssh/config` is automatically updated with the server entry
- Password auth: password copied to clipboard → paste when VS Code prompts

**⚠️ Requirement:** `"remote.SSH.useExecServer": false` must be set in VS Code settings

## IV.6. Quản lý paths / Path Management

**[VI]**

| Thao tác | Phím | Mô tả |
| ----- | :---: | ----- |
| Thêm path | `a` | Mở form nhập label + đường dẫn trên server |
| Xóa path | `d` | Xác nhận `y` / `n` trước khi xóa |
| Đặt default | `f` | Path mặc định dùng khi SSH / VSCode không chọn path cụ thể |
| Di chuyển | `↑↓` | Chọn path trong danh sách |

**[EN]**

| Action | Key | Description |
| ----- | :---: | ----- |
| Add path | `a` | Open form to enter label + remote path |
| Delete path | `d` | Confirm `y` / `n` before deleting |
| Set default | `f` | Default path for SSH / VSCode when no path explicitly selected |
| Navigate | `↑↓` | Select path in list |

---

# V. Phím tắt / Key Bindings

## V.1. Màn hình danh sách / Server List

**[VI]**

| Phím | Hành động |
| :---: | ----- |
| `↑` / `↓` | Di chuyển lên / xuống |
| `Enter` | Xem chi tiết server |
| `/` | Bật tìm kiếm |
| `a` | Thêm server mới |
| `e` | Sửa server đang chọn |
| `d` | Xóa server đang chọn |
| `r` | Làm mới danh sách |
| `q` / `Ctrl+C` | Thoát ứng dụng |

**[EN]**

| Key | Action |
| :---: | ----- |
| `↑` / `↓` | Move up / down |
| `Enter` | View server detail |
| `/` | Activate search |
| `a` | Add new server |
| `e` | Edit selected server |
| `d` | Delete selected server |
| `r` | Refresh list |
| `q` / `Ctrl+C` | Quit application |

## V.2. Màn hình chi tiết / Server Detail

**[VI]**

| Phím | Hành động |
| :---: | ----- |
| `↑` / `↓` | Di chuyển giữa các paths |
| `s` / `Enter` | Mở SSH terminal vào path đang chọn |
| `v` | Mở VS Code Remote vào path đang chọn |
| `f` | Đặt path đang chọn làm default |
| `a` | Thêm path mới |
| `d` | Xóa path đang chọn |
| `e` | Sửa thông tin server |
| `Esc` | Quay lại danh sách |

**[EN]**

| Key | Action |
| :---: | ----- |
| `↑` / `↓` | Navigate between paths |
| `s` / `Enter` | Open SSH terminal to selected path |
| `v` | Open VS Code Remote to selected path |
| `f` | Set selected path as default |
| `a` | Add new path |
| `d` | Delete selected path |
| `e` | Edit server info |
| `Esc` | Return to server list |

## V.3. Form (Thêm / Sửa) / Form (Add / Edit)

**[VI]**

| Phím | Hành động |
| :---: | ----- |
| `Enter` | Xác nhận trường hiện tại / sang bước tiếp |
| `Esc` | Quay lại bước trước / hủy form |
| `p` | Chọn xác thực bằng Password |
| `k` | Chọn xác thực bằng SSH Key |

**[EN]**

| Key | Action |
| :---: | ----- |
| `Enter` | Confirm current field / next step |
| `Esc` | Go back one step / cancel form |
| `p` | Select Password authentication |
| `k` | Select SSH Key authentication |

---

# VI. Bảo mật / Security

## VI.1. Lưu trữ credential / Credential Storage

**[VI]**

| Thông tin | Nơi lưu | Ghi chú |
| ----- | ----- | ----- |
| Password SSH | OS Keychain (keytar) | Không bao giờ lưu vào file hay DB |
| SSH Key path | SQLite DB | Chỉ lưu đường dẫn, không lưu nội dung key |
| Thông tin server | SQLite DB | Xem đường dẫn DB bên dưới |
| SSH config | `~/.ssh/config` | Tự cập nhật khi dùng VS Code Remote |

**[EN]**

| Data | Storage | Notes |
| ----- | ----- | ----- |
| SSH Password | OS Keychain (keytar) | Never written to file or DB |
| SSH Key path | SQLite DB | Path only, key content never stored |
| Server info | SQLite DB | See DB path below |
| SSH config | `~/.ssh/config` | Auto-updated when using VS Code Remote |

## VI.2. Vị trí database / Database Location

**[VI]**

| Hệ điều hành | Đường dẫn |
| ----- | ----- |
| macOS | `~/Library/Application Support/ServerVault/servervault.db` |
| Windows | `%APPDATA%\ServerVault\servervault.db` |
| Linux | `~/.config/ServerVault/servervault.db` |

**[EN]**

| OS | Path |
| ----- | ----- |
| macOS | `~/Library/Application Support/ServerVault/servervault.db` |
| Windows | `%APPDATA%\ServerVault\servervault.db` |
| Linux | `~/.config/ServerVault/servervault.db` |

---

# VII. Xử lý sự cố / Troubleshooting

**[VI]**

| Vấn đề | Nguyên nhân | Giải pháp |
| ----- | ----- | ----- |
| `sv: command not found` | Chưa link hoặc PATH thiếu nvm bin | Chạy `npm link` trong thư mục project |
| VS Code "No route to host" | Server name không có trong DNS | Đã tự xử lý — app dùng IP trực tiếp trong URI |
| VS Code "Local server exit: 15" | `useExecServer` đang bật | Thêm `"remote.SSH.useExecServer": false` vào VS Code settings |
| VS Code không hỏi password | VS Code window chưa được focus | Click vào VS Code window để thấy input box |
| SSH hỏi password, clipboard trống | Password đã bị clear (sau 30s) | SSH lại trong ServerVault để copy lại |
| Fish / tmux không chạy | Lệnh chưa cài trên remote server | Kiểm tra `shell_cmd`, đảm bảo lệnh có trên remote |
| DB bị lỗi | File corrupt | Xóa file DB ở đường dẫn trên, app tự tạo lại |

**[EN]**

| Issue | Cause | Solution |
| ----- | ----- | ----- |
| `sv: command not found` | Not linked or nvm bin not in PATH | Run `npm link` inside the project directory |
| VS Code "No route to host" | Server name not resolvable via DNS | Handled automatically — app uses IP directly in URI |
| VS Code "Local server exit: 15" | `useExecServer` is enabled | Add `"remote.SSH.useExecServer": false` to VS Code settings |
| VS Code doesn't prompt for password | VS Code window not focused | Click the VS Code window to reveal the input box |
| SSH prompts but clipboard is empty | Password auto-cleared after 30s | Re-initiate SSH from ServerVault to re-copy |
| Fish / tmux not starting | Command not installed on remote | Check `shell_cmd`, ensure the command is installed on remote |
| DB error on startup | File corrupted | Delete the DB file at the path above, app will recreate it |

---

## Tech Stack

| Component | Technology |
| ----- | ----- |
| TUI Framework | Ink 3.x (React for terminal) |
| Language | TypeScript + React 17 |
| Form Input | ink-text-input 4.x |
| Database | SQLite via better-sqlite3 |
| Credential | keytar (OS Keychain) |
| Build | tsup (bundles to CJS) |
| Dev runner | tsx |

---

*ServerVault v1.0.0 — 21/05/2026*
