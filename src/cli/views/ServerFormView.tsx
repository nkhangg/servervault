import React, { useState } from 'react'
import { Box, Text, useInput } from 'ink'
import TextInput from 'ink-text-input'
import type { Server, CreateServerInput } from '../../shared/types'
import * as db from '../../services/db.service'
import * as keychain from '../../services/keychain.service'

interface Props {
  server?: Server
  onDone: () => void
  onCancel: () => void
}

type FieldKey = 'name' | 'ip' | 'port' | 'username' | 'auth_type' | 'password' | 'key_path' | 'shell_cmd' | 'group' | 'notes'

const ALL_FIELDS: FieldKey[] = ['name', 'ip', 'port', 'username', 'auth_type', 'password', 'key_path', 'shell_cmd', 'group', 'notes']

const LABELS: Record<FieldKey, string> = {
  name: 'Ten server',
  ip: 'IP / Hostname',
  port: 'Port SSH',
  username: 'Username',
  auth_type: 'Xac thuc',
  password: 'Password (luu Keychain)',
  key_path: 'Duong dan SSH key (~/.ssh/id_rsa)',
  shell_cmd: 'Lenh khoi dong (vd: fish  hoac  clear => fish) [Enter de bo qua]',
  group: 'Nhom (tuy chon)',
  notes: 'Ghi chu (tuy chon)',
}

const LABELS_EDIT: Partial<Record<FieldKey, string>> = {
  password: 'Password moi (Enter de giu nguyen)',
}

interface FormValues {
  name: string
  ip: string
  port: string
  username: string
  auth_type: 'password' | 'key'
  password: string
  key_path: string
  shell_cmd: string
  group: string
  notes: string
}

function getVisibleFields(authType: 'password' | 'key'): FieldKey[] {
  return ALL_FIELDS.filter(f => {
    if (f === 'password') return authType === 'password'
    if (f === 'key_path') return authType === 'key'
    return true
  })
}

export default function ServerFormView({ server, onDone, onCancel }: Props): React.ReactElement {
  const isEdit = !!server
  const [step, setStep] = useState(0)
  const [values, setValues] = useState<FormValues>({
    name: server?.name ?? '',
    ip: server?.ip ?? '',
    port: String(server?.port ?? 22),
    username: server?.username ?? '',
    auth_type: server?.auth_type ?? 'password',
    password: '',
    key_path: server?.key_path ?? '',
    shell_cmd: server?.shell_cmd ?? '',
    group: server?.group_name ?? '',
    notes: server?.notes ?? '',
  })
  const [error, setError] = useState('')

  const fields = getVisibleFields(values.auth_type)
  const currentField = fields[step]
  const isLastStep = step === fields.length - 1

  function handleChange(value: string) {
    setValues(prev => ({ ...prev, [currentField]: value }))
    setError('')
  }

  function validate(): boolean {
    if (currentField === 'name' && !values.name.trim()) { setError('Ten khong duoc de trong'); return false }
    if (currentField === 'ip' && !values.ip.trim()) { setError('IP/Hostname khong duoc de trong'); return false }
    if (currentField === 'port') {
      const p = parseInt(values.port)
      if (isNaN(p) || p < 1 || p > 65535) { setError('Port khong hop le (1-65535)'); return false }
    }
    if (currentField === 'username' && !values.username.trim()) { setError('Username khong duoc de trong'); return false }
    return true
  }

  function handleSubmit() {
    if (!validate()) return
    if (!isLastStep) {
      setStep(s => s + 1)
    } else {
      doSave()
    }
  }

  async function doSave() {
    const input: CreateServerInput = {
      name: values.name.trim(),
      ip: values.ip.trim(),
      port: parseInt(values.port) || 22,
      username: values.username.trim(),
      os: 'linux',
      auth_type: values.auth_type,
      key_path: values.key_path.trim() || undefined,
      shell_cmd: values.shell_cmd.trim() || undefined,
      group_name: values.group.trim() || undefined,
      notes: values.notes.trim() || undefined,
    }
    let savedServer: Server
    if (isEdit && server) {
      savedServer = db.updateServer(server.id, input)
    } else {
      savedServer = db.createServer(input)
    }
    if (values.auth_type === 'password' && values.password.trim()) {
      await keychain.savePassword(savedServer.id, values.password.trim())
    }
    onDone()
  }

  // Handle special keys (escape, and auth_type toggle)
  useInput((input, key) => {
    if (key.escape) {
      if (step === 0) onCancel()
      else setStep(s => s - 1)
      setError('')
      return
    }
    // auth_type field is a toggle, not a TextInput
    if (currentField === 'auth_type') {
      if (input === 'p') {
        setValues(prev => ({ ...prev, auth_type: 'password' }))
        setStep(s => s + 1)
      } else if (input === 'k') {
        setValues(prev => ({ ...prev, auth_type: 'key' }))
        setStep(s => s + 1)
      } else if (key.return) {
        setStep(s => s + 1)
      }
    }
  })

  const completedFields = fields.slice(0, step)

  return (
    <Box flexDirection="column" paddingX={1}>
      <Box marginBottom={1}>
        <Text bold color="cyan">
          {`══ ${isEdit ? 'Sua Server' : 'Them Server'} (${step + 1}/${fields.length}) ══`}
        </Text>
      </Box>
      {completedFields.map(f => (
        <Box key={f}>
          <Text color="gray">{`${LABELS[f]}: `}</Text>
          <Text color="green">
            {f === 'password'
              ? '••••••'
              : f === 'auth_type'
              ? values.auth_type
              : values[f as keyof FormValues] || '(trong)'}
          </Text>
        </Box>
      ))}
      <Box marginY={1}>
        <Text color="yellow">{`${(isEdit && LABELS_EDIT[currentField]) || LABELS[currentField]}: `}</Text>
        {currentField === 'auth_type' ? (
          <Text color="cyan">
            {values.auth_type === 'password'
              ? '[p] password ●  [k] key'
              : '[p] password  [k] key ●'}
          </Text>
        ) : (
          <TextInput
            value={values[currentField as keyof FormValues]}
            onChange={handleChange}
            onSubmit={handleSubmit}
            mask={currentField === 'password' ? '*' : undefined}
            placeholder={currentField === 'port' ? '22' : undefined}
          />
        )}
      </Box>
      {error ? (
        <Box>
          <Text color="red">{`! ${error}`}</Text>
        </Box>
      ) : null}
      <Box marginTop={1}>
        <Text color="gray">
          {currentField === 'auth_type'
            ? '[p] Password  [k] Key  [Enter] Giu nguyen  [Esc] Quay lai'
            : currentField === 'password' && isEdit
            ? '[Enter] Giu nguyen / bo qua  [Esc] Quay lai'
            : `[Enter] ${isLastStep ? 'Luu' : 'Tiep theo'}  [Esc] Quay lai`}
        </Text>
      </Box>
    </Box>
  )
}
