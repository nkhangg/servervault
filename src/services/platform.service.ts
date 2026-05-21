import { platform } from 'os'

export type AppPlatform = 'mac' | 'windows' | 'linux'

export function getPlatform(): AppPlatform {
  const p = platform()
  if (p === 'darwin') return 'mac'
  if (p === 'win32') return 'windows'
  return 'linux'
}

export const isMac = (): boolean => platform() === 'darwin'
export const isWindows = (): boolean => platform() === 'win32'
