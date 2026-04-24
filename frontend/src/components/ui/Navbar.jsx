import { Link, useLocation } from 'react-router-dom'

const links = [
  { to: '/', label: 'Home' },
  { to: '/matchday', label: 'Live Matchday' },
  { to: '/training', label: 'Training Lab' },
  { to: '/vault', label: 'Vault' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  return (
    <nav style={{
      background: 'rgba(10,22,40,0.97)',
      borderBottom: '1px solid var(--glass-border)',
      backdropFilter: 'blur(16px)',
      position: 'sticky', top: 0, zIndex: 100,
      padding: '0 24px',
      display: 'flex', alignItems: 'center', gap: '32px',
      height: '56px',
    }}>
      <span className="font-display" style={{ fontSize: 22, color: 'var(--accent)', letterSpacing: '0.1em', whiteSpace: 'nowrap' }}>
        ELITE PITCH
      </span>
      <div style={{ display: 'flex', gap: '4px', flex: 1, overflowX: 'auto' }}>
        {links.map(l => (
          <Link key={l.to} to={l.to} style={{
            padding: '6px 14px',
            borderRadius: '6px',
            fontSize: 13,
            fontWeight: 500,
            color: pathname === l.to ? 'var(--accent)' : 'var(--text-muted)',
            background: pathname === l.to ? 'rgba(0,229,255,0.08)' : 'transparent',
            textDecoration: 'none',
            transition: 'all 0.15s',
            whiteSpace: 'nowrap',
          }}>{l.label}</Link>
        ))}
      </div>
    </nav>
  )
}
