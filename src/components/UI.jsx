import React, { useState } from 'react'

// ── Layout ──────────────────────────────────────────────────────

export function Screen({ children, style = {} }) {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      padding: '24px 20px 40px',
      maxWidth: 420,
      margin: '0 auto',
      width: '100%',
      animation: 'fadeUp 0.35s ease both',
      ...style,
    }}>
      {children}
    </div>
  )
}

export function Stack({ children, gap = 12, style = {} }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap, ...style }}>
      {children}
    </div>
  )
}

// ── Typography ──────────────────────────────────────────────────

export function Title({ children, style = {} }) {
  return (
    <h1 style={{
      fontSize: 26, fontWeight: 800, letterSpacing: -0.5,
      lineHeight: 1.1, color: 'var(--text)', ...style
    }}>
      {children}
    </h1>
  )
}

export function Subtitle({ children, style = {} }) {
  return (
    <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.5, ...style }}>
      {children}
    </p>
  )
}

export function Label({ children, style = {} }) {
  return (
    <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.6, ...style }}>
      {children}
    </p>
  )
}

// ── Surface ─────────────────────────────────────────────────────

export function Card({ children, style = {}, accent }) {
  return (
    <div style={{
      background: 'var(--surface)',
      borderRadius: 'var(--radius-lg)',
      border: accent ? `1px solid ${accent}30` : '1px solid var(--border)',
      padding: '18px',
      ...(accent ? { boxShadow: `0 0 0 1px ${accent}10` } : {}),
      ...style,
    }}>
      {children}
    </div>
  )
}

export function Divider({ style = {} }) {
  return <div style={{ height: 1, background: 'var(--border)', ...style }} />
}

// ── Inputs ──────────────────────────────────────────────────────

export function Input({ value, onChange, placeholder, onKeyDown, autoFocus, type = 'text', style = {}, inputRef }) {
  return (
    <input
      ref={inputRef}
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      onKeyDown={onKeyDown}
      autoFocus={autoFocus}
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="words"
      spellCheck={false}
      style={{
        width: '100%',
        padding: '13px 16px',
        borderRadius: 'var(--radius)',
        border: '1px solid var(--border)',
        background: 'var(--surface2)',
        color: 'var(--text)',
        fontSize: 15,
        outline: 'none',
        transition: 'border-color 0.15s',
        ...style,
      }}
      onFocus={e => e.target.style.borderColor = 'rgba(255,255,255,0.25)'}
      onBlur={e => e.target.style.borderColor = 'var(--border)'}
    />
  )
}

// ── Buttons ─────────────────────────────────────────────────────

export function Btn({ children, onClick, variant = 'primary', size = 'md', disabled, full, style = {}, loading }) {
  const sizes = {
    sm: { padding: '9px 16px',  fontSize: 13 },
    md: { padding: '13px 22px', fontSize: 15 },
    lg: { padding: '16px 28px', fontSize: 16 },
  }
  const variants = {
    primary:  { background: 'var(--text)',    color: 'var(--bg)',      border: 'none' },
    accent:   { background: 'var(--accent)',  color: '#fff',           border: 'none' },
    ghost:    { background: 'transparent',    color: 'var(--text-muted)', border: '1px solid var(--border)' },
    danger:   { background: 'var(--red-dim)', color: 'var(--red)',     border: '1px solid rgba(239,68,68,0.2)' },
    success:  { background: 'var(--green)',   color: '#0a0a0a',        border: 'none' },
  }
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        ...sizes[size],
        ...variants[variant],
        borderRadius: 'var(--radius)',
        fontWeight: 700,
        cursor: (disabled || loading) ? 'not-allowed' : 'pointer',
        opacity: (disabled || loading) ? 0.4 : 1,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 7,
        transition: 'opacity 0.15s, transform 0.1s',
        width: full ? '100%' : undefined,
        letterSpacing: -0.1,
        ...style,
      }}
      onMouseDown={e => { if (!disabled) e.currentTarget.style.transform = 'scale(0.97)' }}
      onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)' }}
    >
      {loading ? '...' : children}
    </button>
  )
}

// ── Segment control ─────────────────────────────────────────────

export function SegmentControl({ options, value, onChange }) {
  return (
    <div style={{
      display: 'flex', gap: 4, background: 'var(--surface2)',
      borderRadius: 10, padding: 4, border: '1px solid var(--border)'
    }}>
      {options.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          style={{
            flex: 1, padding: '8px 4px', borderRadius: 8, border: 'none',
            background: value === opt.value ? 'var(--surface)' : 'transparent',
            color: value === opt.value ? 'var(--text)' : 'var(--text-muted)',
            fontWeight: value === opt.value ? 700 : 500,
            fontSize: 13, cursor: 'pointer', transition: 'all 0.15s',
            boxShadow: value === opt.value ? '0 1px 3px rgba(0,0,0,0.3)' : 'none',
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

// ── Badge / Chip ─────────────────────────────────────────────────

export function Chip({ children, color, onRemove, style = {} }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '5px 10px', borderRadius: 20,
      background: color ? `${color}15` : 'var(--surface2)',
      border: `1px solid ${color ? `${color}25` : 'var(--border)'}`,
      fontSize: 13, fontWeight: 600,
      color: color || 'var(--text)',
      ...style,
    }}>
      {children}
      {onRemove && (
        <span onClick={onRemove} style={{ cursor: 'pointer', opacity: 0.5, fontSize: 11, fontWeight: 700 }}>✕</span>
      )}
    </div>
  )
}

// ── Toast ────────────────────────────────────────────────────────

export function Toast({ message, type = 'info' }) {
  if (!message) return null
  const colors = { info: 'var(--text-muted)', error: 'var(--red)', success: 'var(--green)' }
  return (
    <div style={{
      position: 'fixed', bottom: 32, left: '50%', transform: 'translateX(-50%)',
      background: 'var(--surface)', border: '1px solid var(--border)',
      padding: '11px 20px', borderRadius: 30, fontSize: 13, fontWeight: 600,
      color: colors[type], zIndex: 9999, whiteSpace: 'nowrap',
      animation: 'slideDown 0.25s ease',
      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
    }}>
      {message}
    </div>
  )
}

// ── Confetti ─────────────────────────────────────────────────────

export function Confetti() {
  const pieces = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 1.5,
    dur: 2 + Math.random() * 1.5,
    color: ['#ff5c35','#7c6dff','#22c55e','#e879f9','#facc15'][Math.floor(Math.random() * 5)],
    size: 5 + Math.random() * 6,
  }))
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9998 }}>
      {pieces.map(p => (
        <div key={p.id} style={{
          position: 'absolute', left: `${p.left}%`, top: -16,
          width: p.size, height: p.size * 0.55,
          background: p.color, borderRadius: 1,
          animation: `confettiFall ${p.dur}s ${p.delay}s ease-in forwards`,
        }} />
      ))}
    </div>
  )
}

// ── Timer Ring ───────────────────────────────────────────────────

export function TimerRing({ timeLeft, total, size = 120 }) {
  const r = (size / 2) - 6
  const circ = 2 * Math.PI * r
  const offset = circ - (timeLeft / total) * circ
  const urgent = timeLeft <= 5
  const color = urgent ? 'var(--red)' : 'var(--text)'

  return (
    <div style={{ position: 'relative', width: size, height: size, animation: urgent && timeLeft > 0 ? 'timerPulse 0.5s ease-in-out infinite' : 'none' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--surface2)" strokeWidth="5" />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="5"
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.25s linear, stroke 0.3s' }} />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: size * 0.32, fontWeight: 800, color,
        transition: 'color 0.3s',
      }}>
        {timeLeft}
      </div>
    </div>
  )
}

// ── Round badge ──────────────────────────────────────────────────

export function RoundBadge({ round, style = {} }) {
  const r = round
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '5px 12px', borderRadius: 20,
      background: 'var(--surface2)', border: '1px solid var(--border)',
      fontSize: 13, fontWeight: 600, color: 'var(--text-muted)',
      ...style,
    }}>
      {r.icon} {r.name}
    </div>
  )
}
