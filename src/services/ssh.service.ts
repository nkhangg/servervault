import { exec, spawnSync } from 'child_process'
import { platform } from 'os'
import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'
import type { Server } from '../shared/types'

export function sshToPath(server: Server, targetPath: string, password?: string | null): void {
  const resolvedPath = targetPath || '~'
  const portFlag = server.port !== 22 ? `-p ${server.port}` : ''
  const keyFlag = server.auth_type === 'key' && server.key_path ? `-i "${server.key_path}"` : ''
  const flags = ['-o StrictHostKeyChecking=accept-new', keyFlag, portFlag].filter(Boolean).join(' ')

  // Single-quote toàn bộ remote command để ngăn local shell expand $SHELL.
  // SSH sẽ gửi literal 'exec $SHELL' lên server, remote shell tự expand.
  const safePath = resolvedPath.replace(/'/g, "'\\''")
  const shell = server.shell_cmd?.trim()
    ? server.shell_cmd.split('=>').map(s => s.trim()).filter(Boolean).join('; ')
    : 'exec $SHELL'
  const sshCmd = `ssh -t ${flags} ${server.username}@${server.ip} 'cd ${safePath} 2>/dev/null || cd ~; ${shell}'`

  const usePassword = server.auth_type === 'password' && password
  openInTerminal(sshCmd, usePassword ? password : undefined)
}

export function openVSCode(server: Server, targetPath: string, password?: string | null): Promise<void> {
  updateSSHConfig(server)

  if (password && platform() === 'darwin') {
    spawnSync('pbcopy', [], { input: password })
    setTimeout(() => spawnSync('pbcopy', [], { input: '' }), 30_000)
  }

  // Dùng --folder-uri với user@ip trực tiếp để tránh VS Code resolve hostname qua DNS.
  // "zelda" chỉ có trong ~/.ssh/config, không có trong DNS nên ssh-remote+zelda sẽ fail.
  const portSuffix = server.port !== 22 ? `:${server.port}` : ''
  const remotePath = targetPath && targetPath !== '~' ? targetPath : ''
  const uri = `vscode-remote://ssh-remote+${server.username}@${server.ip}${portSuffix}${remotePath}`

  return new Promise((resolve, reject) => {
    exec(`code --folder-uri "${uri}"`, (err) => {
      if (err)
        reject(new Error('VS Code not found. Please install VS Code and the Remote-SSH extension.'))
      else resolve()
    })
  })
}

function openInTerminal(sshCmd: string, password?: string | null): void {
  const p = platform()
  if (p === 'darwin') {
    if (password) {
      spawnSync('pbcopy', [], { input: password })
      setTimeout(() => spawnSync('pbcopy', [], { input: '' }), 30_000)
    }
    openMacTerminal(sshCmd)
  } else if (p === 'win32') {
    exec(`wt new-tab -- cmd /k "${sshCmd}"`, (err) => {
      if (err) exec(`start cmd /k "${sshCmd}"`)
    })
  }
}

// Dùng AppleScript file thay vì inline -e để tránh shell vỡ quote khi sshCmd có single quotes
function openMacTerminal(sshCmd: string): void {
  const tmp = path.join(os.tmpdir(), `sv_as_${Date.now()}.scpt`)
  const escaped = sshCmd.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
  fs.writeFileSync(tmp, `tell application "Terminal"\nactivate\ndo script "${escaped}"\nend tell`, { mode: 0o600 })
  exec(`osascript '${tmp}'; rm -f '${tmp}'`)
}

function updateSSHConfig(server: Server): void {
  const sshDir = path.join(os.homedir(), '.ssh')
  const configPath = path.join(sshDir, 'config')

  if (!fs.existsSync(sshDir)) fs.mkdirSync(sshDir, { mode: 0o700 })

  // Dùng multi-pattern "Host <name> <ip>" để SSH config match được cả khi
  // connect bằng tên (terminal) lẫn bằng IP trực tiếp (VS Code --folder-uri).
  const lines = [
    `Host ${server.name} ${server.ip}`,
    `  HostName ${server.ip}`,
    `  User ${server.username}`,
    `  Port ${server.port}`,
    `  StrictHostKeyChecking accept-new`,
    `  ServerAliveInterval 30`
  ]
  if (server.auth_type === 'key' && server.key_path) {
    lines.push(`  IdentityFile ${server.key_path}`)
  }
  const entry = lines.join('\n')

  let config = fs.existsSync(configPath) ? fs.readFileSync(configPath, 'utf8') : ''
  const regex = new RegExp(`Host ${escapeRegex(server.name)}[\\s\\S]*?(?=\\nHost |$)`, 'g')
  config = config.replace(regex, '').trim()
  const newConfig = config ? `${config}\n\n${entry}\n` : `${entry}\n`
  fs.writeFileSync(configPath, newConfig, { mode: 0o600 })
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
