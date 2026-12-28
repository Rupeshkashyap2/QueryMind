import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import Login from '../pages/Login'
import { clearToken, errorMessage, getAuthStatus, getToken, SIGNED_OUT } from '../services/api'
import { muted, secondary } from './ui/styles'

const AuthContext = createContext({ signOut: null })

// Shows the app only when no login is needed or you have signed in.
// This is for convenience: the backend is what actually protects the data.
export default function AuthGate({ children }) {
  const [state, setState] = useState('checking') // checking, login, open, offline
  const [required, setRequired] = useState(false)
  const [message, setMessage] = useState('')

  const check = useCallback(
    () =>
      getAuthStatus()
        .then(({ data }) => {
          setRequired(data.login_required)
          setState(data.login_required && !getToken() ? 'login' : 'open')
        })
        .catch((error) => {
          setMessage(errorMessage(error))
          setState('offline')
        }),
    [],
  )

  useEffect(() => {
    check()
    const signedOut = () => setState('login')
    window.addEventListener(SIGNED_OUT, signedOut)
    return () => window.removeEventListener(SIGNED_OUT, signedOut)
  }, [check])

  function signOut() {
    clearToken()
    setState('login')
  }

  if (state === 'login') return <Login onSignedIn={() => setState('open')} />

  if (state !== 'open') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-zinc-50 p-6 text-center dark:bg-zinc-950 dark:text-zinc-100">
        <p className={`text-sm ${muted}`}>{state === 'checking' ? 'Loading... A sleeping server can take about a minute to wake up.' : message}</p>
        {state === 'offline' && <button type="button" onClick={check} className={secondary}>Try again</button>}
      </div>
    )
  }

  return <AuthContext.Provider value={{ signOut: required ? signOut : null }}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
