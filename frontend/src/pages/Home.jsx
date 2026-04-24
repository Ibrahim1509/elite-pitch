import { useNavigate } from 'react-router-dom'

export default function Home() {
  const nav = useNavigate()
  return (
    <div style={{ minHeight: 'calc(100vh - 56px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, gap: 48 }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono', fontSize: 11, letterSpacing: '0.3em', marginBottom: 16 }}>
          PAKISTAN FOOTBALL ANALYTICS
        </p>
        <h1 className="font-display" style={{ fontSize: 'clamp(52px, 10vw, 96px)', color: 'var(--text-primary)', lineHeight: 0.9 }}>
          ELITE<br/><span style={{ color: 'var(--accent)' }}>PITCH</span>
        </h1>
        <p style={{ marginTop: 20, color: 'var(--text-muted)', maxWidth: 400, lineHeight: 1.6, fontSize: 14 }}>
          Professional scout analytics platform. Track matches, training sessions, and player development for your academy.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20, width: '100%', maxWidth: 860 }}>
        {[
          {
            label: 'LIVE MATCHDAY',
            desc: 'Real-time match tracking, timeline events, and role-specific stats per player.',
            path: '/matchday',
            accent: 'var(--accent-green)',
            icon: '⚽',
          },
          {
            label: 'TRAINING LAB',
            desc: 'Session management, attendance tracking, and drill performance records.',
            path: '/training',
            accent: 'var(--accent)',
            icon: '🏃',
          },
          {
            label: 'VAULT',
            desc: 'Historical data, player profiles, per-match breakdowns and career stats.',
            path: '/vault',
            accent: 'var(--accent-warm)',
            icon: '📊',
          },
        ].map(card => (
          <button
            key={card.path}
            onClick={() => nav(card.path)}
            style={{
              background: 'var(--glass)',
              border: '1px solid var(--glass-border)',
              borderRadius: 16, padding: '32px 28px',
              textAlign: 'left', cursor: 'pointer',
              transition: 'all 0.2s', color: 'var(--text-primary)',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = card.accent; e.currentTarget.style.transform = 'translateY(-4px)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--glass-border)'; e.currentTarget.style.transform = 'translateY(0)' }}
          >
            <div style={{ fontSize: 36, marginBottom: 16 }}>{card.icon}</div>
            <div className="font-display" style={{ fontSize: 24, color: card.accent, marginBottom: 8 }}>{card.label}</div>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.6 }}>{card.desc}</p>
          </button>
        ))}
      </div>
    </div>
  )
}
