import { useState, useEffect } from 'react'
import HexLogo from '../components/HexLogo'

export default function Connect({ onConnect }) {
  const [loading, setLoading] = useState(false)
  const [gisReady, setGisReady] = useState(false)
  const [error, setError] = useState('')

  // GIS loads asynchronously via the <script> tag in index.html
  useEffect(() => {
    const id = setInterval(() => {
      if (window.google?.accounts?.oauth2) {
        setGisReady(true)
        clearInterval(id)
      }
    }, 100)
    return () => clearInterval(id)
  }, [])

  function handleConnect() {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (!clientId) {
      setError('VITE_GOOGLE_CLIENT_ID is not set. Add it to your .env file.')
      return
    }
    if (!gisReady) {
      setError('Google sign-in is still loading — please wait a moment.')
      return
    }

    setLoading(true)
    setError('')

    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'https://www.googleapis.com/auth/photoslibrary.readonly',
      callback: response => {
        setLoading(false)
        if (response.error) {
          setError('Sign-in was cancelled or failed. Please try again.')
          return
        }
        onConnect(response.access_token)
      },
    })

    tokenClient.requestAccessToken()
  }

  return (
    <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center px-6 py-12">
      <div className="flex flex-col items-center gap-3 mb-12">
        <HexLogo size={48} />
        <span className="text-text-primary font-sans font-medium text-xl tracking-tight">
          bkeeper
        </span>
      </div>

      <div className="w-full max-w-sm flex flex-col gap-6 text-center">
        <div>
          <h1 className="font-display text-text-primary text-2xl mb-3">
            Connect your library
          </h1>
          <p className="text-text-secondary text-sm leading-relaxed">
            bkeeper needs{' '}
            <span className="text-text-primary">read-only access</span> to your
            Google Photos. Nothing is ever modified, uploaded, or stored on any
            server.
          </p>
        </div>

        <div className="flex flex-col items-center gap-3">
          <button
            onClick={handleConnect}
            disabled={loading || !gisReady}
            className="h-[52px] w-full bg-accent text-bg-base font-sans font-medium text-base
                       rounded-[10px] disabled:opacity-40 disabled:cursor-not-allowed
                       transition-opacity flex items-center justify-center gap-2"
          >
            {loading ? 'Connecting…' : 'Sign in with Google'}
          </button>

          {!gisReady && !loading && (
            <p className="text-text-disabled text-xs">Loading Google sign-in…</p>
          )}

          {error && <p className="text-skip-red text-xs">{error}</p>}
        </div>

        <p className="text-text-disabled text-xs leading-relaxed">
          Scope requested: <code className="font-mono text-[10px]">photoslibrary.readonly</code>
          <br />
          Your access token lives in this browser tab only — never in localStorage.
        </p>
      </div>
    </div>
  )
}
