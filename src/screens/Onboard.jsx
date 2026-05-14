import { useState } from 'react'
import HexLogo from '../components/HexLogo'
import { setApiKey, getApiKey } from '../lib/storage'
import { estimateCost } from '../lib/claudeTag'

export default function Onboard({ onComplete }) {
  const [key, setKey]       = useState(getApiKey())
  const [show, setShow]     = useState(false)
  const [error, setError]   = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!key.trim().startsWith('sk-ant-')) {
      setError("Doesn't look right — Anthropic keys start with sk-ant-")
      return
    }
    setApiKey(key)
    onComplete()
  }

  return (
    <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center px-6 py-12">
      {/* Logo + wordmark */}
      <div className="flex flex-col items-center gap-3 mb-10">
        <HexLogo size={56} />
        <span className="text-text-primary font-sans font-medium text-xl tracking-tight">
          bkeeper
        </span>
      </div>

      {/* Headline */}
      <h1 className="font-display text-text-primary text-[2rem] text-center leading-tight mb-3">
        Your b-roll,<br />finally organised.
      </h1>
      <p className="text-text-secondary text-sm text-center mb-10 max-w-xs leading-relaxed">
        Paste your Anthropic API key once. It stays in your browser — never sent
        anywhere except Anthropic's API.
      </p>

      <form onSubmit={handleSubmit} className="w-full max-w-sm flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-text-secondary text-[11px] font-mono uppercase tracking-wider">
            Anthropic API Key
          </label>

          <div className="relative">
            <input
              type={show ? 'text' : 'password'}
              value={key}
              onChange={e => { setKey(e.target.value); setError('') }}
              placeholder="sk-ant-…"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="w-full h-[52px] bg-bg-surface border border-border-dim rounded-[10px] px-4 pr-16
                         text-text-primary text-sm placeholder:text-text-disabled
                         focus:outline-none focus:border-accent transition-colors"
            />
            <button
              type="button"
              onClick={() => setShow(v => !v)}
              className="absolute right-0 top-0 h-full w-14 flex items-center justify-center
                         text-text-secondary text-[11px] font-mono uppercase tracking-wider
                         hover:text-text-primary transition-colors"
              aria-label={show ? 'Hide key' : 'Show key'}
            >
              {show ? 'hide' : 'show'}
            </button>
          </div>

          {error && <p className="text-skip-red text-xs">{error}</p>}
        </div>

        {/* Cost estimate */}
        <p className="text-text-secondary text-xs text-center">
          ~200 photos ≈ $0.30 ·{' '}
          <a
            href="https://console.anthropic.com/keys"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-text-primary transition-colors"
          >
            Get your key →
          </a>
        </p>

        <button
          type="submit"
          disabled={!key.trim()}
          className="h-[52px] w-full bg-accent text-bg-base font-sans font-medium text-base
                     rounded-[10px] disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
        >
          Connect Google Photos →
        </button>
      </form>
    </div>
  )
}
