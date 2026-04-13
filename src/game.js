import { db } from './firebase.js'
import { ref, set, get, update, onValue, off, push, remove } from 'firebase/database'

export const ROUNDS = [
  { id: 0, name: 'Omschrijven',  icon: '💬', hint: 'Gebruik zoveel woorden als je wilt — behalve het woord zelf' },
  { id: 1, name: 'Uitbeelden',   icon: '🎭', hint: 'Geen woorden, alleen gebaren en mimiek' },
  { id: 2, name: 'Één woord',    icon: '☝️', hint: 'Eén enkel woord om je team te helpen' },
  { id: 3, name: 'Één geluid',   icon: '🔊', hint: 'Alleen geluiden — geen woorden toegestaan' },
]

export const TEAM_COLORS = ['#ff5c35','#7c6dff','#22c55e','#e879f9']
export const TEAM_NAMES  = ['Rood','Blauw','Groen','Paars']

export function generateCode() {
  return Math.random().toString(36).substring(2, 7).toUpperCase()
}

export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ── Firebase helpers ──────────────────────────────────────────────

export function lobbyRef(code)        { return ref(db, `lobbies/${code}`) }
export function lobbyField(code, f)   { return ref(db, `lobbies/${code}/${f}`) }

export async function createLobby(code, hostName, settings) {
  await set(lobbyRef(code), {
    host: hostName,
    settings,
    status: 'lobby',       // lobby | adding_words | playing | finished
    players: { [hostName]: { name: hostName, words: [] } },
    game: null,
    createdAt: Date.now(),
  })
}

export async function joinLobby(code, playerName) {
  const snap = await get(lobbyRef(code))
  if (!snap.exists()) throw new Error('Lobby niet gevonden')
  const lobby = snap.val()
  if (lobby.status !== 'lobby') throw new Error('Spel is al begonnen')
  if (lobby.players && lobby.players[playerName]) throw new Error('Naam al in gebruik')
  await update(ref(db, `lobbies/${code}/players`), {
    [playerName]: { name: playerName, words: [] }
  })
  return lobby
}

export async function addWordToPlayer(code, playerName, word) {
  const wordsRef = ref(db, `lobbies/${code}/players/${playerName}/words`)
  await push(wordsRef, word)
}

export async function startAddingWords(code) {
  await update(lobbyRef(code), { status: 'adding_words' })
}

export async function startGame(code, allWords, teams) {
  await update(lobbyRef(code), {
    status: 'playing',
    game: {
      round: 0,
      currentTeam: 0,
      phase: 'ready',          // ready | playing | turn_end | round_end | finished
      remainingWords: shuffle(allWords),
      allWords,
      scores: teams.map(() => 0),
      teams,
      turnScore: 0,
      activePlayer: null,
    }
  })
}

export async function updateGame(code, gameData) {
  await update(ref(db, `lobbies/${code}/game`), gameData)
}

export function subscribeLobby(code, cb) {
  const r = lobbyRef(code)
  onValue(r, snap => cb(snap.val()))
  return () => off(r)
}
