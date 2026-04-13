import React, { useState } from 'react'
import Splash from './components/Splash.jsx'
import Home   from './components/Home.jsx'
import Lobby  from './components/Lobby.jsx'
import Game   from './components/Game.jsx'

export default function App() {
  const [screen, setScreen]       = useState('splash')
  const [session, setSession]     = useState(null)
  const [gameLobby, setGameLobby] = useState(null)

  function handleEnterLobby(sessionData) {
    setSession(sessionData)
    setScreen('lobby')
  }

  function handleGameStart(lobbyData) {
    setGameLobby(lobbyData)
    setScreen('game')
  }

  if (screen === 'splash') return <Splash onEnter={() => setScreen('home')} />
  if (screen === 'home')   return <Home onEnterLobby={handleEnterLobby} />
  if (screen === 'lobby')  return (
    <Lobby
      code={session.code}
      playerName={session.playerName}
      isHost={session.isHost}
      onGameStart={handleGameStart}
    />
  )
  if (screen === 'game') return (
    <Game
      code={session.code}
      playerName={session.playerName}
      initialLobby={gameLobby}
    />
  )
}
