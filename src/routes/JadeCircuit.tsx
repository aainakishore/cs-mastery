import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { readSyllabusCoinTotal, readSyllabusCredits, subscribeToSyllabusCredits, syllabusCreditTarget } from '../lib/syllabusCredits'
import { Layout } from '../components/Layout'
import {
  addDays, answerMatches, art, campaign, canOpen, chapters, finishScroll, nearby,
  newJourney, objective, readJade, saveJade, step, submissionLink,
  type Chapter, type Completion, type JadeSave, type Journey, type Point, type Story,
} from '../game/jade'
import { fieldNotes } from '../game/jade-lessons'
import './jade-circuit.css'

const moves = [
  { key: 'ArrowUp', label: 'North', delta: [0, -1] as Point },
  { key: 'ArrowLeft', label: 'West', delta: [-1, 0] as Point },
  { key: 'ArrowDown', label: 'South', delta: [0, 1] as Point },
  { key: 'ArrowRight', label: 'East', delta: [1, 0] as Point },
]

type Panel = { kind: 'intro' | 'scroll' | 'ending' | 'journal' | 'atlas' } | { kind: 'dialogue'; chapter: number }

export function JadeCircuit() {
  const [save, setSave] = useState(readJade)
  const current = useRef(save)
  const [storyID, setStoryID] = useState(campaign.routes[0].id)
  const [panel, setPanel] = useState<Panel | null>(null)
  const activePanel = useRef<Panel | null>(null)
  const story = campaign.routes.find(route => route.id === storyID) ?? campaign.routes[0]
  const journey = save.journeys[story.id]
  const nextStory = campaign.routes[campaign.routes.indexOf(story) + 1]
  const stage = journey ? objective(story, journey) : 0
  const count = useSyncExternalStore(subscribeToSyllabusCredits, readSyllabusCoinTotal)
  const close = () => showPanel(null)

  function showPanel(next: Panel | null) {
    activePanel.current = next
    setPanel(next)
  }

  function update(next: JadeSave) {
    current.current = next
    setSave(next)
    saveJade(next)
  }

  function updateJourney(id: string, next: Journey) {
    update({ ...current.current, journeys: { ...current.current.journeys, [id]: next } })
  }

  function enter() {
    const next = newJourney(story, journey)
    const approached = nearby(story, next.position)
    updateJourney(story.id, { ...next, briefed: approached === 0 })
    showPanel(approached < 0 ? null : { kind: 'dialogue', chapter: approached })
  }

  const handleMovementKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]'))) return
    const move = moves.find(entry => entry.key === event.key)
    const active = current.current.journeys[story.id]
    if (move && active && active.ending === null && !activePanel.current) {
      event.preventDefault()
      walk(story, move.delta)
    }
  })

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => handleMovementKey(event)
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [])

  function walk(route: Story, delta: Point) {
    const prior = current.current.journeys[route.id]
    if (!prior || prior.ending !== null || activePanel.current) return
    const position = step(route, prior.position, delta)
    if (position === prior.position) return
    const approached = nearby(route, position)
    const entered = approached >= 0 && approached !== nearby(route, prior.position)
    updateJourney(route.id, { ...prior, position, briefed: prior.briefed || (entered && approached === prior.stage) })
    if (entered) showPanel({ kind: 'dialogue', chapter: approached })
  }

  function complete(method: Completion['method']) {
    const next = finishScroll(story, current.current, { method, date: Date.now() })
    if (next !== current.current) {
      update(next)
      close()
    }
  }

  return (
    <Layout title="Jade Circuit" back="/" showStudyStatus={false}>
      <main className={journey ? "jade-game jade-game--playing" : "jade-game"}>
        <header className="jade-top">
          <div><h1>Jade Circuit</h1><p>Engineering scrolls across six valleys</p></div>
          <button className="jade-button jade-coins" onClick={() => showPanel({ kind: 'journal' })}>
            <span aria-hidden="true">玉</span> {count} / {syllabusCreditTarget} coins <small>Study journal</small>
          </button>
        </header>
        <nav className="jade-explore" aria-label="Explore Bellvine">
          {import.meta.env.MODE !== 'ios' && <a className="jade-button" href={import.meta.env.BASE_URL + 'courtyard.html'}>Play in 3D · Bellvine courtyard</a>}
          <Link className="jade-button" to="/jade-circuit/story">Illustrated story</Link>
        </nav>
        <p className="jade-path-note">New here? Start with Bellvine Hollow. Each valley opens with a short exercise and builds toward a challenge.</p>
        <nav className="jade-valleys" aria-label="Valleys">
          {campaign.routes.map(route => (
            <button key={route.id} className="jade-button" aria-pressed={story.id === route.id}
              onClick={() => setStoryID(route.id)}>{route.name}</button>
          ))}
        </nav>
        {journey ? (
          <div className="jade-world">
            <div>
              <div className="jade-map-frame">
                <Atlas story={story} journey={journey} />
                <button className="jade-button jade-overview" onClick={() => showPanel({ kind: 'atlas' })}>Valley artwork</button>
              </div>
              {journey.ending === null && (
                <div className="jade-controls" role="group" aria-label="Movement">
                  {moves.map(move => <button className="jade-button" key={move.key}
                    onClick={() => walk(story, move.delta)} aria-label={`Walk ${move.label.toLowerCase()}`}>
                    {move.label}
                  </button>)}
                </div>
              )}
              {journey.ending === null && <p className="jade-keyboard">Use the arrow keys to walk.</p>}
            </div>
            <aside className="jade-side">
              {journey.ending !== null ? <>
                <h2>{story.endings[journey.ending].title}</h2>
                <p>{story.endings[journey.ending].epilogue}</p>
                <button className="jade-button" onClick={() => showPanel({ kind: 'intro' })}>Replay valley</button>
                {nextStory && <button className="jade-button jade-next" onClick={() => setStoryID(nextStory.id)}>Next valley</button>}
              </> : <>
                <p className="jade-kicker">{journey.stage} / {story.chapters.length} scrolls completed</p>
                <h2>{journey.stage === story.chapters.length ? 'The final choice' : story.chapters[stage].title}</h2>
                <p aria-live="polite">{canOpen(story, journey) ? `You’re beside ${story.chapters[stage].host}.`
                  : `Follow the gold marker to ${story.chapters[stage].host} at ${story.chapters[stage].location}.`}</p>
                <button className="jade-button jade-primary" disabled={!canOpen(story, journey)}
                  onClick={() => showPanel({ kind: journey.stage === story.chapters.length ? 'ending' : 'scroll' })}>
                  {journey.stage === story.chapters.length ? 'Choose ending' : 'Open trial scroll'}
                </button>
              </>}
            </aside>
          </div>
        ) : (
          <section className="jade-cover" aria-label={story.name}>
            <img src={art(story.chapters[0].scene)} alt="" />
            <div><p className="jade-kicker">Play as {story.lead}</p><h2>{story.name}</h2><p>{story.intro}</p>
              <button className="jade-button jade-primary" onClick={enter}>Enter valley</button>
            </div>
          </section>
        )}
        {panel?.kind === 'intro' && <Reading title={story.name} close={close}>
          <p>{story.intro}</p><button className="jade-button jade-primary" onClick={enter}>Start a new journey</button>
        </Reading>}
        {panel?.kind === 'dialogue' && journey && <Dialogue key={panel.chapter} story={story}
          chapter={story.chapters[panel.chapter]} dialogIndex={panel.chapter} stage={journey.stage} close={close} />}
        {panel?.kind === 'scroll' && journey && canOpen(story, journey) && journey.stage < story.chapters.length && (
          <Scroll key={story.chapters[journey.stage].id} chapter={story.chapters[journey.stage]}
            complete={complete} close={close} />
        )}
        {panel?.kind === 'ending' && journey && canOpen(story, journey) && (
          <Reading title="Choose an ending" close={close}><p>{story.closing}</p>
            {story.endings.map((ending, index) => <p key={ending.title}><button className="jade-button" onClick={() => {
              updateJourney(story.id, { ...journey, ending: index })
              close()
            }}>{ending.action}</button></p>)}
          </Reading>
        )}
        {panel?.kind === 'atlas' && <Reading title={story.name} close={close}>
          <img className="jade-atlas-art" src={art(story.atlas)} alt={`Illustrated view of ${story.name}`} />
        </Reading>}
        {panel?.kind === 'journal' && <Journal save={save} close={close} />}
      </main>
    </Layout>
  )
}

function Atlas({ story, journey }: { story: Story; journey: Journey }) {
  const width = story.terrain[0].length
  const height = story.terrain.length
  const active = objective(story, journey)
  const names: Record<string, string> = { '#': 'wall', '~': 'water', T: 'grove', '.': 'trail', ' ': 'lawn' }
  const position = ([x, y]: Point) => ({ left: `${(x + 0.5) / width * 100}%`, top: `${(y + 0.76) / height * 100}%` })

  return (
    <div className={`jade-map jade-map--${story.id}`} role="img"
      aria-label={`${story.name} atlas, column ${journey.position[0] + 1}, row ${journey.position[1] + 1}`}
      style={{ aspectRatio: `${width} / ${height}`, backgroundImage: `url(${art(story.atlas)})` }}>
      <div className="jade-tiles" style={{ gridTemplateColumns: `repeat(${width}, 1fr)` }} aria-hidden="true">
        {story.terrain.flatMap((row, y) => [...row].map((tile, x) => <span key={`${x}-${y}`} className={`jade-tile--${names[tile]}`} />))}
      </div>
      {story.landmarks.map((at, index) => <div key={story.chapters[index].id} className="jade-figure" style={position(at)}>
        {index === active && <span className="jade-marker" aria-hidden="true">◆</span>}
        <img src={art(story.chapters[index].sprite)} alt="" />
      </div>)}
      <div className="jade-figure jade-player" style={position(journey.position)}><img src={art(story.sprite)} alt="" /></div>
    </div>
  )
}

function Reading({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => { if (dialog?.open) dialog.close() }
  }, [])

  return (
    <dialog className="jade-dialog" ref={ref} aria-label={title} onCancel={event => { event.preventDefault(); close() }}>
      <header><h2>{title}</h2><button className="jade-button" onClick={close}>Close</button></header>
      <div className="jade-reading">{children}</div>
    </dialog>
  )
}

function Dialogue({ story, chapter, dialogIndex, stage, close }: {
  story: Story; chapter: Chapter; dialogIndex: number; stage: number; close: () => void
}) {
  const [page, setPage] = useState(0)
  const lines = dialogIndex < stage ? [{ speaker: '', text: chapter.consequence }]
    : dialogIndex > stage ? [{ speaker: chapter.host, text: `The scroll can wait. Your next stop is ${story.chapters[stage].location}.` }]
    : [
      ...(chapter.opening ? [{ speaker: '', text: chapter.opening }] : []),
      { speaker: chapter.host, text: chapter.dialogue },
      ...(chapter.reply ? [{ speaker: story.lead, text: chapter.reply }] : []),
    ]
  return <Reading title={chapter.location} close={close}>
    <img className="jade-scene" src={art(chapter.scene)} alt={`Illustrated scene at ${chapter.location}`} />
    <div className="jade-dialogue" aria-live="polite">{lines[page].speaker && <strong>{lines[page].speaker}</strong>}
      <p>{lines[page].text}</p></div>
    <div className="jade-actions">
      <button className="jade-button" disabled={page === 0} onClick={() => setPage(page - 1)}>Back</button>
      <span>{page + 1} / {lines.length}</span>
      <button className="jade-button jade-primary" onClick={() => page + 1 === lines.length ? close() : setPage(page + 1)}>
        {page + 1 === lines.length ? 'Return to atlas' : 'Next panel'}
      </button>
    </div>
  </Reading>
}

function Scroll({ chapter, complete, close }: {
  chapter: Chapter; complete: (method: Completion['method']) => void; close: () => void
}) {
  const [answer, setAnswer] = useState('')
  const [hints, setHints] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [rubric, setRubric] = useState(false)
  const [method, setMethod] = useState<Completion['method'] | null>(null)
  const [url, setURL] = useState('')
  const [accepted, setAccepted] = useState(false)
  const notes = fieldNotes[chapter.id]
  const task = chapter.leetcode
  const validURL = task && submissionLink(url, task.slug)

  return <Reading title={chapter.title} close={close}>
    <p className="jade-kicker">{chapter.module} · {chapter.level}</p>
    {notes && !method && !rubric && <details className="jade-field-notes">
      <summary>Warm up with a smaller example</summary>
      <p>{notes.skill}</p>
      <p>{notes.example}</p>
      <p><strong>Try it</strong> {notes.checkpoint}</p>
      <details><summary>Check the warm-up</summary><p>{notes.solution}</p></details>
    </details>}
    <pre className="jade-setup">{chapter.setup}</pre>
    {chapter.trace && <ol className="jade-trace">{chapter.trace.map((value, index) => <li key={index}>{value}<small>{index}</small></li>)}</ol>}
    <p><strong>{chapter.question}</strong></p>
    {!method && !rubric ? <>
      <form onSubmit={event => {
        event.preventDefault()
        if (!answer.trim()) return
        if (chapter.response.kind === 'rubric') setRubric(true)
        else if (answerMatches(chapter.response, answer)) setMethod('Typed answer')
        else setFeedback('Check the requested result and format, then try again.')
      }}>
        <label className="jade-field">Your answer<textarea value={answer} onChange={event => {
          setAnswer(event.target.value); setFeedback('')
        }} rows={4} /></label>
        <button className="jade-button jade-primary" type="submit" disabled={!answer.trim()}>
          {chapter.response.kind === 'rubric' ? 'Compare with rubric' : 'Check answer'}
        </button>
        {feedback && <p role="status">{feedback}</p>}
      </form>
      {chapter.hints.slice(0, hints).map((hint, index) => <p className="jade-hint" key={hint}><strong>Hint {index + 1}</strong> {hint}</p>)}
      {hints < chapter.hints.length && <button className="jade-button" onClick={() => setHints(hints + 1)}>
        Reveal hint {hints + 1} of {chapter.hints.length}
      </button>}
      {task && <details className="jade-evidence"><summary>Use an Accepted LeetCode submission</summary>
        <p><a href={`https://leetcode.com/problems/${task.slug}/`} target="_blank" rel="noreferrer">
          LeetCode {task.number} · {task.title}</a></p><p>{task.note}</p>
        <label className="jade-field">Submission detail link<input type="url" value={url} onChange={event => {
          setURL(event.target.value); setAccepted(false)
        }} /></label>
        <label className="jade-check"><input type="checkbox" checked={accepted} onChange={event => setAccepted(event.target.checked)} />
          I verified this submission is Accepted for problem {task.number}.</label>
        <p>Recorded as self-reported evidence.</p>
        <button className="jade-button" disabled={!validURL || !accepted}
          onClick={() => setMethod('LeetCode · self-reported')}>Log Accepted submission</button>
      </details>}
    </> : (
      <section className="jade-solution">
        {rubric && chapter.response.kind === 'rubric' && <><h3>Compare your response</h3><blockquote>{answer}</blockquote>
          <ul>{chapter.response.criteria.map(criterion => <li key={criterion}>{criterion}</li>)}</ul></>}
        <h3>Worked explanation</h3><p>{chapter.walkthrough}</p>
        <h3>Independent practice</h3><p>{chapter.practice}</p>
        <ul>{chapter.checks.map(check => <li key={check}>{check}</li>)}</ul>
        {method ? <><p>{chapter.consequence}</p><button className="jade-button jade-primary" onClick={() => complete(method)}>
          Continue to atlas
        </button></> : <button className="jade-button jade-primary" onClick={() => setMethod('Rubric self-review')}>
          I compared my response with the rubric
        </button>}
      </section>
    )}
  </Reading>
}

function Journal({ save, close }: { save: JadeSave; close: () => void }) {
  const { total, tracks } = readSyllabusCredits()
  const entries = chapters.filter(chapter => save.completions[chapter.id])
  const dateLabel = (date: Date) => date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  return <Reading title="Jade study journal" close={close}>
    <h3>{total} / {syllabusCreditTarget} Jade Coins</h3>
    <p>Earn coins by recording completed syllabus work in CS Mastery.</p>
    <ul>{tracks.map(track => <li key={track.id}>{track.title} · {track.coins} / {track.minimum}</li>)}</ul>
    <p><Link to="/syllabus">View syllabus credits and eligible work</Link></p>
    <h3>Scroll reviews</h3>
    {!entries.length && <p>Complete a scroll to begin your review schedule.</p>}
    {entries.map(chapter => <details className="jade-evidence" key={chapter.id}>
      <summary>{chapter.title}</summary>
      <p>{save.completions[chapter.id].method}</p>
      <ul>{campaign.reviews.map(review => <li key={review.days}>
        {dateLabel(addDays(save.completions[chapter.id].date, review.days))} · {review.task}
      </li>)}</ul>
    </details>)}
  </Reading>
}
