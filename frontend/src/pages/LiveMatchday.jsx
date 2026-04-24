import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'
import Modal from '../components/ui/Modal'

const POSITIONS = ['GK','CB','LB','RB','CDM','CM','CAM','LW','RW','ST']

const POSITION_GROUPS = {
  GK: 'goalkeeper',
  CB: 'defender', LB: 'defender', RB: 'defender',
  CDM: 'midfielder', CM: 'midfielder', CAM: 'midfielder',
  LW: 'attacker', RW: 'attacker', ST: 'attacker',
}

const STAT_DEFS = {
  goalkeeper: [
    { key: 'save', label: 'Save', icon: '🧤', color: 'var(--accent)' },
    { key: 'claim', label: 'Claim', icon: '✊', color: 'var(--accent)' },
    { key: 'goal_conceded', label: 'Goal Conceded', icon: '🥅', color: 'var(--accent-red)' },
    { key: 'clearance', label: 'Clearance', icon: '👟', color: 'var(--text-muted)' },
    { key: 'distribution', label: 'Good Distribution', icon: '🎯', color: 'var(--accent)' },
    { key: 'foul_committed', label: 'Foul Committed', icon: '⚠️', color: 'var(--accent-warm)', cls: 'foul' },
    { key: 'yellow_card', label: 'Yellow Card', icon: '🟨', color: 'var(--accent-yellow)', cls: 'card-yellow' },
    { key: 'red_card', label: 'Red Card', icon: '🟥', color: 'var(--accent-red)', cls: 'card-red' },
  ],
  defender: [
    { key: 'tackle', label: 'Tackle Won', icon: '💪', color: 'var(--accent)' },
    { key: 'clearance', label: 'Clearance', icon: '👟', color: 'var(--accent)' },
    { key: 'interception', label: 'Interception', icon: '🚫', color: 'var(--accent)' },
    { key: 'block', label: 'Block', icon: '🛡️', color: 'var(--accent)' },
    { key: 'aerial_won', label: 'Aerial Won', icon: '⬆️', color: 'var(--accent)' },
    { key: 'goal', label: 'Goal', icon: '⚽', color: 'var(--accent-green)', cls: 'goal' },
    { key: 'assist', label: 'Assist', icon: '🎯', color: 'var(--accent-green)' },
    { key: 'shot_on_target', label: 'Shot on Target', icon: '🎯', color: 'var(--accent-green)' },
    { key: 'foul_committed', label: 'Foul Committed', icon: '⚠️', color: 'var(--accent-warm)', cls: 'foul' },
    { key: 'foul_drawn', label: 'Foul Drawn', icon: '🤝', color: 'var(--accent)' },
    { key: 'yellow_card', label: 'Yellow Card', icon: '🟨', color: 'var(--accent-yellow)', cls: 'card-yellow' },
    { key: 'red_card', label: 'Red Card', icon: '🟥', color: 'var(--accent-red)', cls: 'card-red' },
    { key: 'dispossessed', label: 'Dispossessed', icon: '😤', color: 'var(--accent-red)' },
    { key: 'offside', label: 'Offside', icon: '🚩', color: 'var(--accent-yellow)' },
  ],
  midfielder: [
    { key: 'goal', label: 'Goal', icon: '⚽', color: 'var(--accent-green)', cls: 'goal' },
    { key: 'assist', label: 'Assist', icon: '🎯', color: 'var(--accent-green)' },
    { key: 'key_pass', label: 'Key Pass', icon: '🔑', color: 'var(--accent)' },
    { key: 'shot_on_target', label: 'Shot on Target', icon: '🎯', color: 'var(--accent-green)' },
    { key: 'shot_off_target', label: 'Shot Off Target', icon: '↗️', color: 'var(--text-muted)' },
    { key: 'chance_missed', label: 'Chance Missed', icon: '😬', color: 'var(--accent-red)' },
    { key: 'tackle', label: 'Tackle Won', icon: '💪', color: 'var(--accent)' },
    { key: 'interception', label: 'Interception', icon: '🚫', color: 'var(--accent)' },
    { key: 'dribble_success', label: 'Dribble Success', icon: '🏃', color: 'var(--accent-green)' },
    { key: 'dribble_fail', label: 'Dribble Fail', icon: '💨', color: 'var(--accent-red)' },
    { key: 'cross', label: 'Cross', icon: '↪️', color: 'var(--accent)' },
    { key: 'clearance', label: 'Clearance', icon: '👟', color: 'var(--text-muted)' },
    { key: 'foul_committed', label: 'Foul Committed', icon: '⚠️', color: 'var(--accent-warm)', cls: 'foul' },
    { key: 'foul_drawn', label: 'Foul Drawn', icon: '🤝', color: 'var(--accent)' },
    { key: 'yellow_card', label: 'Yellow Card', icon: '🟨', color: 'var(--accent-yellow)', cls: 'card-yellow' },
    { key: 'red_card', label: 'Red Card', icon: '🟥', color: 'var(--accent-red)', cls: 'card-red' },
    { key: 'dispossessed', label: 'Dispossessed', icon: '😤', color: 'var(--accent-red)' },
  ],
  attacker: [
    { key: 'goal', label: 'Goal', icon: '⚽', color: 'var(--accent-green)', cls: 'goal' },
    { key: 'assist', label: 'Assist', icon: '🎯', color: 'var(--accent-green)' },
    { key: 'shot_on_target', label: 'Shot on Target', icon: '🎯', color: 'var(--accent-green)' },
    { key: 'shot_off_target', label: 'Shot Off Target', icon: '↗️', color: 'var(--text-muted)' },
    { key: 'chance_missed', label: 'Chance Missed', icon: '😬', color: 'var(--accent-red)' },
    { key: 'dribble_success', label: 'Dribble Success', icon: '🏃', color: 'var(--accent-green)' },
    { key: 'dribble_fail', label: 'Dribble Fail', icon: '💨', color: 'var(--accent-red)' },
    { key: 'key_pass', label: 'Key Pass', icon: '🔑', color: 'var(--accent)' },
    { key: 'aerial_won', label: 'Aerial Won', icon: '⬆️', color: 'var(--accent)' },
    { key: 'cross', label: 'Cross', icon: '↪️', color: 'var(--accent)' },
    { key: 'foul_drawn', label: 'Foul Drawn', icon: '🤝', color: 'var(--accent)' },
    { key: 'foul_committed', label: 'Foul Committed', icon: '⚠️', color: 'var(--accent-warm)', cls: 'foul' },
    { key: 'offside', label: 'Offside', icon: '🚩', color: 'var(--accent-yellow)' },
    { key: 'dispossessed', label: 'Dispossessed', icon: '😤', color: 'var(--accent-red)' },
    { key: 'yellow_card', label: 'Yellow Card', icon: '🟨', color: 'var(--accent-yellow)', cls: 'card-yellow' },
    { key: 'red_card', label: 'Red Card', icon: '🟥', color: 'var(--accent-red)', cls: 'card-red' },
  ],
}

const ALL_STATS = [...new Map(Object.values(STAT_DEFS).flat().map(s => [s.key, s])).values()]

const EVENT_COLORS = {
  goal: 'var(--accent-green)', assist: 'var(--accent-green)',
  yellow_card: 'var(--accent-yellow)', red_card: 'var(--accent-red)',
  foul_committed: 'var(--accent-warm)', foul_drawn: 'var(--accent-warm)',
  save: 'var(--accent)', tackle: 'var(--accent)',
  chance_missed: 'var(--accent-red)', shot_on_target: '#a8e6cf',
  clearance: 'var(--text-muted)', interception: 'var(--accent)',
  dispossessed: 'var(--accent-red)', offside: 'var(--accent-yellow)',
}

function fmtTime(secs) {
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
}

export default function LiveMatchday() {
  const [phase, setPhase] = useState('setup')
  const [matchName, setMatchName] = useState('')
  const [homeTeamName, setHomeTeamName] = useState('')
  const [awayTeamName, setAwayTeamName] = useState('')
  const [skipOpponent, setSkipOpponent] = useState(false)
  const [existingTeams, setExistingTeams] = useState([])
  const [homeTeam, setHomeTeam] = useState(null)
  const [awayTeam, setAwayTeam] = useState(null)
  const [homePlayers, setHomePlayers] = useState([])
  const [awayPlayers, setAwayPlayers] = useState([])
  const [match, setMatch] = useState(null)

  const [showAddPlayer, setShowAddPlayer] = useState(false)
  const [addingFor, setAddingFor] = useState('home')
  const [newPlayerName, setNewPlayerName] = useState('')
  const [newPlayerPos, setNewPlayerPos] = useState('ST')
  const [newPlayerNum, setNewPlayerNum] = useState('')

  const [timerRunning, setTimerRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [half, setHalf] = useState(1)
  const timerRef = useRef(null)

  const [timeline, setTimeline] = useState([])
  const [showEventModal, setShowEventModal] = useState(false)
  const [pendingEventType, setPendingEventType] = useState(null)
  const [selectedPlayer, setSelectedPlayer] = useState(null)
  const [selectedTeamForEvent, setSelectedTeamForEvent] = useState('home')
  const [eventNotes, setEventNotes] = useState('')

  const [homeScore, setHomeScore] = useState(0)
  const [awayScore, setAwayScore] = useState(0)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    supabase.from('teams').select('*').then(({ data }) => {
      if (data) setExistingTeams(data)
    })
  }, [])

  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => {
        setElapsed(e => {
          const next = e + 1
          if (next % 30 === 0 && match) {
            supabase.from('matches').update({ match_time_seconds: next, half }).eq('id', match.id)
          }
          return next
        })
      }, 1000)
    } else {
      clearInterval(timerRef.current)
    }
    return () => clearInterval(timerRef.current)
  }, [timerRunning, match, half])

  async function loadOrCreateTeam(name) {
    const existing = existingTeams.find(t => t.name.toLowerCase() === name.toLowerCase())
    if (existing) return existing
    const { data, error } = await supabase.from('teams').insert({ name }).select().single()
    if (error) throw error
    return data
  }

  async function loadPlayers(teamId) {
    const { data } = await supabase.from('players').select('*').eq('team_id', teamId).order('position')
    return data || []
  }

  async function handleStartMatch() {
    if (!matchName || !homeTeamName || (!skipOpponent && !awayTeamName)) {
      setStatus('Please fill in all required fields.')
      return
    }
    setLoading(true)
    setStatus('')
    try {
      const home = await loadOrCreateTeam(homeTeamName)
      const away = skipOpponent
        ? { id: null, name: awayTeamName || 'Opponent' }
        : await loadOrCreateTeam(awayTeamName)

      setHomeTeam(home)
      setAwayTeam(away)

      const hPlayers = await loadPlayers(home.id)
      setHomePlayers(hPlayers)
      const aPlayers = away.id ? await loadPlayers(away.id) : []
      setAwayPlayers(aPlayers)

      const { data: matchData, error } = await supabase.from('matches').insert({
        name: matchName,
        home_team_id: home.id,
        away_team_id: away.id,
        status: 'live',
        date: new Date().toISOString(),
      }).select().single()

      if (error) throw error
      setMatch(matchData)
      setPhase('live')
    } catch (e) {
      setStatus('Error: ' + e.message)
    }
    setLoading(false)
  }

  async function addPlayer() {
    if (!newPlayerName) return
    const teamId = addingFor === 'home' ? homeTeam?.id : awayTeam?.id
    if (!teamId) { setStatus('Cannot add player — this team has no profile.'); return }
    const { data, error } = await supabase.from('players').insert({
      team_id: teamId,
      name: newPlayerName,
      position: newPlayerPos,
      jersey_number: newPlayerNum ? parseInt(newPlayerNum) : null,
    }).select().single()
    if (error) { setStatus(error.message); return }
    if (addingFor === 'home') setHomePlayers(p => [...p, data])
    else setAwayPlayers(p => [...p, data])
    setNewPlayerName(''); setNewPlayerNum(''); setNewPlayerPos('ST')
    setShowAddPlayer(false)
  }

  function openEventModal(eventType) {
    setPendingEventType(eventType)
    setSelectedPlayer(null)
    setEventNotes('')
    setShowEventModal(true)
  }

  async function logEvent() {
    const minute = Math.floor(elapsed / 60)
    const second = elapsed % 60
    const isHome = selectedTeamForEvent === 'home'

    const eventData = {
      match_id: match.id,
      player_id: selectedPlayer?.id || null,
      player_name: selectedPlayer?.name || (skipOpponent && !isHome ? 'Opponent' : null),
      team_id: isHome ? homeTeam?.id : awayTeam?.id,
      event_type: pendingEventType,
      minute, second, half,
      notes: eventNotes || null,
    }

    const { data, error } = await supabase.from('match_events').insert(eventData).select().single()
    if (error) { setStatus(error.message); return }

    if (pendingEventType === 'goal') {
      if (isHome) {
        const ns = homeScore + 1
        setHomeScore(ns)
        await supabase.from('matches').update({ home_score: ns }).eq('id', match.id)
      } else {
        const ns = awayScore + 1
        setAwayScore(ns)
        await supabase.from('matches').update({ away_score: ns }).eq('id', match.id)
      }
    }

    const stat = ALL_STATS.find(s => s.key === pendingEventType)
    setTimeline(t => [{
      ...data,
      label: stat?.label || pendingEventType,
      icon: stat?.icon || '•',
      color: EVENT_COLORS[pendingEventType] || 'var(--accent)',
      playerName: selectedPlayer?.name || 'Opponent',
      teamName: isHome ? homeTeam?.name : awayTeam?.name,
    }, ...t])

    setShowEventModal(false)
  }

  async function endMatch() {
    setTimerRunning(false)
    await supabase.from('matches').update({ status: 'finished', match_time_seconds: elapsed }).eq('id', match.id)
    setPhase('finished')
  }

  function getStatsForPlayer(player) {
    if (!player) return ALL_STATS
    const group = POSITION_GROUPS[player.position] || 'midfielder'
    return STAT_DEFS[group]
  }

  const currentPlayers = selectedTeamForEvent === 'home' ? homePlayers : awayPlayers

  if (phase === 'setup') {
    return (
      <div style={{ maxWidth: 600, margin: '40px auto', padding: '0 20px' }}>
        <h1 className="font-display" style={{ fontSize: 40, color: 'var(--accent)', marginBottom: 8 }}>LIVE MATCHDAY</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 32, fontSize: 13 }}>
          Set up your match. Returning teams auto-load their squad.
        </p>

        <div className="glass-card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.1em', display: 'block', marginBottom: 6 }}>MATCH NAME *</label>
            <input className="input-field" placeholder="e.g. Academy Cup — Quarter Final" value={matchName} onChange={e => setMatchName(e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.1em', display: 'block', marginBottom: 6 }}>HOME TEAM *</label>
              <input className="input-field" placeholder="Your team name" value={homeTeamName} onChange={e => setHomeTeamName(e.target.value)} list="team-list" />
              <datalist id="team-list">{existingTeams.map(t => <option key={t.id} value={t.name} />)}</datalist>
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.1em', display: 'block', marginBottom: 6 }}>
                AWAY TEAM {skipOpponent ? '(optional)' : '*'}
              </label>
              <input className="input-field" placeholder="Opponent name" value={awayTeamName} onChange={e => setAwayTeamName(e.target.value)} disabled={skipOpponent} list="team-list" />
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13, color: 'var(--text-muted)' }}>
            <input type="checkbox" checked={skipOpponent} onChange={e => setSkipOpponent(e.target.checked)}
              style={{ accentColor: 'var(--accent)', width: 16, height: 16 }} />
            Skip opponent squad — scouting mode (track select players only)
          </label>

          {status && <p style={{ color: 'var(--accent-red)', fontSize: 13 }}>{status}</p>}

          <button className="btn-primary" onClick={handleStartMatch} disabled={loading} style={{ marginTop: 8 }}>
            {loading ? 'Setting up...' : '⚡ Start Match'}
          </button>
        </div>

        {existingTeams.length > 0 && (
          <div style={{ marginTop: 24 }}>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, letterSpacing: '0.1em' }}>KNOWN TEAMS</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {existingTeams.map(t => (
                <span key={t.id} className="badge" style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)', color: 'var(--text-muted)', padding: '4px 12px' }}>
                  {t.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  if (phase === 'live') {
    return (
      <div style={{ padding: '16px 20px', maxWidth: 1400, margin: '0 auto' }}>

        {/* Scoreboard */}
        <div className="glass-card" style={{ padding: '16px 24px', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 2 }}>HOME</div>
              <div className="font-display" style={{ fontSize: 16 }}>{homeTeam?.name}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div className="font-display" style={{ fontSize: 44, color: 'var(--accent)', lineHeight: 1 }}>{homeScore} – {awayScore}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono', marginTop: 2 }}>
                {half === 1 ? '1ST' : '2ND'} HALF · {fmtTime(elapsed)}
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 2 }}>AWAY</div>
              <div className="font-display" style={{ fontSize: 16 }}>{awayTeam?.name}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn-primary" onClick={() => setTimerRunning(r => !r)}>
              {timerRunning ? '⏸ Pause' : '▶ Start'}
            </button>
            {half === 1 && (
              <button className="btn-ghost" onClick={() => { setTimerRunning(false); setHalf(2); setElapsed(45 * 60) }}>
                Half Time
              </button>
            )}
            <button className="btn-ghost" style={{ color: 'var(--accent-red)', borderColor: 'rgba(255,71,87,0.4)' }} onClick={endMatch}>
              End Match
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16 }}>
          <div>
            {/* Team & Player selector */}
            <div className="glass-card" style={{ padding: 16, marginBottom: 12 }}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                <button className="btn-ghost" onClick={() => { setSelectedTeamForEvent('home'); setSelectedPlayer(null) }}
                  style={{ borderColor: selectedTeamForEvent === 'home' ? 'var(--accent)' : undefined, color: selectedTeamForEvent === 'home' ? 'var(--accent)' : undefined, padding: '6px 14px', fontSize: 13 }}>
                  {homeTeam?.name}
                </button>
                <button className="btn-ghost" onClick={() => { setSelectedTeamForEvent('away'); setSelectedPlayer(null) }}
                  style={{ borderColor: selectedTeamForEvent === 'away' ? 'var(--accent)' : undefined, color: selectedTeamForEvent === 'away' ? 'var(--accent)' : undefined, padding: '6px 14px', fontSize: 13 }}>
                  {awayTeam?.name}
                </button>
                <button className="btn-ghost" style={{ marginLeft: 'auto', fontSize: 12, padding: '6px 12px' }}
                  onClick={() => { setAddingFor(selectedTeamForEvent); setShowAddPlayer(true) }}>
                  + Add Player
                </button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {currentPlayers.map(p => (
                  <button key={p.id} onClick={() => setSelectedPlayer(prev => prev?.id === p.id ? null : p)}
                    style={{
                      background: selectedPlayer?.id === p.id ? 'var(--accent)' : 'var(--glass)',
                      color: selectedPlayer?.id === p.id ? 'var(--pitch)' : 'var(--text-primary)',
                      border: `1px solid ${selectedPlayer?.id === p.id ? 'var(--accent)' : 'var(--glass-border)'}`,
                      borderRadius: 6, padding: '5px 10px', cursor: 'pointer', fontSize: 12, fontWeight: 500,
                      transition: 'all 0.15s',
                    }}>
                    <span style={{ opacity: 0.6, fontSize: 10, marginRight: 3 }}>{p.position}</span>
                    {p.jersey_number ? `#${p.jersey_number} ` : ''}{p.name}
                  </button>
                ))}
                {currentPlayers.length === 0 && (
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No players yet — click + Add Player</p>
                )}
              </div>
            </div>

            {/* Stat buttons */}
            <div className="glass-card" style={{ padding: 16 }}>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 12 }}>
                {selectedPlayer
                  ? `LOGGING FOR: ${selectedPlayer.name} (${selectedPlayer.position})`
                  : 'SELECT A PLAYER ABOVE — OR LOG A GENERAL EVENT'}
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(155px, 1fr))', gap: 8 }}>
                {(selectedPlayer ? getStatsForPlayer(selectedPlayer) : ALL_STATS).map(stat => (
                  <button key={stat.key} className={`stat-btn ${stat.cls || ''}`}
                    onClick={() => openEventModal(stat.key)}>
                    <span>{stat.icon}</span>
                    <span>{stat.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="glass-card scrollbar-thin" style={{ padding: 16, overflowY: 'auto', maxHeight: 'calc(100vh - 180px)' }}>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 12 }}>
              TIMELINE ({timeline.length})
            </p>
            {timeline.length === 0 && <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Events appear here...</p>}
            {timeline.map((ev, i) => (
              <div key={ev.id || i} className="timeline-event">
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: 'var(--text-muted)', minWidth: 28, paddingTop: 2 }}>
                  {ev.minute}'
                </div>
                <div style={{ fontSize: 14 }}>{ev.icon}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: ev.color }}>{ev.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {ev.playerName} · {ev.teamName}
                  </div>
                  {ev.notes && <div style={{ fontSize: 10, color: 'var(--text-muted)', fontStyle: 'italic' }}>{ev.notes}</div>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add Player Modal */}
        {showAddPlayer && (
          <Modal title={`ADD PLAYER — ${addingFor === 'home' ? homeTeam?.name : awayTeam?.name}`} onClose={() => setShowAddPlayer(false)}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>NAME *</label>
                <input className="input-field" value={newPlayerName} onChange={e => setNewPlayerName(e.target.value)} placeholder="Player name" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>POSITION *</label>
                  <select className="input-field" value={newPlayerPos} onChange={e => setNewPlayerPos(e.target.value)}>
                    {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>JERSEY #</label>
                  <input className="input-field" type="number" value={newPlayerNum} onChange={e => setNewPlayerNum(e.target.value)} placeholder="Optional" />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <button className="btn-primary" style={{ flex: 1 }} onClick={addPlayer}>Add Player</button>
                <button className="btn-ghost" onClick={() => setShowAddPlayer(false)}>Cancel</button>
              </div>
              {status && <p style={{ color: 'var(--accent-red)', fontSize: 12 }}>{status}</p>}
            </div>
          </Modal>
        )}

        {/* Event Modal */}
        {showEventModal && (
          <Modal title={`LOG — ${ALL_STATS.find(s => s.key === pendingEventType)?.label || pendingEventType}`} onClose={() => setShowEventModal(false)}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-ghost" onClick={() => { setSelectedTeamForEvent('home'); setSelectedPlayer(null) }}
                  style={{ borderColor: selectedTeamForEvent === 'home' ? 'var(--accent)' : undefined, color: selectedTeamForEvent === 'home' ? 'var(--accent)' : undefined, fontSize: 13, padding: '6px 14px' }}>
                  {homeTeam?.name}
                </button>
                <button className="btn-ghost" onClick={() => { setSelectedTeamForEvent('away'); setSelectedPlayer(null) }}
                  style={{ borderColor: selectedTeamForEvent === 'away' ? 'var(--accent)' : undefined, color: selectedTeamForEvent === 'away' ? 'var(--accent)' : undefined, fontSize: 13, padding: '6px 14px' }}>
                  {awayTeam?.name}
                </button>
              </div>

              <div>
                <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 8 }}>SELECT PLAYER</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {currentPlayers.map(p => (
                    <button key={p.id} onClick={() => setSelectedPlayer(prev => prev?.id === p.id ? null : p)}
                      style={{
                        background: selectedPlayer?.id === p.id ? 'var(--accent)' : 'var(--glass)',
                        color: selectedPlayer?.id === p.id ? 'var(--pitch)' : 'var(--text-primary)',
                        border: `1px solid ${selectedPlayer?.id === p.id ? 'var(--accent)' : 'var(--glass-border)'}`,
                        borderRadius: 6, padding: '5px 10px', cursor: 'pointer', fontSize: 12,
                      }}>
                      {p.position} · {p.name}
                    </button>
                  ))}
                  {(skipOpponent || currentPlayers.length === 0) && selectedTeamForEvent === 'away' && (
                    <button onClick={() => setSelectedPlayer({ id: null, name: 'Opponent', position: 'Unknown' })}
                      style={{ background: selectedPlayer?.name === 'Opponent' ? 'var(--accent-warm)' : 'var(--glass)', color: selectedPlayer?.name === 'Opponent' ? 'var(--pitch)' : 'var(--text-muted)', border: '1px solid var(--glass-border)', borderRadius: 6, padding: '5px 10px', cursor: 'pointer', fontSize: 12 }}>
                      Generic Opponent
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>NOTES (optional)</label>
                <input className="input-field" placeholder="e.g. long range, header, penalty..." value={eventNotes} onChange={e => setEventNotes(e.target.value)} />
              </div>

              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, color: 'var(--accent)', background: 'var(--glass)', borderRadius: 6, padding: '8px 12px' }}>
                ⏱ {fmtTime(elapsed)} · Half {half}
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-primary" style={{ flex: 1 }} onClick={logEvent}>Log Event</button>
                <button className="btn-ghost" onClick={() => setShowEventModal(false)}>Cancel</button>
              </div>
              {status && <p style={{ color: 'var(--accent-red)', fontSize: 12 }}>{status}</p>}
            </div>
          </Modal>
        )}
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 600, margin: '80px auto', padding: '0 20px', textAlign: 'center' }}>
      <div className="font-display" style={{ fontSize: 56, color: 'var(--accent-green)', marginBottom: 8 }}>FULL TIME</div>
      <div className="font-display" style={{ fontSize: 28, marginBottom: 8 }}>{homeTeam?.name}</div>
      <div className="font-display" style={{ fontSize: 48, color: 'var(--accent)', marginBottom: 8 }}>{homeScore} – {awayScore}</div>
      <div className="font-display" style={{ fontSize: 28, marginBottom: 24 }}>{awayTeam?.name}</div>
      <p style={{ color: 'var(--text-muted)', marginBottom: 32, fontSize: 13 }}>
        Match saved. {timeline.length} events logged.
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
        <button className="btn-primary" onClick={() => window.location.href = '/vault'}>Open Vault</button>
        <button className="btn-ghost" onClick={() => { setPhase('setup'); setElapsed(0); setHalf(1); setHomeScore(0); setAwayScore(0); setTimeline([]); setMatch(null) }}>
          New Match
        </button>
      </div>
    </div>
  )
}
