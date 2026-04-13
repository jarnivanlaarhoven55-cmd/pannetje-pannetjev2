import React, { useEffect, useState, useRef } from 'react'
import { Screen, Stack, Title, Subtitle, Label, Card, Input, Btn, Chip, Divider, Toast } from './UI.jsx'
import { subscribeLobby, addWordToPlayer, startAddingWords, startGame } from '../game.js'
import { TEAM_COLORS, TEAM_NAMES, shuffle } from '../game.js'

export default function Lobby({ code, playerName, isHost, onGameStart }) {
  const [lobby, setLobby]     = useState(null)
  const [wordInput, setWord]  = useState('')
  const [toast, setToast]     = useState('')
  const [loading, setLoading] = useState(false)
  const inputRef              = useRef(null)

  useEffect(() => subscribeLobby(code, data => {
    if (!data) return
    setLobby(data)
    // If game started, bubble up
    if (data.status === 'playing' && data.game) {
      onGameStart(data)
    }
  }), [code])

  if (!lobby) return <Screen><Subtitle>Laden...</Subtitle></Screen>

  const players      = Object.values(lobby.players || {})
  const settings     = lobby.settings || {}
  const myWords      = lobby.players?.[playerName]?.words
    ? Object.values(lobby.players[playerName].words)
    : []
  const wordsEach    = settings.wordsEach || 3
  const wordsLeft    = wordsEach - myWords.length
  const isAddingWords = lobby.status === 'adding_words'

  // All words from all players
  const allWords = players.flatMap(p =>
    p.words ? Object.values(p.words) : []
  )
  const totalExpected = players.length * wordsEach
  const allDone       = allWords.length >= totalExpected

  async function submitWord() {
    const w = wordInput.trim()
    if (!w || wordsLeft <= 0) return
    setWord('')
    await addWordToPlayer(code, playerName, w)
    showToast('Toegevoegd! 👍')
    inputRef.current?.focus()
  }

  async function handleStartWords() {
    setLoading(true)
    await startAddingWords(code)
    setLoading(false)
  }

  async function handleStartGame() {
    setLoading(true)
    // Build teams from player list
    const shuffledPlayers = shuffle(players.map(p => p.name))
    const numTeams = settings.numTeams || 2
    const teams = Array.from({ length: numTeams }, () => [])
    shuffledPlayers.forEach((name, i) => teams[i % numTeams].push(name))
    await startGame(code, allWords, teams)
    setLoading(false)
  }

  function showToast(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 2000)
  }

  function copyCode() {
    navigator.clipboard?.writeText(code).catch(() => {})
    showToast('Code gekopieerd!')
  }

  return (
    <Screen>
      <Toast message={toast} type="success" />

      {/* Code header */}
      <div style={{ marginBottom: 28, paddingTop: 16 }}>
        <Label style={{ marginBottom: 6 }}>Lobby code</Label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            fontSize: 34, fontWeight: 900, letterSpacing: 4,
            color: 'var(--text)',
          }}>
            {code}
          </div>
          <Btn onClick={copyCode} variant="ghost" size="sm">Kopieer</Btn>
        </div>
        <Subtitle style={{ marginTop: 4 }}>Deel deze code met je vrienden</Subtitle>
      </div>

      {/* Players */}
      <Card style={{ marginBottom: 16 }}>
        <Label style={{ marginBottom: 10 }}>Spelers ({players.length})</Label>
        <Stack gap={6}>
          {players.map((p, i) => {
            const pWords = p.words ? Object.values(p.words) : []
            const done   = pWords.length >= wordsEach
            return (
              <div key={p.name} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '9px 12px', borderRadius: 8,
                background: p.name === playerName ? 'var(--surface2)' : 'transparent',
              }}>
                <span style={{ fontSize: 14, fontWeight: p.name === playerName ? 700 : 400 }}>
                  {p.name === playerName ? '→ ' : ''}{p.name}
                  {p.name === lobby.host ? <span style={{ color: 'var(--text-muted)', fontSize: 11, marginLeft: 5 }}>host</span> : ''}
                </span>
                {isAddingWords && (
                  <span style={{ fontSize: 12, color: done ? 'var(--green)' : 'var(--text-muted)' }}>
                    {done ? '✓ klaar' : `${pWords.length}/${wordsEach}`}
                  </span>
                )}
              </div>
            )
          })}
        </Stack>
      </Card>

      {/* Settings summary (host only) */}
      {lobby.status === 'lobby' && (
        <Card style={{ marginBottom: 20 }}>
          <Label style={{ marginBottom: 8 }}>Instellingen</Label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Chip>{settings.numTeams || 2} teams</Chip>
            <Chip>{settings.timer || 60}s timer</Chip>
            <Chip>{settings.wordsEach || 3} woorden p.p.</Chip>
          </div>
        </Card>
      )}

      {/* Word input */}
      {isAddingWords && wordsLeft > 0 && (
        <Card style={{ marginBottom: 20 }}>
          <Label style={{ marginBottom: 4 }}>Jouw woorden</Label>
          <Subtitle style={{ marginBottom: 12 }}>
            Nog {wordsLeft} {wordsLeft === 1 ? 'woord' : 'woorden'} toe te voegen
          </Subtitle>

          <div style={{ display: 'flex', gap: 8, marginBottom: myWords.length ? 14 : 0 }}>
            <Input
              inputRef={inputRef}
              value={wordInput}
              onChange={v => setWord(v)}
              placeholder="Een naam, begrip of ding..."
              onKeyDown={e => e.key === 'Enter' && submitWord()}
              autoFocus
              style={{ flex: 1 }}
            />
            <Btn onClick={submitWord} variant="primary" disabled={!wordInput.trim()} size="md">+</Btn>
          </div>

          {myWords.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {myWords.map((w, i) => <Chip key={i} color="var(--green)">{w}</Chip>)}
            </div>
          )}
        </Card>
      )}

      {isAddingWords && wordsLeft === 0 && (
        <Card style={{ marginBottom: 20, background: 'var(--green-dim)', border: '1px solid rgba(34,197,94,0.2)' }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ fontSize: 20 }}>✅</span>
            <div>
              <p style={{ fontWeight: 700, fontSize: 14, color: 'var(--green)' }}>Jij bent klaar!</p>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>Wacht tot iedereen klaar is...</p>
            </div>
          </div>
        </Card>
      )}

      {/* Host controls */}
      {isHost && lobby.status === 'lobby' && (
        <Btn onClick={handleStartWords} full size="lg" variant="primary" loading={loading}
          disabled={players.length < 2}>
          Woorden toevoegen →
        </Btn>
      )}

      {!isHost && lobby.status === 'lobby' && (
        <Card style={{ textAlign: 'center' }}>
          <Subtitle>Wachten op de host om te starten...</Subtitle>
        </Card>
      )}

      {isHost && isAddingWords && (
        <div style={{ marginTop: 8 }}>
          <div style={{ textAlign: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              {allWords.length} / {totalExpected} woorden toegevoegd
            </span>
          </div>
          <Btn onClick={handleStartGame} full size="lg" variant="primary" loading={loading} disabled={!allDone}>
            Spel starten →
          </Btn>
          {!allDone && (
            <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
              Wacht tot iedereen klaar is
            </p>
          )}
        </div>
      )}
    </Screen>
  )
}
