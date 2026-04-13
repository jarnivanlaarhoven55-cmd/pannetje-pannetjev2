import React, { useEffect, useState } from 'react'
import { playIntroMusic } from '../audio.js'

export default function Splash({ onEnter }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setTimeout(() => setVisible(true), 100)
  }, [])

  function handleEnter() {
    playIntroMusic()
    onEnter()
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#0f0f0f',
      padding: 24,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Subtle background glow */}
      <div style={{
        position: 'absolute',
        width: 400, height: 400,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255,92,53,0.06) 0%, transparent 70%)',
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        textAlign: 'center',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(20px)',
        transition: 'all 0.8s cubic-bezier(.4,0,.2,1)',
      }}>
        {/* Pan emoji with subtle pulse */}
        <div style={{
          fontSize: 72,
          marginBottom: 24,
          animation: 'splashPulse 3s ease-in-out infinite',
        }}>
          🍳
        </div>

        <h1 style={{
          fontSize: 38,
          fontWeight: 900,
          letterSpacing: -1,
          color: '#fff',
          margin: '0 0 8px',
          fontFamily: 'Inter, sans-serif',
        }}>
          Pannetje
        </h1>
        <h1 style={{
          fontSize: 38,
          fontWeight: 900,
          letterSpacing: -1,
          color: 'rgba(255,255,255,0.25)',
          margin: '0 0 16px',
          fontFamily: 'Inter, sans-serif',
        }}>
          Pannetje
        </h1>

        <p style={{
          fontSize: 14,
          color: 'rgba(255,255,255,0.35)',
          marginBottom: 56,
          letterSpacing: 0.3,
          lineHeight: 1.6,
        }}>
          Omschrijven · Uitbeelden · Één woord · Één geluid
        </p>

        <button
          onClick={handleEnter}
          style={{
            padding: '16px 48px',
            borderRadius: 14,
            border: 'none',
            background: '#fff',
            color: '#0f0f0f',
            fontSize: 16,
            fontWeight: 800,
            cursor: 'pointer',
            fontFamily: 'Inter, sans-serif',
            letterSpacing: -0.2,
            transition: 'transform 0.15s, opacity 0.15s',
          }}
          onMouseDown={e => e.currentTarget.style.transform = 'scale(0.96)'}
          onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          Speel mee →
        </button>

        <p style={{
          fontSize: 11,
          color: 'rgba(255,255,255,0.15)',
          marginTop: 20,
        }}>
          Vriendschappen op het spel
        </p>
      </div>

      <style>{`
        @keyframes splashPulse {
          0%, 100% { transform: scale(1) rotate(-5deg); }
          50% { transform: scale(1.08) rotate(5deg); }
        }
      `}</style>
    </div>
  )
}
