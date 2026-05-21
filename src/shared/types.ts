export interface Server {
  id: string
  name: string
  ip: string
  port: number
  username: string
  os: 'linux' | 'windows'
  auth_type: 'password' | 'key'
  key_path?: string
  shell_cmd?: string
  group_name?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface ServerPath {
  id: string
  server_id: string
  label: string
  path: string
  is_default: number
  sort_order: number
  created_at: string
}

export type CreateServerInput = Omit<Server, 'id' | 'created_at' | 'updated_at'>
export type UpdateServerInput = Partial<CreateServerInput>

export type CreatePathInput = Omit<ServerPath, 'id' | 'created_at'>
export type UpdatePathInput = Partial<Pick<ServerPath, 'label' | 'path' | 'sort_order'>>
