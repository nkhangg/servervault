import React, { useState } from 'react'
import type { Server } from '../shared/types'
import ServerListView from './views/ServerListView'
import ServerDetailView from './views/ServerDetailView'
import ServerFormView from './views/ServerFormView'
import PathFormView from './views/PathFormView'

type View =
  | { name: 'server-list' }
  | { name: 'server-detail'; server: Server }
  | { name: 'add-server' }
  | { name: 'edit-server'; server: Server; from: 'list' | 'detail' }
  | { name: 'add-path'; server: Server }

export default function App(): React.ReactElement | null {
  const [view, setView] = useState<View>({ name: 'server-list' })

  if (view.name === 'server-list') {
    return (
      <ServerListView
        onSelect={(server: Server) => setView({ name: 'server-detail', server })}
        onAdd={() => setView({ name: 'add-server' })}
        onEdit={(server: Server) => setView({ name: 'edit-server', server, from: 'list' })}
      />
    )
  }

  if (view.name === 'server-detail') {
    return (
      <ServerDetailView
        server={view.server}
        onBack={() => setView({ name: 'server-list' })}
        onEdit={() => setView({ name: 'edit-server', server: view.server, from: 'detail' })}
        onAddPath={() => setView({ name: 'add-path', server: view.server })}
      />
    )
  }

  if (view.name === 'add-server') {
    return (
      <ServerFormView
        onDone={() => setView({ name: 'server-list' })}
        onCancel={() => setView({ name: 'server-list' })}
      />
    )
  }

  if (view.name === 'edit-server') {
    const onBack = view.from === 'detail'
      ? () => setView({ name: 'server-detail', server: view.server })
      : () => setView({ name: 'server-list' })
    return (
      <ServerFormView
        server={view.server}
        onDone={onBack}
        onCancel={onBack}
      />
    )
  }

  if (view.name === 'add-path') {
    return (
      <PathFormView
        server={view.server}
        onDone={() => setView({ name: 'server-detail', server: view.server })}
        onCancel={() => setView({ name: 'server-detail', server: view.server })}
      />
    )
  }

  return null
}
