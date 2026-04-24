import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import Modal from '../components/ui/Modal'

const DRILLS = [
  { name: 'Passing Accuracy', unit: '%', icon: '🎯' },
  { name: 'Sprint Time (30m)', unit: 'seconds', icon: '⚡' },
  { name: 'Shooting Drill', unit: 'goals/10', icon: '⚽' },
  { name: 'Dribble Course', unit: 'seconds', icon: '🏃' },
  { name: 'Juggling', unit: 'reps', icon: '🤹' },
  { name: 'Crossing Accuracy', unit: '%', icon: '↪️' },
  { name: 'Heading', unit: 'reps', icon: '🗣️' },
  { name: 'Reaction Drill', unit: 'seconds', icon: '⚡' },
  { name: 'Fitness Test', unit: 'rating/10', icon: '💪' },
  { name: 'Tactical Drill', unit: 'rating/10', icon: '🧠' },
  { name: 'Custom', unit: 'score', icon: '📝' },
]

function fmtDate(d) {
  return new Date(d).toLocaleDateString('en-PK', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Karachi',
  })
}

const attColors = {
  present: 'var(--accent-green)',
  late: 'var(--accent-yellow)',
  absent: 'var(--accent-red)',
}

export default function TrainingLab() {
  const [sessions, setSessions] = useState([])
  const [players, setPlayers] = useState([])
  const [selectedSession, setSelectedSession] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [drillResults, setDrillResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')

  const [showNewSession, setShowNewSession] = useState(false)
  const [sessionTitle, setSessionTitle] = useState('')
  const [sessionDuration, setSessionDuration] = useState('')
  const [sessionNotes, setSessionNotes] = useState('')

  const [showDrillModal, setShowDrillModal] = useState(false)
  const [drillPlayer, setDrillPlayer] = useState(null)
  const [drillName, setDrillName] = useState('Passing Accuracy')
  const [customDrillName, setCustomDrillName] = useState('')
  const [drillScore, setDrillScore] = useState('')
  const [drillUnit, setDrillUnit] = useState('%')
  const [drillNotes, setDrillNotes] = useState('')

  useEffect(() => {
    loadSessions()
    loadPlayers()
  }, [])

  async function loadSessions() {
    const { data } = await supabase.from('training_sessions').select('*').order('date', { ascending: false })
    setSessions(data || [])
  }

  async function loadPlayers() {
    const { data } = await supabase.from('players').select('*, teams(name)').order('name')
    setPlayers(data || [])
  }

  async function createSession() {
    if (!sessionTitle) return
    setLoading(true)
    const { data, error } = await supabase.from('training_sessions').insert({
      title: sessionTitle,
      duration_minutes: sessionDuration ? parseInt(sessionDuration) : null,
      notes: sessionNotes || null,
      date: new Date().toISOString(),
    }).select().single()
    if (error) { setStatus(error.message); setLoading(false); return }
    setSessions(s => [data, ...s])

    if (players.length > 0) {
      await supabase.from('training_attendance').insert(
        players.map(p => ({ session_id: data.id, player_id: p.id, status: 'present' }))
      )
    }

    setSessionTitle(''); setSessionDuration(''); setSessionNotes('')
    setShowNewSession(false)
    setLoading(false)
    openSession(data)
  }

  async function openSession(session) {
    setSelectedSession(session)
    setLoading(true)
    const [{ data: att }, { data: drills }] = await Promise.all([
      supabase.from('training_attendance').select('*, players(name, position, teams(name))').eq('session_id', session.id),
      supabase.from('drill_results').select('*, players(name, position)').eq('session_id', session.id).order('created_at'),
    ])

    let finalAtt = att || []
    if (finalAtt.length === 0 && players.length > 0) {
      const { data: newAtt } = await supabase.from('training_attendance')
        .insert(players.map(p => ({ session_id: session.id, player_id: p.id, status: 'present' })))
        .select('*, players(name, position, teams(name))')
      finalAtt = newAtt || []
    }

    setAttendance(finalAtt)
    setDrillResults(drills || [])
    setLoading(false)
  }

  async function toggleAttendance(attId, current) {
    const cycle = { present: 'late', late: 'absent', absent: 'present' }
    const next = cycle[current] || 'present'
    await supabase.from('training_attendance').update({ status: next }).eq('id', attId)
    setAttendance(a => a.map(r => r.id === attId ? { ...r, status: next } : r))
  }

  async function updateArrivalTime(attId, time) {
    await supabase.from('training_attendance').update({ arrival_time: time }).eq('id', attId)
    setAttendance(a => a.map(r => r.id === attId ? { ...r, arrival_time: time } : r))
  }

  async function logDrillResult() {
    if (!drillPlayer || !drillScore) { setStatus('Select a player and enter a score.'); return }
    const finalDrill = drillName === 'Custom' ? customDrillName : drillName
    const drill = DRILLS.find(d => d.name === drillName)
    const { data, error } = await supabase.from('drill_results').insert({
      session_id: selectedSession.id,
      player_id: drillPlayer.id,
      drill_name: finalDrill,
      score: parseFloat(drillScore),
      unit: drillName === 'Custom' ? drillUnit : drill?.unit,
      notes: drillNotes || null,
    }).select('*, players(name, position)').single()
    if (error) { setStatus(error.message); return }
    setDrillResults(d => [...d, data])
    setDrillScore(''); setDrillNotes(''); setDrillPlayer(null)
    setShowDrillModal(false)
    setStatus('')
  }

  const drillsByName = drillResults.reduce((acc, r) => {
    if (!acc[r.drill_name]) acc[r.drill_name] = []
    acc[r.drill_name].push(r)
    return acc
  }, {})

  return (
    <div style={{ maxWidth: 1100, margin: '32px auto', padding: '0 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="font-display" style={{ fontSize: 40, color: 'var(--accent)', marginBottom: 8 }}>TRAINING LAB</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Session management · Attendance · Drill performance</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {selectedSession && (
            <button className="btn-ghost" onClick={() => setSelectedSession(null)}>← All Sessions</button>
          )}
          {!selectedSession && (
            <button className="btn-primary" onClick={() => setShowNewSession(true)}>+ New Session</button>
          )}
        </div>
      </div>

      {!selectedSession && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {sessions.map(s => (
            <button key={s.id} onClick={() => openSession(s)} className="glass-card"
              style={{ padding: '16px 20px', textAlign: 'left', cursor: 'pointer', border: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'border-color 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--glass-border)'}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{s.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{fmtDate(s.date)}</div>
                {s.notes && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, fontStyle: 'italic' }}>{s.notes}</div>}
              </div>
              {s.duration_minutes && (
                <span className="badge" style={{ background: 'rgba(0,229,255,0.1)', color: 'var(--accent)', border: '1px solid rgba(0,229,255,0.2)' }}>
                  {s.duration_minutes} min
                </span>
              )}
            </button>
          ))}
          {sessions.length === 0 && !loading && (
            <div className="glass-card" style={{ padding: 40, textAlign: 'center' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🏃</div>
              <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No training sessions yet. Create your first one.</p>
            </div>
          )}
        </div>
      )}

      {selectedSession && (
        <div>
          <div className="glass-card" style={{ padding: 24, marginBottom: 20 }}>
            <h2 className="font-display" style={{ fontSize: 28, color: 'var(--accent)', marginBottom: 4 }}>{selectedSession.title}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              {fmtDate(selectedSession.date)}
              {selectedSession.duration_minutes ? ` · ${selectedSession.duration_minutes} min` : ''}
            </p>
            {selectedSession.notes && <p style={{ marginTop: 8, fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic' }}>{selectedSession.notes}</p>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            {/* Attendance */}
            <div className="glass-card" style={{ padding: 20 }}>
              <h3 style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 16 }}>ATTENDANCE</h3>
              {loading && <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading...</p>}
              {attendance.map(att => (
                <div key={att.id} style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 10, borderBottom: '1px solid var(--glass-border)', marginBottom: 10 }}>
                  <button onClick={() => toggleAttendance(att.id, att.status)}
                    className="badge" style={{ background: `${attColors[att.status]}22`, color: attColors[att.status], border: `1px solid ${attColors[att.status]}44`, cursor: 'pointer', minWidth: 58, justifyContent: 'center' }}>
                    {att.status}
                  </button>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{att.players?.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{att.players?.position}</div>
                  </div>
                  {att.status !== 'absent' && (
                    <input type="time" className="input-field" value={att.arrival_time || ''}
                      onChange={e => updateArrivalTime(att.id, e.target.value)}
                      style={{ width: 96, fontSize: 11, padding: '4px 8px' }} />
                  )}
                </div>
              ))}
              {attendance.length === 0 && !loading && (
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No players found. Add players during a match first.</p>
              )}
            </div>

            {/* Session summary */}
            <div className="glass-card" style={{ padding: 20 }}>
              <h3 style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 16 }}>SESSION SUMMARY</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 20 }}>
                {['present', 'late', 'absent'].map(s => (
                  <div key={s} className="glass-card" style={{ padding: 12, textAlign: 'center' }}>
                    <div className="font-display" style={{ fontSize: 28, color: attColors[s] }}>
                      {attendance.filter(a => a.status === s).length}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s}</div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
                Drill results logged: <strong style={{ color: 'var(--text-primary)' }}>{drillResults.length}</strong>
              </div>
              <button className="btn-primary" style={{ width: '100%' }} onClick={() => { setShowDrillModal(true); setDrillPlayer(null); setStatus('') }}>
                + Log Drill Result
              </button>
            </div>
          </div>

          {/* Drill Results */}
          <h3 style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 12 }}>DRILL RESULTS</h3>
          {Object.entries(drillsByName).map(([name, results]) => (
            <div key={name} className="glass-card" style={{ padding: 20, marginBottom: 12 }}>
              <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>
                {DRILLS.find(d => d.name === name)?.icon || '📝'} {name}
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 8 }}>
                {results.sort((a, b) => b.score - a.score).map((r, i) => (
                  <div key={r.id} style={{
                    background: 'var(--glass)', borderRadius: 8, padding: '10px 14px',
                    border: `1px solid ${i === 0 ? 'rgba(57,211,83,0.3)' : 'var(--glass-border)'}`,
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 12, fontWeight: 500 }}>{r.players?.name}</span>
                      {i === 0 && <span style={{ fontSize: 10, color: 'var(--accent-green)' }}>🏆</span>}
                    </div>
                    <div className="font-display" style={{ fontSize: 22, color: 'var(--accent)', marginTop: 4 }}>
                      {r.score} <span style={{ fontSize: 11, fontFamily: 'DM Sans', color: 'var(--text-muted)' }}>{r.unit}</span>
                    </div>
                    {r.notes && <div style={{ fontSize: 10, color: 'var(--text-muted)', fontStyle: 'italic', marginTop: 4 }}>{r.notes}</div>}
                  </div>
                ))}
              </div>
            </div>
          ))}
          {drillResults.length === 0 && (
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No drill results yet. Log your first one above.</p>
          )}
        </div>
      )}

      {/* New Session Modal */}
      {showNewSession && (
        <Modal title="NEW TRAINING SESSION" onClose={() => setShowNewSession(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>TITLE *</label>
              <input className="input-field" value={sessionTitle} onChange={e => setSessionTitle(e.target.value)} placeholder="e.g. Pre-season Fitness, Technical Day" />
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>DURATION (minutes)</label>
              <input className="input-field" type="number" value={sessionDuration} onChange={e => setSessionDuration(e.target.value)} placeholder="90" />
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>NOTES</label>
              <textarea className="input-field" value={sessionNotes} onChange={e => setSessionNotes(e.target.value)}
                placeholder="Focus areas, objectives..." rows={3} style={{ resize: 'vertical' }} />
            </div>
            {status && <p style={{ color: 'var(--accent-red)', fontSize: 12 }}>{status}</p>}
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <button className="btn-primary" style={{ flex: 1 }} onClick={createSession} disabled={loading}>
                {loading ? 'Creating...' : 'Create Session'}
              </button>
              <button className="btn-ghost" onClick={() => setShowNewSession(false)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}

      {/* Drill Modal */}
      {showDrillModal && (
        <Modal title="LOG DRILL RESULT" onClose={() => setShowDrillModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 8 }}>PLAYER *</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {players.map(p => (
                  <button key={p.id} onClick={() => setDrillPlayer(prev => prev?.id === p.id ? null : p)}
                    style={{
                      background: drillPlayer?.id === p.id ? 'var(--accent)' : 'var(--glass)',
                      color: drillPlayer?.id === p.id ? 'var(--pitch)' : 'var(--text-primary)',
                      border: `1px solid ${drillPlayer?.id === p.id ? 'var(--accent)' : 'var(--glass-border)'}`,
                      borderRadius: 6, padding: '5px 10px', cursor: 'pointer', fontSize: 12,
                    }}>
                    {p.position} · {p.name}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>DRILL *</label>
              <select className="input-field" value={drillName} onChange={e => {
                setDrillName(e.target.value)
                const d = DRILLS.find(d => d.name === e.target.value)
                if (d) setDrillUnit(d.unit)
              }}>
                {DRILLS.map(d => <option key={d.name} value={d.name}>{d.icon} {d.name}</option>)}
              </select>
            </div>
            {drillName === 'Custom' && (
              <div>
                <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>CUSTOM NAME *</label>
                <input className="input-field" value={customDrillName} onChange={e => setCustomDrillName(e.target.value)} placeholder="Drill name" />
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
              <div>
                <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>SCORE *</label>
                <input className="input-field" type="number" value={drillScore} onChange={e => setDrillScore(e.target.value)} placeholder="0" />
              </div>
              <div>
                <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>UNIT</label>
                <input className="input-field" value={drillUnit} onChange={e => setDrillUnit(e.target.value)} />
              </div>
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>NOTES</label>
              <input className="input-field" value={drillNotes} onChange={e => setDrillNotes(e.target.value)} placeholder="Optional observations..." />
            </div>
            {status && <p style={{ color: 'var(--accent-red)', fontSize: 12 }}>{status}</p>}
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <button className="btn-primary" style={{ flex: 1 }} onClick={logDrillResult}>Log Result</button>
              <button className="btn-ghost" onClick={() => setShowDrillModal(false)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
