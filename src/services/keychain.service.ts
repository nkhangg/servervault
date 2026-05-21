import { spawnSync } from 'child_process'
import { platform } from 'os'

const SERVICE = 'ServerVault'
const isMac = platform() === 'darwin'

// macOS: dùng `security` CLI (built-in) thay keytar — không bao giờ hỏi system password
// Windows: dùng keytar
export async function savePassword(serverId: string, password: string): Promise<void> {
  if (isMac) {
    // -U: update nếu đã tồn tại, -T "": cho phép mọi app đọc không cần prompt
    spawnSync('security', ['add-generic-password', '-U', '-s', SERVICE, '-a', serverId, '-w', password, '-T', ''])
  } else {
    const keytar = await import('keytar')
    await keytar.default.setPassword(SERVICE, serverId, password)
  }
}

export async function getPassword(serverId: string): Promise<string | null> {
  if (isMac) {
    const r = spawnSync('security', ['find-generic-password', '-s', SERVICE, '-a', serverId, '-w'], { encoding: 'utf8' })
    if (r.status !== 0) return null
    return r.stdout.trim() || null
  } else {
    const keytar = await import('keytar')
    return keytar.default.getPassword(SERVICE, serverId)
  }
}

export async function deletePassword(serverId: string): Promise<void> {
  if (isMac) {
    spawnSync('security', ['delete-generic-password', '-s', SERVICE, '-a', serverId])
  } else {
    const keytar = await import('keytar')
    await keytar.default.deletePassword(SERVICE, serverId)
  }
}
