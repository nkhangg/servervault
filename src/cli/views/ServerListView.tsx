import React, { useState, useEffect, useMemo } from 'react'
import { Box, Text, useInput, useApp } from 'ink'
import TextInput from 'ink-text-input'
import type { Server } from '../../shared/types'
import * as db from '../../services/db.service'

interface Props {
  onSelect: (server: Server) => void
  onAdd: () => void
  onEdit: (server: Server) => void
}

export default function ServerListView({ onSelect, onAdd, onEdit }: Props): React.ReactElement {
  const { exit } = useApp()
  const [servers, setServers] = useState<Server[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [confirmDelete, setConfirmDelete] = useState<Server | null>(null)
  const [message, setMessage] = useState('')
  const [searching, setSearching] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    setServers(db.getAllServers())
  }, [])

  const filtered = useMemo(() => {
    if (!query.trim()) return servers
    const q = query.toLowerCase()
    return servers.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.ip.toLowerCase().includes(q) ||
      (s.group_name ?? '').toLowerCase().includes(q) ||
      (s.notes ?? '').toLowerCase().includes(q)
    )
  }, [servers, query])

  // Reset selection khi filtered list thay đổi
  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  useInput((input, key) => {
    if (searching) {
      if (key.escape) {
        setSearching(false)
        setQuery('')
      }
      if (key.upArrow) setSelectedIndex(i => Math.max(0, i - 1))
      if (key.downArrow) setSelectedIndex(i => Math.min(filtered.length - 1, i + 1))
      if (key.return && filtered.length > 0) {
        setSearching(false)
        setQuery('')
        onSelect(filtered[selectedIndex])
      }
      return
    }

    if (confirmDelete) {
      if (input === 'y' || input === 'Y') {
        db.deleteServer(confirmDelete.id)
        const updated = db.getAllServers()
        setServers(updated)
        setMessage(`Da xoa "${confirmDelete.name}"`)
        setConfirmDelete(null)
        setSelectedIndex(i => Math.min(i, Math.max(0, updated.length - 1)))
      } else if (input === 'n' || input === 'N' || key.escape) {
        setConfirmDelete(null)
      }
      return
    }

    if (input === '/') { setSearching(true); setMessage(''); return }
    if (key.upArrow) setSelectedIndex(i => Math.max(0, i - 1))
    if (key.downArrow) setSelectedIndex(i => Math.min(filtered.length - 1, i + 1))
    if (key.return && filtered.length > 0) onSelect(filtered[selectedIndex])
    if (input === 'a') onAdd()
    if (input === 'e' && filtered.length > 0) onEdit(filtered[selectedIndex])
    if (input === 'd' && filtered.length > 0) {
      setConfirmDelete(filtered[selectedIndex])
      setMessage('')
    }
    if (input === 'q' || (key.ctrl && input === 'c')) exit()
    if (input === 'r') {
      setServers(db.getAllServers())
      setMessage('Da lam moi danh sach')
    }
  })

  const COL = { name: 22, ip: 18, user: 14, port: 6 }
  const SEP = '─'.repeat(64)

  return (
    <Box flexDirection="column" paddingX={1}>
      <Box marginBottom={1}>
        <Text bold color="cyan">{'══════ ServerVault ══════'}</Text>
      </Box>
      <Box>
        <Text color="gray">
          {'  ' + 'NAME'.padEnd(COL.name) + 'IP'.padEnd(COL.ip) + 'USER'.padEnd(COL.user) + 'PORT'.padEnd(COL.port) + 'OS'}
        </Text>
      </Box>
      <Box>
        <Text color="gray">{SEP}</Text>
      </Box>
      {filtered.length === 0 ? (
        <Box marginY={1}>
          <Text color="gray">
            {servers.length === 0 ? '  Chua co server. Nhan [a] de them.' : '  Khong tim thay server.'}
          </Text>
        </Box>
      ) : (
        filtered.map((server, i) => {
          const sel = i === selectedIndex
          return (
            <Box key={server.id}>
              <Text color={sel ? 'cyan' : undefined} bold={sel}>
                {(sel ? '> ' : '  ') +
                  server.name.padEnd(COL.name) +
                  server.ip.padEnd(COL.ip) +
                  server.username.padEnd(COL.user) +
                  String(server.port).padEnd(COL.port) +
                  server.os +
                  (server.shell_cmd ? ` {${server.shell_cmd}}` : '') +
                  (server.group_name ? ` [${server.group_name}]` : '')}
              </Text>
            </Box>
          )
        })
      )}
      <Box marginTop={1}>
        <Text color="gray">{SEP}</Text>
      </Box>
      {searching ? (
        <Box>
          <Text color="yellow">{'/ '}</Text>
          <TextInput
            value={query}
            onChange={setQuery}
            onSubmit={() => {
              if (filtered.length > 0) {
                setSearching(false)
                setQuery('')
                onSelect(filtered[selectedIndex])
              }
            }}
            placeholder="Tim theo ten, IP, group..."
          />
          <Text color="gray">{`  (${filtered.length}/${servers.length})  [Esc] Huy`}</Text>
        </Box>
      ) : confirmDelete ? (
        <Box>
          <Text color="red">{`Xoa "${confirmDelete.name}"? `}</Text>
          <Text color="yellow">{'[y] Xac nhan  [n/Esc] Huy'}</Text>
        </Box>
      ) : (
        <Box>
          <Text color="gray">
            {'[↑↓] Di chuyen  [Enter] Chi tiet  [/] Tim  [a] Them  [e] Sua  [d] Xoa  [r] Lam moi  [q] Thoat'}
          </Text>
        </Box>
      )}
      {!searching && message ? (
        <Box>
          <Text color="green">{message}</Text>
        </Box>
      ) : null}
    </Box>
  )
}
