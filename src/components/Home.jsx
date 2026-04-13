import React, { useState } from 'react'
import { Screen, Stack, Title, Subtitle, Input, Btn, Card, Label, Toast } from './UI.jsx'
import { createLobby, joinLobby, generateCode } from '../game.js'
import { stopAllMusic } from '../audio.js'

export default function Home({ onEnterLobby }) {
  const [tab, setTab]           = useState('create')  // 'create' | 'join'
  const [name, setName]         = useState('')
  const [code, setCode]         = useState('')
  const [numTeams, setNumTeams] = useState(2)
  const [timer, setTimer]       = useState(60)
  const [wordsEach, setWords]   = useState(3)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  async function handleCreate() {
    if (!name.trim()) return setError('Voer je naam in')
    setLoading(true)
    try {
      const lobbyCode = generateCode()
      await createLobby(lobbyCode, name.trim(), { numTeams, timer, wordsEach })
      onEnterLobby({ code: lobbyCode, playerName: name.trim(), isHost: true })
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleJoin() {
    if (!name.trim()) return setError('Voer je naam in')
    if (!code.trim()) return setError('Voer een lobby code in')
    setLoading(true)
    try {
      await joinLobby(code.trim().toUpperCase(), name.trim())
      onEnterLobby({ code: code.trim().toUpperCase(), playerName: name.trim(), isHost: false })
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Screen>
      {/* Header */}
      <div style={{ paddingTop: 40, marginBottom: 36 }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>🍳</div>
        <Title>Pannetje Pannetje</Title>
        <Subtitle style={{ marginTop: 6 }}>
          Het partyspel met omschrijven, uitbeelden, één woord en één geluid.
        </Subtitle>
      </div>

      {/* Tab switcher */}
      <div style={{
        display: 'flex', gap: 0, marginBottom: 24,
        background: 'var(--surface)', borderRadius: 10, padding: 3,
        border: '1px solid var(--border)',
      }}>
        {['create', 'join'].map(t => (
          <button key={t} onClick={() => { setTab(t); setError('') }} style={{
            flex: 1, padding: '9px', borderRadius: 8, border: 'none',
            background: tab === t ? 'var(--surface2)' : 'transparent',
            color: tab === t ? 'var(--text)' : 'var(--text-muted)',
            fontWeight: tab === t ? 700 : 500, fontSize: 14, cursor: 'pointer',
            transition: 'all 0.15s',
          }}>
            {t === 'create' ? 'Nieuw spel' : 'Joinen'}
          </button>
        ))}
      </div>

      <Stack gap={14}>
        <div>
          <Label style={{ marginBottom: 7 }}>Jouw naam</Label>
          <Input
            value={name}
            onChange={v => { setName(v); setError('') }}
            placeholder="Bijv. Sanne"
            autoFocus
            onKeyDown={e => e.key === 'Enter' && (tab === 'create' ? handleCreate() : handleJoin())}
          />
        </div>

        {tab === 'join' && (
          <div>
            <Label style={{ marginBottom: 7 }}>Lobby code</Label>
            <Input
              value={code}
              onChange={v => { setCode(v.toUpperCase()); setError('') }}
              placeholder="Bijv. AB3XZ"
              style={{ textTransform: 'uppercase', letterSpacing: 3, fontWeight: 700 }}
              onKeyDown={e => e.key === 'Enter' && handleJoin()}
            />
          </div>
        )}

        {tab === 'create' && (
          <Card>
            <Stack gap={16}>
              <div>
                <Label style={{ marginBottom: 9 }}>Aantal teams</Label>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[2, 3, 4].map(n => (
                    <OptionBtn key={n} selected={numTeams === n} onClick={() => setNumTeams(n)} label={`${n} teams`} />
                  ))}
                </div>
              </div>

              <div>
                <Label style={{ marginBottom: 9 }}>Timer per beurt</Label>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[30, 45, 60].map(n => (
                    <OptionBtn key={n} selected={timer === n} onClick={() => setTimer(n)} label={`${n}s`} />
                  ))}
                </div>
              </div>

              <div>
                <Label style={{ marginBottom: 9 }}>Woorden per speler</Label>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[2, 3, 4, 5].map(n => (
                    <OptionBtn key={n} selected={wordsEach === n} onClick={() => setWords(n)} label={String(n)} />
                  ))}
                </div>
              </div>
            </Stack>
          </Card>
        )}

        {error && (
          <p style={{ fontSize: 13, color: 'var(--red)', textAlign: 'center' }}>{error}</p>
        )}

        <Btn
          onClick={tab === 'create' ? handleCreate : handleJoin}
          full variant="primary" size="lg" loading={loading}
          disabled={!name.trim() || (tab === 'join' && !code.trim())}
          style={{ marginTop: 4 }}
        >
          {tab === 'create' ? 'Spel aanmaken →' : 'Joinen →'}
        </Btn>
      </Stack>
    </Screen>
  )
}

function OptionBtn({ selected, onClick, label }) {
  return (
    <button onClick={onClick} style={{
      flex: 1, padding: '9px 4px', borderRadius: 8, cursor: 'pointer',
      border: selected ? '1px solid rgba(255,255,255,0.25)' : '1px solid var(--border)',
      background: selected ? 'var(--surface)' : 'transparent',
      color: selected ? 'var(--text)' : 'var(--text-muted)',
      fontWeight: selected ? 700 : 500, fontSize: 13,
      transition: 'all 0.15s',
    }}>
      {label}
    </button>
  )
}
