import React, { useState, useEffect } from 'react'
import { Box, Text, useInput } from 'ink'
import type { Server, ServerPath } from '../../shared/types'
import * as db from '../../services/db.service'
import * as keychain from '../../services/keychain.service'
import { sshToPath, openVSCode } from '../../services/ssh.service'

interface Props {
  server: Server
  onBack: () => void
  onEdit: () => void
  onAddPath: () => void
}

export default function ServerDetailView({ server, onBack, onEdit, onAddPath }: Props): React.ReactElement {
  const [paths, setPaths] = useState<ServerPath[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [message, setMessage] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<ServerPath | null>(null)

  useEffect(() => {
    refresh()
  }, [])

  function refresh() {
    const ps = db.getPathsByServer(server.id)
    setPaths(ps)
    const defaultIdx = ps.findIndex(p => p.is_default === 1)
    if (defaultIdx >= 0) setSelectedIndex(defaultIdx)
  }

  useInput((input, key) => {
    if (confirmDelete) {
      if (input === 'y' || input === 'Y') {
        db.deletePath(confirmDelete.id)
        setConfirmDelete(null)
        setMessage(`Da xoa "${confirmDelete.label}"`)
        const updated = db.getPathsByServer(server.id)
        setPaths(updated)
        setSelectedIndex(i => Math.min(i, Math.max(0, updated.length - 1)))
      } else if (input === 'n' || input === 'N' || key.escape) {
        setConfirmDelete(null)
      }
      return
    }

    if (key.escape) { onBack(); return }
    if (input === 'e') { onEdit(); return }
    if (key.upArrow) setSelectedIndex(i => Math.max(0, i - 1))
    if (key.downArrow) setSelectedIndex(i => Math.min(paths.length - 1, i + 1))
    if (input === 'a') { onAddPath(); return }
    if (input === 'd' && paths.length > 0) { setConfirmDelete(paths[selectedIndex]); return }
    if (input === 'f' && paths.length > 0) {
      db.setDefaultPath(server.id, paths[selectedIndex].id)
      refresh()
      setMessage('Da dat default path')
      return
    }
    if (input === 's' || key.return) handleSSH(paths[selectedIndex] ?? null)
    if (input === 'v') handleVSCode(paths[selectedIndex] ?? null)
  })

  async function handleSSH(p: ServerPath | null) {
    setMessage('Dang mo SSH terminal...')
    let password: string | null = null
    if (server.auth_type === 'password') {
      password = await keychain.getPassword(server.id)
    }
    sshToPath(server, p?.path ?? '~', password)
    setMessage(
      password
        ? 'SSH đã mở — password copied, dán khi SSH hỏi (⌘V)'
        : 'SSH đã mở trong Terminal'
    )
  }

  async function handleVSCode(p: ServerPath | null) {
    setMessage('Dang mo VS Code...')
    let password: string | null = null
    if (server.auth_type === 'password') {
      password = await keychain.getPassword(server.id)
    }
    try {
      await openVSCode(server, p?.path ?? '~', password)
      setMessage(
        password
          ? 'VS Code da mo — password copied, dan khi VS Code hoi (Cmd+V)'
          : 'VS Code da mo'
      )
    } catch (err) {
      setMessage(`Loi: ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  const COL = { label: 22, path: 32 }
  const SEP = '─'.repeat(62)
  const title = `${server.name} (${server.ip}:${server.port})`

  return (
    <Box flexDirection="column" paddingX={1}>
      <Box marginBottom={1}>
        <Text bold color="cyan">{`══ ${title} ══`}</Text>
      </Box>
      <Box marginBottom={1}>
        <Text color="gray">
          {`${server.username} | ${server.os} | ${server.auth_type}` +
            (server.shell_cmd ? ` | shell: ${server.shell_cmd}` : '') +
            (server.group_name ? ` | ${server.group_name}` : '') +
            (server.notes ? ` | ${server.notes}` : '')}
        </Text>
      </Box>
      <Box>
        <Text color="gray">
          {'  ' + 'LABEL'.padEnd(COL.label) + 'PATH'.padEnd(COL.path) + 'DEFAULT'}
        </Text>
      </Box>
      <Box>
        <Text color="gray">{SEP}</Text>
      </Box>
      {paths.length === 0 ? (
        <Box marginY={1}>
          <Text color="gray">{'  Chua co path. Nhan [a] de them.'}</Text>
        </Box>
      ) : (
        paths.map((p, i) => {
          const sel = i === selectedIndex
          return (
            <Box key={p.id}>
              <Text color={sel ? 'cyan' : undefined} bold={sel}>
                {(sel ? '> ' : '  ') +
                  p.label.padEnd(COL.label) +
                  p.path.padEnd(COL.path) +
                  (p.is_default === 1 ? '[default]' : '')}
              </Text>
            </Box>
          )
        })
      )}
      <Box marginTop={1}>
        <Text color="gray">{SEP}</Text>
      </Box>
      {confirmDelete ? (
        <Box>
          <Text color="red">{`Xoa path "${confirmDelete.label}"? `}</Text>
          <Text color="yellow">{'[y] Xac nhan  [n/Esc] Huy'}</Text>
        </Box>
      ) : (
        <Box>
          <Text color="gray">
            {'[s/Enter] SSH  [v] VSCode  [f] Default  [a] Them  [d] Xoa  [e] Sua  [Esc] Quay lai'}
          </Text>
        </Box>
      )}
      {message ? (
        <Box>
          <Text color="green">{message}</Text>
        </Box>
      ) : null}
    </Box>
  )
}
