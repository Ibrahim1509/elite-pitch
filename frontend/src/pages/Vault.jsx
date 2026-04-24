import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

function fmtDate(d) {
  return new Date(d).toLocaleDateString('en-PK', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Karachi',
  })
}

function aggregateStats(events) {
  return events.reduce((acc, e) => {
    acc[e.event_type] = (acc[e.event_type] || 0) + 1
    return acc
  }, {})
}

export default function Vault() {
  const [tab, setTab] = useState('matches')
  const [matches, setMatches] = useState([])
  const [selectedMatch, setSelectedMatch] = useState(null)
  const [matchEvents, setMatchEvents] = useState([])
  const [players, setPlayers] = useState([])
  const [selectedPlayer, setSelectedPlayer] = useState(null)
  const [playerEvents, setPlayerEvents] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (tab === 'matches') loadMatches()
    if (tab === 'players') loadPlayers()
  }, [tab])

  async function loadMatches() {
    setLoading(true)
    const { data } = await supabase.from('matches').select('*').order('date', { ascending: false })
    setMatches(data || [])
    setLoading(false)
  }

  async function loadPlayers() {
    setLoading(true)
    const { data } = await supabase.from('players').select('*, teams(name)').order('name')
    setPlayers(data || [])
    setLoading(false)
  }

  async function openMatch(match) {
    setSelectedMatch(match)
    const { data } = await supabase.from('match_events').select('*').eq('match_id', match.id).order('minute').order('second')
    setMatchEvents(data || [])
  }

  async function openPlayer(player) {
    setSelectedPlayer(player)
    const { data } = await supabase.from('match_events').select('*, matches(name, date)').eq('player_id', player.id).order('created_at', { ascending: false })
    setPlayerEvents(data || [])
  }

  const tabs = [
    { key: 'matches', label: '⚽ Match Records' },
    { key: 'players', label: '👤 Player Profiles' },
  ]

  return (
    <div style={{ maxWidth: 1100, margin: '32px auto', padding: '0 20px' }}>
      <h1 className="font-display" style={{ fontSize: 40, color: 'var(--accent-warm)', marginBottom: 8 }}>VAULT</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 28, fontSize: 13 }}>Historical records · Player analytics · Match breakdowns</p>

      <div style={{ display: 'flex', gap: 4, marginBottom: 24 }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => { setTab(t.key); setSelectedMatch(null); setSelectedPlayer(null) }}
            style={{
              padding: '8px 20px', borderRadius: 8, border: '1px solid',
              borderColor: tab === t.key ? 'var(--accent-warm)' : 'var(--glass-border)',
              background: tab === t.key ? 'rgba(255,107,53,0.1)' : 'var(--glass)',
              color: tab === t.key ? 'var(--accent-warm)' : 'var(--text-muted)',
              cursor: 'pointer', fontSize: 13, fontWeight: 500,
            }}>{t.label}
          </button>
        ))}
      </div>

      {loading && <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading...</p>}

      {/* Match List */}
      {tab === 'matches' && !selectedMatch && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {matches.map(m => (
            <button key={m.id} onClick={() => openMatch(m)} className="glass-card"
              style={{ padding: '16px 20px', textAlign: 'left', cursor: 'pointer', border: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'border-color 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent-warm)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--glass-border)'}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{m.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{fmtDate(m.date)}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className="font-display" style={{ fontSize: 22, color: 'var(--accent)' }}>{m.home_score ?? 0} – {m.away_score ?? 0}</span>
                <span className="badge" style={{
                  background: m.status === 'finished' ? 'rgba(57,211,83,0.15)' : 'rgba(0,229,255,0.15)',
                  color: m.status === 'finished' ? 'var(--accent-green)' : 'var(--accent)',
                  border: `1px solid ${m.status === 'finished' ? 'rgba(57,211,83,0.3)' : 'rgba(0,229,255,0.3)'}`,
                }}>{m.status?.toUpperCase()}</span>
              </div>
            </button>
          ))}
          {matches.length === 0 && !loading && (
            <div className="glass-card" style={{ padding: 40, textAlign: 'center' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>⚽</div>
              <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No matches recorded yet. Start a live match first.</p>
            </div>
          )}
        </div>
      )}

      {/* Match Detail */}
      {tab === 'matches' && selectedMatch && (
        <div>
          <button onClick={() => setSelectedMatch(null)} className="btn-ghost" style={{ marginBottom: 20, fontSize: 13 }}>← Back</button>
          <div className="glass-card" style={{ padding: 24, marginBottom: 20 }}>
            <h2 className="font-display" style={{ fontSize: 28, color: 'var(--accent-warm)', marginBottom: 4 }}>{selectedMatch.name}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 12 }}>{fmtDate(selectedMatch.date)}</p>
            <div className="font-display" style={{ fontSize: 40, color: 'var(--accent)' }}>
              {selectedMatch.home_score ?? 0} – {selectedMatch.away_score ?? 0}
            </div>
          </div>

          <h3 style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 12 }}>
            TIMELINE ({matchEvents.length} events)
          </h3>
          {matchEvents.map((ev, i) => (
            <div key={ev.id || i} className="glass-card" style={{ padding: '10px 16px', marginBottom: 6, display: 'flex', gap: 12, alignItems: 'center' }}>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: 'var(--text-muted)', minWidth: 32 }}>{ev.minute}'</span>
              <span style={{ fontWeight: 600, fontSize: 13, textTransform: 'capitalize' }}>{ev.event_type.replace(/_/g, ' ')}</span>
              {ev.player_name && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>— {ev.player_name}</span>}
              {ev.notes && <span style={{ fontSize: 11, color: 'var(--text-muted)', fontStyle: 'italic', marginLeft: 'auto' }}>{ev.notes}</span>}
            </div>
          ))}
          {matchEvents.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No events logged.</p>}
        </div>
      )}

      {/* Player List */}
      {tab === 'players' && !selectedPlayer && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 12 }}>
          {players.map(p => (
            <button key={p.id} onClick={() => openPlayer(p)} className="glass-card"
              style={{ padding: 16, textAlign: 'left', cursor: 'pointer', border: '1px solid var(--glass-border)', transition: 'border-color 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--glass-border)'}>
              <span className="badge" style={{ background: 'rgba(0,229,255,0.1)', color: 'var(--accent)', border: '1px solid rgba(0,229,255,0.2)', marginBottom: 8, display: 'inline-flex' }}>{p.position}</span>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{p.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{p.teams?.name}</div>
            </button>
          ))}
          {players.length === 0 && !loading && (
            <div className="glass-card" style={{ padding: 40, textAlign: 'center', gridColumn: '1/-1' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>👤</div>
              <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No players yet. Add them during a live match.</p>
            </div>
          )}
        </div>
      )}

      {/* Player Detail */}
      {tab === 'players' && selectedPlayer && (
        <div>
          <button onClick={() => setSelectedPlayer(null)} className="btn-ghost" style={{ marginBottom: 20, fontSize: 13 }}>← Back</button>
          <div className="glass-card" style={{ padding: 24, marginBottom: 20 }}>
            <span className="badge" style={{ background: 'rgba(0,229,255,0.1)', color: 'var(--accent)', border: '1px solid rgba(0,229,255,0.2)', marginBottom: 10, display: 'inline-flex' }}>
              {selectedPlayer.position}
            </span>
            <h2 className="font-display" style={{ fontSize: 32, marginBottom: 4 }}>{selectedPlayer.name}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{selectedPlayer.teams?.name}</p>
          </div>

          <h3 style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 12 }}>CAREER STATS</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8, marginBottom: 24 }}>
            {Object.entries(aggregateStats(playerEvents)).length === 0 && (
              <p style={{ color: 'var(--text-muted)', fontSize: 13, gridColumn: '1/-1' }}>No stats yet.</p>
            )}
            {Object.entries(aggregateStats(playerEvents)).map(([key, val]) => (
              <div key={key} className="glass-card" style={{ padding: '12px 16px' }}>
                <div className="font-display" style={{ fontSize: 26, color: 'var(--accent)' }}>{val}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, textTransform: 'capitalize' }}>{key.replace(/_/g, ' ')}</div>
              </div>
            ))}
          </div>

          <h3 style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 12 }}>PER MATCH</h3>
          {Object.entries(
            playerEvents.reduce((acc, e) => {
              const key = e.match_id
              if (!acc[key]) acc[key] = { match: e.matches, events: [] }
              acc[key].events.push(e)
              return acc
            }, {})
          ).map(([key, { match, events }]) => (
            <div key={key} className="glass-card" style={{ padding: 16, marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{match?.name || 'Unknown Match'}</div>
                {match?.date && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{fmtDate(match.date)}</div>}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {Object.entries(aggregateStats(events)).map(([k, v]) => (
                  <span key={k} className="badge" style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)' }}>
                    {v}× {k.replace(/_/g, ' ')}
                  </span>
                ))}
              </div>
            </div>
          ))}
          {playerEvents.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No match data yet.</p>}
        </div>
      )}
    </div>
  )
}
