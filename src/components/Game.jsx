import React, { useEffect, useState, useRef } from 'react'
import {
  Screen, Stack, Title, Subtitle, Label, Card, Btn,
  TimerRing, RoundBadge, Confetti
} from './UI.jsx'
import { updateGame, subscribeLobby } from '../game.js'
import { ROUNDS, TEAM_COLORS, shuffle } from '../game.js'
import { playGameMusic, stopGameMusic, playIntroMusic, speakTimeUp } from '../audio.js'

export default function Game({ code, playerName, initialLobby }) {
  const [lobby, setLobby] = useState(initialLobby)

  useEffect(() => {
    return () => stopGameMusic()
  }, [])

  useEffect(() => subscribeLobby(code, data => {
    if (data) setLobby(data)
  }), [code])

  const game = lobby?.game
  if (!game) return <Screen><Subtitle>Laden...</Subtitle></Screen>

  const { round, currentTeam, phase, remainingWords, scores, teams, allWords } = game
  const roundData  = ROUNDS[round] || ROUNDS[0]
  const settings   = lobby.settings || {}
  const timerSec   = settings.timer || 60
  const myTeamIdx  = teams ? teams.findIndex(t => t.includes(playerName)) : -1
  const isMyTurn   = currentTeam === myTeamIdx
  const amHost     = lobby.host === playerName

  async function startTurn() {
    const words = remainingWords?.length ? [...remainingWords] : []
    if (!words.length) return
    playGameMusic()
    await updateGame(code, {
      phase: 'playing',
      currentWordIdx: 0,
      turnScore: 0,
      timerStart: Date.now(),
      timerSeconds: timerSec,
    })
  }

  async function handleCorrect() {
    const words        = [...(remainingWords || [])]
    const idx          = game.currentWordIdx ?? 0
    words.splice(idx, 1)
    const newTurnScore = (game.turnScore || 0) + 1
    const newScores    = [...(scores || [])]
    newScores[currentTeam] = (newScores[currentTeam] || 0) + 1

    if (words.length === 0) {
      stopGameMusic()
      await updateGame(code, {
        remainingWords: words,
        scores: newScores,
        turnScore: newTurnScore,
        phase: 'round_end',
      })
      return
    }

    const newIdx = Math.min(idx, words.length - 1)
    await updateGame(code, {
      remainingWords: words,
      currentWordIdx: newIdx,
      turnScore: newTurnScore,
      scores: newScores,
    })
  }

  async function handleTimeUp() {
    stopGameMusic()
    speakTimeUp(() => playIntroMusic())
    await updateGame(code, { phase: 'turn_end' })
  }

  async function nextTurn() {
    const words = remainingWords || []
    if (!words.length) {
      await updateGame(code, { phase: 'round_end' })
      return
    }
    const nextTeam = (currentTeam + 1) % teams.length
    await updateGame(code, {
      phase: 'ready',
      currentTeam: nextTeam,
      currentWordIdx: 0,
      turnScore: 0,
    })
  }

  async function nextRound() {
    const next = round + 1
    if (next >= ROUNDS.length) {
      await updateGame(code, { phase: 'finished' })
      return
    }
    await updateGame(code, {
      round: next,
      phase: 'ready',
      currentTeam: 0,
      remainingWords: shuffle(allWords || []),
      currentWordIdx: 0,
      turnScore: 0,
    })
  }

  if (phase === 'finished') return <FinishedScreen scores={scores} teams={teams} />

  if (phase === 'round_end') {
    return (
      <Screen>
        <div style={{ paddingTop: 32, animation: 'fadeUp 0.4s ease' }}>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
            <Title style={{ marginBottom: 4 }}>Ronde {round + 1} klaar!</Title>
            <Subtitle>Alle woorden zijn geraden</Subtitle>
          </div>
          <ScoreBoard scores={scores} teams={teams} title={"Stand na ronde " + (round + 1)} />
          {round < ROUNDS.length - 1 && (
            <Card style={{ margin: '20px 0', background: 'rgba(255,255,255,0.04)' }}>
              <Label style={{ marginBottom: 4 }}>Volgende ronde</Label>
              <p style={{ fontWeight: 700, fontSize: 16, marginTop: 4 }}>
                {ROUNDS[round + 1].icon} {ROUNDS[round + 1].name}
              </p>
              <Subtitle style={{ marginTop: 4 }}>{ROUNDS[round + 1].hint}</Subtitle>
            </Card>
          )}
          {amHost ? (
            <Btn onClick={nextRound} full size="lg" style={{ marginTop: 8 }}>
              {round >= ROUNDS.length - 1 ? 'Eindstand bekijken' : 'Ronde ' + (round + 2) + ' starten'}
            </Btn>
          ) : (
            <Subtitle style={{ textAlign: 'center', marginTop: 20 }}>Wachten op de host...</Subtitle>
          )}
        </div>
      </Screen>
    )
  }

  if (phase === 'turn_end') {
    return (
      <Screen>
        <div style={{ paddingTop: 32, textAlign: 'center', animation: 'fadeUp 0.4s ease' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>⏰</div>
          <Title style={{ marginBottom: 4 }}>Tijd is om!</Title>
          <p style={{ fontSize: 16, color: TEAM_COLORS[currentTeam], fontWeight: 700, marginBottom: 8 }}>
            Team {currentTeam + 1} scoorde {game.turnScore || 0} punt{game.turnScore !== 1 ? 'en' : ''} deze beurt
          </p>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 28 }}>
            {remainingWords?.length || 0} woorden nog in de pot
          </p>
          <ScoreBoard scores={scores} teams={teams} highlight={currentTeam} />
          {amHost ? (
            <Btn onClick={nextTurn} full size="lg" style={{ marginTop: 24 }}>
              Volgende team
            </Btn>
          ) : (
            <Subtitle style={{ textAlign: 'center', marginTop: 20 }}>Wachten op de host...</Subtitle>
          )}
        </div>
      </Screen>
    )
  }

  if (phase === 'ready') {
    const teamColor = TEAM_COLORS[currentTeam]
    return (
      <Screen>
        <div style={{ paddingTop: 24, animation: 'fadeUp 0.4s ease' }}>
          <RoundBadge round={roundData} style={{ marginBottom: 20 }} />
          <Card style={{ marginBottom: 16, border: '1px solid ' + teamColor + '30', background: teamColor + '08' }}>
            <Label style={{ marginBottom: 4, color: teamColor }}>Team {currentTeam + 1} is aan de beurt</Label>
            <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>{teams[currentTeam]?.join(', ')}</p>
          </Card>
          <Card style={{ marginBottom: 16 }}>
            <Label style={{ marginBottom: 4 }}>Ronde {round + 1} — {roundData.name}</Label>
            <p style={{ fontSize: 15, marginTop: 6 }}>{roundData.icon} {roundData.hint}</p>
          </Card>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', marginBottom: 16 }}>
            {remainingWords?.length || 0} woorden nog in de pot
          </p>
          <ScoreBoard scores={scores} teams={teams} compact />
          {isMyTurn ? (
            <Btn onClick={startTurn} full size="lg" style={{ marginTop: 20, background: teamColor }}>
              Wij zijn aan de beurt!
            </Btn>
          ) : (
            <Card style={{ marginTop: 20, textAlign: 'center' }}>
              <Subtitle>Team {currentTeam + 1} speelt — jij kijkt toe</Subtitle>
            </Card>
          )}
        </div>
      </Screen>
    )
  }

  if (phase === 'playing') {
    const currentWord = remainingWords?.[game.currentWordIdx ?? 0]
    const teamColor   = TEAM_COLORS[currentTeam]

    if (!isMyTurn) {
      return (
        <Screen>
          <div style={{ paddingTop: 24, textAlign: 'center', animation: 'fadeUp 0.3s ease' }}>
            <RoundBadge round={roundData} style={{ marginBottom: 20 }} />
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
              <LiveTimer timerStart={game.timerStart} timerSeconds={game.timerSeconds || timerSec} onTimeUp={amHost ? handleTimeUp : null} />
            </div>
            <Card style={{ marginBottom: 20 }}>
              <Subtitle>Team {currentTeam + 1} is aan het raden...</Subtitle>
              <p style={{ fontSize: 28, fontWeight: 800, marginTop: 10, color: teamColor }}>{game.turnScore || 0} punten</p>
            </Card>
            <ScoreBoard scores={scores} teams={teams} compact />
          </div>
        </Screen>
      )
    }

    return (
      <Screen>
        <div style={{ paddingTop: 16, animation: 'fadeUp 0.3s ease' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <RoundBadge round={roundData} />
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{game.turnScore || 0} punten · {remainingWords?.length || 0} over</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
            <LiveTimer timerStart={game.timerStart} timerSeconds={game.timerSeconds || timerSec} onTimeUp={handleTimeUp} />
          </div>
          <Card style={{ textAlign: 'center', padding: '40px 24px', marginBottom: 20, border: '1px solid ' + teamColor + '30', background: teamColor + '08', animation: 'scaleIn 0.2s ease' }}>
            <p style={{ fontSize: 30, fontWeight: 800, letterSpacing: -0.5 }}>{currentWord}</p>
          </Card>
          <Btn onClick={handleCorrect} variant="success" size="lg" full>
            Goed geraden!
          </Btn>
        </div>
      </Screen>
    )
  }

  return <Screen><Subtitle>Laden...</Subtitle></Screen>
}

function LiveTimer({ timerStart, timerSeconds, onTimeUp }) {
  const [timeLeft, setTimeLeft] = useState(timerSeconds)
  const firedRef = useRef(false)

  useEffect(() => {
    firedRef.current = false
    const tick = () => {
      const elapsed = Math.floor((Date.now() - timerStart) / 1000)
      const left    = Math.max(0, timerSeconds - elapsed)
      setTimeLeft(left)
      if (left === 0 && !firedRef.current) {
        firedRef.current = true
        if (onTimeUp) onTimeUp()
      }
    }
    tick()
    const id = setInterval(tick, 250)
    return () => clearInterval(id)
  }, [timerStart, timerSeconds])

  return <TimerRing timeLeft={timeLeft} total={timerSeconds} size={110} />
}

function ScoreBoard({ scores, teams, highlight, compact, title }) {
  if (!teams) return null
  return (
    <Card>
      {title && <Label style={{ marginBottom: 10 }}>{title}</Label>}
      <Stack gap={6}>
        {teams.map((team, i) => (
          <div key={i} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: compact ? '6px 10px' : '10px 12px', borderRadius: 8,
            background: highlight === i ? TEAM_COLORS[i] + '15' : 'transparent',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: TEAM_COLORS[i] }} />
              <span style={{ fontSize: compact ? 13 : 14, color: 'var(--text-muted)' }}>
                Team {i + 1} — {team.join(', ')}
              </span>
            </div>
            <span style={{ fontWeight: 800, fontSize: compact ? 15 : 18, color: TEAM_COLORS[i] }}>
              {scores?.[i] || 0}
            </span>
          </div>
        ))}
      </Stack>
    </Card>
  )
}

function FinishedScreen({ scores, teams }) {
  if (!teams) return null
  const sorted = teams.map((t, i) => ({ t, i, s: scores?.[i] || 0 })).sort((a, b) => b.s - a.s)
  const medals = ['🥇', '🥈', '🥉']
  return (
    <Screen>
      <Confetti />
      <div style={{ paddingTop: 60, textAlign: 'center', animation: 'fadeUp 0.5s ease' }}>
        <div style={{ fontSize: 56, marginBottom: 12 }}>🏆</div>
        <Title style={{ marginBottom: 4 }}>Team {sorted[0].i + 1} wint!</Title>
        <Subtitle style={{ marginBottom: 36 }}>Met {sorted[0].s} punten over 4 rondes</Subtitle>
        <Card>
          <Label style={{ marginBottom: 12 }}>Eindstand</Label>
          <Stack gap={8}>
            {sorted.map(({ t, i, s }, rank) => (
              <div key={i} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '12px 14px', borderRadius: 10,
                background: rank === 0 ? TEAM_COLORS[i] + '15' : 'transparent',
                border: rank === 0 ? '1px solid ' + TEAM_COLORS[i] + '25' : 'none',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 18 }}>{medals[rank] || ''}</span>
                  <div style={{ textAlign: 'left' }}>
                    <p style={{ fontWeight: 700, fontSize: 15, color: TEAM_COLORS[i] }}>Team {i + 1}</p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.join(', ')}</p>
                  </div>
                </div>
                <span style={{ fontWeight: 900, fontSize: 24, color: TEAM_COLORS[i] }}>{s}</span>
              </div>
            ))}
          </Stack>
        </Card>
        <Btn onClick={() => window.location.reload()} full size="lg" style={{ marginTop: 28 }}>
          Opnieuw spelen
        </Btn>
      </div>
    </Screen>
  )
}
