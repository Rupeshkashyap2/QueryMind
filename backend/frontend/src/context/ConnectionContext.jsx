import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { errorMessage, getTables } from '../services/api'

const ConnectionContext = createContext(null)

export function ConnectionProvider({ children }) {
  const [state, setState] = useState({ status: 'checking', tables: [], message: '' })

  // Asks the backend whether a database is connected.
  const refresh = useCallback(
    () =>
      getTables()
        .then(({ data }) => setState({ status: 'connected', tables: data.tables, message: '' }))
        .catch((error) =>
          setState({ status: 'disconnected', tables: [], message: errorMessage(error) }),
        ),
    [],
  )

  useEffect(() => {
    refresh()
  }, [refresh])

  return (
    <ConnectionContext.Provider value={{ ...state, refresh }}>
      {children}
    </ConnectionContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useConnection = () => useContext(ConnectionContext)
