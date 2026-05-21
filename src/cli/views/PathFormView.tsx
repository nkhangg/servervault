import React, { useState } from 'react'
import { Box, Text, useInput } from 'ink'
import TextInput from 'ink-text-input'
import type { Server } from '../../shared/types'
import * as db from '../../services/db.service'

interface Props {
  server: Server
  onDone: () => void
  onCancel: () => void
}

type FieldKey = 'label' | 'path' | 'is_default'

const LABELS: Record<FieldKey, string> = {
  label: 'Label (vd: web-root)',
  path: 'Path tren server (vd: /var/www/html)',
  is_default: 'Dat lam default path?',
}

export default function PathFormView({ server, onDone, onCancel }: Props): React.ReactElement {
  const [step, setStep] = useState(0)
  const [label, setLabel] = useState('')
  const [pathValue, setPathValue] = useState('')
  const [error, setError] = useState('')

  const fields: FieldKey[] = ['label', 'path', 'is_default']
  const currentField = fields[step]

  function handleLabelSubmit() {
    if (!label.trim()) { setError('Label khong duoc de trong'); return }
    setError('')
    setStep(1)
  }

  function handlePathSubmit() {
    if (!pathValue.trim()) { setError('Path khong duoc de trong'); return }
    setError('')
    setStep(2)
  }

  function save(makeDefault: boolean) {
    const existingCount = db.getPathsByServer(server.id).length
    const newPath = db.createPath({
      server_id: server.id,
      label: label.trim(),
      path: pathValue.trim(),
      is_default: makeDefault ? 1 : 0,
      sort_order: existingCount,
    })
    if (makeDefault) {
      db.setDefaultPath(server.id, newPath.id)
    }
    onDone()
  }

  useInput((input, key) => {
    if (key.escape) {
      if (step === 0) onCancel()
      else setStep(s => s - 1)
      setError('')
      return
    }
    // Handle is_default field (toggle, not TextInput)
    if (currentField === 'is_default') {
      if (input === 'y' || input === 'Y') save(true)
      if (input === 'n' || input === 'N' || key.return) save(false)
    }
  })

  return (
    <Box flexDirection="column" paddingX={1}>
      <Box marginBottom={1}>
        <Text bold color="cyan">{`══ Them Path cho "${server.name}" ══`}</Text>
      </Box>
      {step > 0 ? (
        <Box>
          <Text color="gray">{'Label: '}</Text>
          <Text color="green">{label}</Text>
        </Box>
      ) : null}
      {step > 1 ? (
        <Box>
          <Text color="gray">{'Path: '}</Text>
          <Text color="green">{pathValue}</Text>
        </Box>
      ) : null}
      <Box marginY={1}>
        <Text color="yellow">{`${LABELS[currentField]}: `}</Text>
        {currentField === 'label' ? (
          <TextInput
            value={label}
            onChange={(v: string) => { setLabel(v); setError('') }}
            onSubmit={handleLabelSubmit}
          />
        ) : currentField === 'path' ? (
          <TextInput
            value={pathValue}
            onChange={(v: string) => { setPathValue(v); setError('') }}
            onSubmit={handlePathSubmit}
          />
        ) : (
          <Text color="cyan">{'[y] Co  [n/Enter] Khong'}</Text>
        )}
      </Box>
      {error ? (
        <Box>
          <Text color="red">{`! ${error}`}</Text>
        </Box>
      ) : null}
      <Box marginTop={1}>
        <Text color="gray">
          {currentField === 'is_default'
            ? '[y] Co  [n] Khong  [Esc] Quay lai'
            : '[Enter] Tiep  [Esc] Quay lai'}
        </Text>
      </Box>
    </Box>
  )
}
