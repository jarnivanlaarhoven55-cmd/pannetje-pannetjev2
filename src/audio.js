let introAudio = null
let gameAudio = null

export function playIntroMusic() {
  if (introAudio) return
  introAudio = new Audio('/intro.mp3')
  introAudio.loop = true
  introAudio.volume = 0.7
  introAudio.play().catch(() => {})
}

export function playGameMusic() {
  stopIntroMusic()
  if (gameAudio) return
  gameAudio = new Audio('/game.mp3')
  gameAudio.loop = true
  gameAudio.volume = 0.5
  gameAudio.play().catch(() => {})
}

export function stopIntroMusic() {
  if (introAudio) {
    introAudio.pause()
    introAudio.currentTime = 0
    introAudio = null
  }
}

export function stopGameMusic() {
  if (gameAudio) {
    gameAudio.pause()
    gameAudio.currentTime = 0
    gameAudio = null
  }
}

export function stopAllMusic() {
  stopIntroMusic()
  stopGameMusic()
}

export function speakTimeUp(onDone) {
  stopGameMusic()
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance('De tijd is om! Haha jammer!')
    utterance.lang = 'nl-NL'
    utterance.rate = 0.85
    utterance.pitch = 0.8
    utterance.volume = 1
    let called = false
    const done = () => {
      if (!called) {
        called = true
        if (onDone) onDone()
      }
    }
    utterance.onend = () => setTimeout(done, 300)
    window.speechSynthesis.speak(utterance)
    setTimeout(done, 3000)
  } else {
    setTimeout(() => { if (onDone) onDone() }, 500)
  }
}
