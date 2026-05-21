import React from 'react'
import { render } from 'ink'
import App from './App'
import { version } from '../../package.json'

const arg = process.argv[2]

if (arg === '--version' || arg === '-v') {
  console.log(`sv v${version}`)
  process.exit(0)
}

if (arg === '--help' || arg === '-h') {
  console.log(`
sv — ServerVault CLI

Usage:
  sv                  Mở TUI quản lý server
  sv --version, -v    Xem phiên bản
  sv --help, -h       Xem hướng dẫn

TUI Key Bindings:
  Server List:
    ↑ / ↓             Di chuyển
    Enter             Xem chi tiết
    a                 Thêm server
    e                 Sửa server
    d                 Xóa server
    r                 Làm mới danh sách
    q / Ctrl+C        Thoát

  Server Detail:
    ↑ / ↓             Di chuyển giữa paths
    s / Enter         Mở SSH terminal
    v                 Mở VS Code Remote
    f                 Đặt default path
    a                 Thêm path
    d                 Xóa path
    e                 Sửa server
    Esc               Quay lại danh sách
`)
  process.exit(0)
}

render(React.createElement(App))
