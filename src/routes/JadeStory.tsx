import { lazy, Suspense } from 'react'
import { delivery, ease, mouth } from '../game/performance'
import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, ChevronRight, Expand, Footprints, ScrollText, ZoomIn, ZoomOut } from 'lucide-react'
import {
  addDays, answerMatches, art, campaign, canOpen, chapters, chooseEnding, finishScroll, nearby,
  newJourney, objective, readJade, saveJade, step, submissionLink,
  type Chapter, type Completion, type JadeSave, type Journey, type Point, type Story,
} from '../game/jade'
import { fieldNotes } from '../game/jade-lessons'
import { courtyard, trailTo } from '../game/trail'
import { Scenery } from './Scenery'
import { readDiscoveries } from '../game/scenery'
import { BellvineEpilogue, BellvineGuide, BellvineTrial, Sky, SkyControls, type Weather } from './Bellvine'
import './jade-story.css'

const Court = lazy(() => import('./Court'))
const moves = [
  { key: 'ArrowLeft', delta: [-1, 0] as Point },
  { key: 'ArrowUp', delta: [0, -1] as Point },
  { key: 'ArrowDown', delta: [0, 1] as Point },
  { key: 'ArrowRight', delta: [1, 0] as Point },
]

type Panel = { kind: 'intro' | 'scroll' | 'ending' | 'journal' | 'atlas' | 'epilogue' } |
  { kind: 'dialogue' | 'reward'; chapter: number }

const cover = (story: Story) => art(`Cover-${story.id}.jpg`)
const garden = (story: Story, sky: Weather = "Dusk") => art(story.id === "bellvine" && sky !== "Dusk" ? `Bellvine-${sky}.jpg` : `Garden-${story.id}.jpg`)

// Frame centers and cuts are percentages of the sheet width. A longer
// stride needs a wider crop at boot level than at the shoulders.
interface WalkCycle {
  step: number
  centers: number[]
  cuts: number[]
  boots?: number[]
}
const cycles: Record<string, WalkCycle> = {
  bellvine: { step: 195, centers: [13, 38, 63, 88], cuts: [0, 26, 50, 75, 100] },
  veiled: { step: 150, centers: [15, 39, 64, 90], cuts: [0, 27, 49, 77, 100], boots: [0, 31, 49, 81, 100] },
  crane: { step: 215, centers: [15, 39, 64, 89], cuts: [0, 30, 49, 79, 100] },
  silk: { step: 175, centers: [13.5, 38, 63.5, 89], cuts: [0, 29, 49, 78, 100] },
  gilt: { step: 240, centers: [13, 37, 62, 87], cuts: [0, 26, 49, 76, 100] },
  secondDawn: { step: 205, centers: [14, 39, 64, 89], cuts: [0, 30, 50, 78, 100] },
}

function selectedValley() {
  try {
    const saved = localStorage.getItem('csm:lastValley')
    return campaign.routes.find(s => s.id === saved) ?? campaign.routes[0]
  } catch {
    return campaign.routes[0]
  }
}

export function JadeCircuit({ homeURL = '/' }: { homeURL?: string }) {
  const [inCourt, setCourt] = useState(false)
  const [save, setSave] = useState(readJade)
  const current = useRef(save)
  const [story, setStory] = useState(selectedValley)
  const bellvine = story.id === 'bellvine'
  const [found, setFound] = useState(readDiscoveries)
  const [weather, setWeather] = useState<Weather>('Dusk')
  const [panel, setPanel] = useState<Panel | null>(null)
  const activePanel = useRef<Panel | null>(null)
  const [route, setRoute] = useState<Point[]>([])
  const [viewingShelf, setViewingShelf] = useState(false)
  const journey = save.journeys[story.id]
  const playing = journey && !viewingShelf
  const exploring = journey && (journey.ending === null || bellvine)
  const nextStory = campaign.routes[campaign.routes.indexOf(story) + 1]
  const stage = journey ? objective(story, journey) : 0
  const count = Object.keys(save.completions).length
  const close = () => showPanel(null)

  function selectValley(route: Story) {
    showPanel(null)
    setStory(route)
    setViewingShelf(true)
    window.scrollTo(0, 0)
    try { localStorage.setItem('csm:lastValley', route.id) } catch { /* No persistent storage. */ }
  }
  function showPanel(next: Panel | null) {
    setRoute([])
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
    setViewingShelf(false)
    window.scrollTo(0, 0)
    if (journey && panel?.kind !== 'intro') {
      if (bellvine && journey.ending !== null) showPanel({ kind: 'epilogue' })
      return
    }
    const next = newJourney(story, journey)
    const approached = nearby(story, next.position)
    updateJourney(story.id, { ...next, briefed: approached === 0 })
    showPanel(approached < 0 ? null : { kind: 'dialogue', chapter: approached })
  }

  function walk(route: Story, delta: Point, mode: 'manual' | 'passing' | 'arrival' = 'manual') {
    if (mode === 'manual') setRoute([])
    const prior = current.current.journeys[route.id]
    if (!prior || !exploring || activePanel.current) return
    const position = step(route, prior.position, delta)
    if (position === prior.position) return
    const approached = nearby(route, position)
    const entered = prior.ending === null && approached >= 0 && mode !== 'passing' &&
      (mode === 'arrival' || approached !== nearby(route, prior.position))
    updateJourney(route.id, { ...prior, position, briefed: prior.briefed || (entered && approached === prior.stage) })
    if (entered) showPanel({ kind: 'dialogue', chapter: approached })
  }

  const handleMovementKey = useEffectEvent((event: KeyboardEvent) => {
    if (inCourt || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]'))) return
    const move = moves.find((entry, i) => entry.key === event.key || 'awsd'[i] === event.key)
    const active = current.current.journeys[story.id]
    if (playing && move && active && exploring && !activePanel.current) {
      event.preventDefault()
      walk(story, move.delta)
    }
  })

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => handleMovementKey(event)
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [])

  function complete(method: Completion['method']) {
    const next = finishScroll(story, current.current, { method, date: Date.now() })
    if (next !== current.current) {
      update(next)
      showPanel(bellvine ? { kind: 'reward', chapter: journey.stage } : null)
    }
  }

  function destination(target: Point | number) {
    if (!playing || !exploring || panel) return
    if (journey.ending !== null && typeof target === 'number') {
      showPanel({ kind: 'dialogue', chapter: target })
      return
    }
    if (typeof target === 'number' && nearby(story, journey.position) === target) {
      if (target === journey.stage && !journey.briefed) updateJourney(story.id, { ...journey, briefed: true })
      showPanel({ kind: 'dialogue', chapter: target })
      return
    }
    setRoute(trailTo(story, journey.position, target))
  }
  const advance = useEffectEvent(() => {
    if (!playing || !route.length || panel) return
    const [x, y] = route[0]
    setRoute(route.slice(1))
    walk(story, [x - journey.position[0], y - journey.position[1]], route.length === 1 ? 'arrival' : 'passing')
  })
  useEffect(() => {
    if (!playing || !route.length || panel) return
    const timer = window.setTimeout(advance, cycles[story.id].step)
    return () => window.clearTimeout(timer)
  }, [playing, route, panel, story.id])

  const target = story.chapters[stage] ?? story.chapters[story.chapters.length - 1]
  const trail = playing && stage >= 0 ? trailTo(story, journey.position, stage) : []
  function followTrail() {
    const [x, y] = trail[0]
    walk(story, [x - journey.position[0], y - journey.position[1]])
  }

  if (inCourt) return <main className="story-game" id="app-content">
    <Suspense fallback={<p>Opening courtyard…</p>}><Court close={() => setCourt(false)} /></Suspense>
  </main>
  const exploreCourt = bellvine && <button className="story-button" onClick={() => {setRoute([]);setCourt(true)}}>Explore in 3D</button>
  return (
    <main id="app-content" className="story-game" tabIndex={-1}>
      <div className="story-frame">
        <header className="story-top">
          <Link to={homeURL} className="story-back" aria-label="Jade Circuit"><ArrowLeft size={18} /><span>Back to atlas</span></Link>
          <h1><span className="story-seal" aria-hidden="true">玉</span> Jade Circuit</h1>
          <button className="story-journal" onClick={() => showPanel({ kind: 'journal' })}>
            <BookOpen size={18} /><span>Study journal</span><small>{count} / {chapters.length} scrolls</small>
          </button>
        </header>
        {playing ? (
          <>
            <div className="story-section">
              <button className="story-back" onClick={() => { setRoute([]); setViewingShelf(true) }}><ArrowLeft size={17} />All valleys</button>
              <h2>{story.name}</h2>{exploreCourt}
            </div>
            <div className={bellvine ? 'story-world bv-world' : 'story-world'}>
              <div>
                <div className="story-map-frame">
                  <Atlas story={story} journey={journey} trail={route.length ? route : trail}
                    found={found} setFound={setFound} weather={weather}
                    destination={destination} onInspect={() => setRoute([])} />
                  <button className="story-button story-overview" aria-label="Valley artwork" title="Valley artwork"
                    onClick={() => showPanel({ kind: 'atlas' })}><Expand size={18} /></button>
                </div>
                {bellvine && <SkyControls value={weather} select={setWeather} />}
                {exploring && (
                  <div className="story-controls"><span className="story-keyboard">WASD or arrow keys to move · Select a destination to walk there</span></div>
                )}
              </div>
              {bellvine ? <BellvineGuide story={story} journey={journey} distance={trail.length} found={found}
                walking={route.length > 0} go={() => destination(stage)} stop={() => setRoute([])}
                open={canOpen(story, journey) ? () => showPanel({ kind: journey.stage === story.chapters.length ? 'ending' : 'scroll' }) : undefined}
                recall={chapter => showPanel({ kind: 'dialogue', chapter })}
                readEnding={() => showPanel({ kind: 'epilogue' })} restart={() => showPanel({ kind: 'intro' })}
                next={nextStory ? () => selectValley(nextStory) : undefined} /> : <aside className="story-side">
                <img src={cover(story)} alt="" />
                <div>
                  <p className="story-kicker">{journey.stage} / {story.chapters.length} scrolls complete</p>
                  {journey.ending !== null ? <>
                    <h2>{story.endings[journey.ending].title}</h2>
                    <p>{story.endings[journey.ending].epilogue}</p>
                    <button className="story-button" onClick={() => showPanel({ kind: 'intro' })}>Replay valley</button>
                    {nextStory && <button className="story-button story-primary" onClick={() => selectValley(nextStory)}>Next valley</button>}
                  </> : <>
                    <h2>{journey.stage === story.chapters.length ? 'The final choice' : target.title}</h2>
                    <p aria-live="polite">{canOpen(story, journey) ? `You’re beside ${target.host} at ${target.location}.`
                      : `Tap the scene or follow the gold trail to ${target.host} at ${target.location}.`}</p>
                    {trail.length ? <button className="story-button story-primary" onClick={followTrail}>
                      <Footprints size={18} /> Next step <small>{trail.length} left</small>
                    </button> : !canOpen(story, journey) ?
                      <button className="story-button story-primary" onClick={() => destination(stage)}>Talk to {target.host}</button> :
                      <button className="story-button story-primary"
                      onClick={() => showPanel({ kind: journey.stage === story.chapters.length ? 'ending' : 'scroll' })}>
                      <ScrollText size={18} /> {journey.stage === story.chapters.length ? 'Choose ending' : 'Open trial scroll'}
                    </button>}
                  </>}
                </div>
              </aside>}
            </div>
          </>
        ) : <>
          <section className="story-cover" aria-label={story.name} aria-live="polite">
            <img src={cover(story)} alt="" fetchPriority="high" />
            <LanternLight story={story} />
            <div className="story-copy">
              <p className="story-kicker">Valley 0{campaign.routes.indexOf(story) + 1} <span>✧</span> Play as {story.lead}</p>
              <h2>{story.name}</h2>
              <p>{story.intro}</p>
              <button className="story-button story-primary" onClick={enter}>
                {!journey ? 'Enter valley' : journey.ending === null ? 'Continue journey' : 'View ending'} <ArrowRight size={18} />
              </button> {exploreCourt}
            </div>
          </section>
          <div className="story-section">
            <h2>Choose a valley</h2><span className="story-rule" aria-hidden="true" />
            <span>{campaign.routes.length} stories</span>
          </div>
          <nav className="story-valleys" aria-label="Valleys">
            {campaign.routes.map(route => {
              const done = route.chapters.filter(c => save.completions[c.id]).length
              return <button key={route.id} aria-pressed={story.id === route.id} onClick={() => selectValley(route)}>
                <img src={cover(route)} alt="" />
                <span><strong>{route.name}</strong>
                  <small>{done ? `${done} / ${route.chapters.length} complete` : `${route.chapters.length} scrolls`} <ChevronRight size={14} /></small>
                </span>
              </button>
            })}
          </nav>
        </>}
        {panel?.kind === 'intro' && <Reading title={story.name} close={close}>
          {bellvine && <p>Return to the first trial? Your journal, discoveries and ending collection will stay with you.</p>}
          <p>{story.intro}</p><button className="story-button story-primary" onClick={enter}>Start a new journey</button>
        </Reading>}
        {panel?.kind === 'dialogue' && journey && <Dialogue key={panel.chapter} story={story}
          openScroll={bellvine && panel.chapter === journey.stage && canOpen(story, journey)
            ? () => showPanel({ kind: 'scroll' }) : undefined}
          chapter={story.chapters[panel.chapter]} dialogIndex={panel.chapter} stage={journey.stage} close={close} />}
        {panel?.kind === 'scroll' && journey && canOpen(story, journey) && journey.stage < story.chapters.length && (
          <Scroll key={story.chapters[journey.stage].id} chapter={story.chapters[journey.stage]}
            complete={method => complete(method)} close={close} />
        )}
        {panel?.kind === 'reward' && journey && <Reading title="Scroll restored" close={close}>
          <div className="bv-reward">
            <p className="story-kicker">{journey.stage} / {story.chapters.length} scrolls · {story.chapters[panel.chapter].technique}</p>
            <p>{story.chapters[panel.chapter].consequence}</p>
            <button className="story-button story-primary" onClick={() => {
              if (journey.stage === story.chapters.length) showPanel({ kind: 'ending' })
              else { close(); setRoute(trailTo(story, journey.position, journey.stage)) }
            }}>{journey.stage === story.chapters.length ? 'Choose ending' : 'Walk to ' + target.host} <ArrowRight size={17} /></button>
            <button className="story-button" onClick={close}>Return to atlas</button>
            <details><summary>Worked explanation and practice</summary>
              <Practice chapter={story.chapters[panel.chapter]} />
            </details>
          </div>
        </Reading>}
        {panel?.kind === 'ending' && journey && (canOpen(story, journey) || (bellvine && journey.ending !== null)) && (
          <Reading title="Choose an ending" close={close}>
            {bellvine && <img className="story-scene" src={art('Encounter-2.jpg')} alt="Dawn at the High Bell Shrine" />}
            <p>{story.closing}</p>
            {story.endings.map((ending, index) => <p key={ending.title}><button className="story-button" onClick={() => {
              updateJourney(story.id, chooseEnding(story, journey, index))
              showPanel(bellvine ? { kind: 'epilogue' } : null)
            }}>{ending.action}{journey.seenEndings?.includes(index) && <small>Seen</small>}</button></p>)}
          </Reading>
        )}
        {panel?.kind === 'epilogue' && bellvine && journey && journey.ending !== null &&
          <Reading key="epilogue" title="Valley complete" close={close}>
            <BellvineEpilogue story={story} journey={journey} found={found} leave={close} revisit={() => showPanel({ kind: 'ending' })} />
          </Reading>}
        {panel?.kind === 'atlas' && <Reading title={story.name} close={close}>
          <img className="story-atlas-art" src={garden(story, weather)} alt={`Illustrated view of ${story.name}`} />
          <details><summary>From the archive</summary>
            <img className="story-atlas-art" src={art(story.atlas)} alt={`Original scenery for ${story.name}`} />
          </details>
        </Reading>}
        {panel?.kind === 'journal' && <Journal save={save} close={close} />}
      </div>
    </main>
  )
}

function LanternLight({ story }: { story: Story }) {
  const spring = ['bellvine', 'gilt', 'silk', 'secondDawn'].includes(story.id)
  return <div aria-hidden="true" className="story-lights">
    {Array.from({ length: 22 }, (_, i) =>
      <span key={i} className={spring && i % 3 === 0 ? 'is-petal' : undefined} style={{
        left: `${(i * 37 + 7) % 97}%`, top: `${(i * 17 + 13) % 93}%`,
        animationDelay: `-${(i * 1.81) % 11}s`, animationDuration: `${7 + i % 8}s`,
      }} />)}
  </div>
}

function Atlas({ story, journey, trail, destination, onInspect, found, setFound, weather }: {
  story: Story; journey: Journey; trail: Point[]; destination: (target: Point | number) => void; onInspect: () => void
  found: Set<string>; setFound: (value: Set<string>) => void; weather: Weather
}) {
  const [zoom, setZoom] = useState(false)
  const width = story.terrain[0].length
  const height = story.terrain.length
  const active = objective(story, journey)
  const { project, ground } = courtyard(story)
  const position = (point: Point) => {
    const [x, y] = project(point)
    return { left: `${x * 100}%`, top: `${y * 100}%` }
  }
  const figure = (at: Point) => ({
    ...position(at),
    height: `${(1.32 + at[1] / height * 1.25) / height * 100}%`,
    zIndex: at[1] + 1,
    marginLeft: story.landmarks.some(([x, y]) => x === journey.position[0] && x === at[0] && Math.abs(y - journey.position[1]) < 4)
      ? (at === journey.position ? '2.4%' : '-2.4%') : 0,
  })
  const player = position(journey.position)
  const camera = { transform: zoom ? (story.id === 'bellvine' ? 'scale(2.45)' : 'scale(1.85)') : 'none', transformOrigin: player.left + ' ' + player.top }
  return (
    <>
      <div className="story-map" role="img"
        aria-label={`${story.name} atlas, column ${journey.position[0] + 1}, row ${journey.position[1] + 1}`}
        style={{ aspectRatio: `${width} / ${height}`, backgroundImage: `url(${garden(story, weather)})`, ...camera }}
        onClick={event => {
          if (active < 0 && story.id !== 'bellvine') return
          const box = event.currentTarget.getBoundingClientRect()
          const x = (event.clientX - box.left) / box.width
          const y = (event.clientY - box.top) / box.height
          const host = (event.target as HTMLElement).closest<HTMLElement>('[data-host]')
          if (host) destination(Number(host.dataset.host))
          else destination(ground(x, y))
        }}>
        {story.id === 'bellvine' && <Sky weather={weather} />}
        {(story.id !== 'bellvine' || weather === 'Dusk' || weather === 'Night') && <LanternLight story={story} />}
        {trail.map(point => <span key={point.join()} className="story-step" style={position(point)} />)}
        {story.landmarks.map((at, index) => <div key={story.chapters[index].id} className="story-figure" data-host={index} style={figure(at)}>
          {index === active && <span className="story-marker" aria-hidden="true" />}
          {index === active && story.id === 'bellvine' && <span className="story-goal" data-zoom={zoom}>{story.chapters[index].host}</span>}
          {story.id === 'silk' ? <img src={art(story.chapters[index].sprite)} alt="" /> :
            <span className="story-guest" style={{ backgroundImage: 'url(' + art('Guests-' + story.id + '.png') + ')',
              backgroundPosition: (index * 50 + (story.id === 'veiled' && index < 2 ? 1.43 : 0)) + '% 0' }} />}
        </div>)}
        <div className="story-figure story-player" style={{ ...figure(journey.position), transitionDuration: `${cycles[story.id].step}ms` }}>
          <Walker story={story} position={journey.position} />
        </div>
      </div>
      <Scenery valley={story.id} image={garden(story, weather)} camera={camera} zoomed={zoom} onInspect={onInspect}
        found={found} setFound={setFound} />
      <button className="story-button story-zoom" aria-pressed={zoom} aria-label={zoom ? 'Overview' : 'Close-up'}
        onClick={() => setZoom(!zoom)}>{zoom ? <ZoomOut size={18} /> : <ZoomIn size={18} />}</button>
    </>
  )
}

function Walker({ story, position }: { story: Story; position: Point }) {
  const prior = useRef(position)
  const [frame, setFrame] = useState(1)
  const [left, setLeft] = useState(false)
  const [depth, setDepth] = useState(0)
  const { step, cuts, boots = cuts, centers } = cycles[story.id]
  useLayoutEffect(() => {
    const dx = position[0] - prior.current[0]
    const dy = position[1] - prior.current[1]
    prior.current = position
    if (!dx && !dy) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const stride = ((position[0] + position[1]) % 2) * 2
    const start = requestAnimationFrame(() => {
      if (dx) setLeft(dx < 0)
      setDepth(Math.sign(dy))
      setFrame(reduced ? 1 : stride)
    })
    const finish = window.setTimeout(() => setFrame(reduced ? 1 : stride + 1), step / 2)
    return () => { cancelAnimationFrame(start); clearTimeout(finish) }
  }, [position, step])
  if (story.id === 'bellvine' && depth) return <span className="story-walker" style={{
    aspectRatio: .625, translate: '-50% 0', height: '102%', bottom: '-1%',
    backgroundImage: `url(${art('Motion-depth.png')})`,
    backgroundSize: '400% 200%', backgroundPosition: `${frame / 3 * 100}% ${depth < 0 ? 0 : 100}%`,
  }} />
  const l = cuts[frame], r = cuts[frame + 1], bl = boots[frame], br = boots[frame + 1]
  return <span className="story-walker" style={{
    bottom: story.id === 'silk' ? '-9%' : story.id === 'gilt' ? '-12%' : undefined,
    backgroundImage: `url(${art('Motion-' + story.id + '.png')})`,
    clipPath: `polygon(${l}% 0, ${r}% 0, ${r}% 55%, ${br}% 55%, ${br}% 100%, ${bl}% 100%, ${bl}% 55%, ${l}% 55%)`,
    translate: `-${centers[frame]}% 0`, transformOrigin: `${centers[frame]}% 50%`,
    transform: left ? 'scaleX(-1)' : undefined,
  }} />
}

function SpeakingScene({ story, chapterIndex, lead, time, line, movie, still, paused }: {
  story: Story; chapterIndex: number; lead: boolean; time: number; line: ReturnType<typeof delivery>
  movie: boolean; still: boolean; paused: boolean
}) {
  const intro = movie && !lead ? 3 : 0
  const beat = time - intro
  const close = still ? 1 : ease(beat, -.72, 0) * (movie && lead ? 1 - ease(beat, line.duration - .95, line.duration) : 1)
  const reaction = still ? 1 : line.expression(beat)
  const lips = still ? 0 : line.lips(beat)
  const image = art('Cast-' + story.id + '.png')
  const wide = art('Encounter-' + chapterIndex + '.jpg')
  const travel = ease(beat, 0, line.duration)
  const camera = still ? 0 : lead ? 1 - travel : travel

  function actor(row: number, speaking: boolean) {
    const [x, y] = mouth[story.id][row]
    // The matching Yue Fen portraits occupy the lower half of her walking sheet.
    const yue = story.id === 'bellvine' && row === 0
    const portraits = [0, 2, 3]
    const paint = (frame: number) => ({
      backgroundImage: 'url(' + (yue ? art('Motion-bellvine.png') : image) + ')',
      backgroundPosition: yue ? (portraits[frame] / 3 * 100) + '% 100%' : (frame * 50) + '% ' + (row / 3 * 100) + '%',
    })
    return <div className={'story-actor' + (row ? '' : ' is-lead')} data-speaking={speaking} data-yue={yue || undefined}>
      <span style={paint(0)} />
      <span style={{ ...paint(1), opacity: speaking ? lips : 0,
        maskImage: 'radial-gradient(ellipse 12% 8% at ' + x + '% ' + y + '%, black 46%, transparent)' }} />
      <span className="story-reaction" style={{ ...paint(2), opacity: speaking ? reaction : 0 }} />
    </div>
  }

  return <div className="story-conversation" data-paused={paused} aria-hidden="true">
    {movie && <div className="story-wide" style={{ backgroundImage: 'url(' + wide + ')',
      transform: 'scale(' + (still ? 1 : lead ? 1.045 - .045 * ease(beat, line.duration - 1, line.duration) : 1 + .06 * ease(time, 0, 3)) + ')' }} />}
    <div className="story-close" style={{ opacity: movie ? close : 1 }}>
      <div className="story-set" style={{ backgroundImage: 'url(' + (movie ? wide : garden(story)) + ')' }} />
      <div className="story-pair" style={{ transform: 'scale(' + (1 + .045 * camera) + ')' }}>
        {actor(0, lead)}
        {actor(chapterIndex + 1, !lead)}
      </div>
    </div>
    <LanternLight story={story} />
  </div>
}
function Reading({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => { if (dialog?.open) dialog.close() }
  }, [])

  return (
    <dialog className="story-dialog" ref={ref} aria-label={title} onCancel={event => { event.preventDefault(); close() }}>
      <header><h2>{title}</h2><button className="story-button" onClick={close}>Close</button></header>
      <div className="story-reading">{children}</div>
    </dialog>
  )
}

function Dialogue({ story, chapter, dialogIndex, stage, close, openScroll }: {
  story: Story; chapter: Chapter; dialogIndex: number; stage: number; close: () => void; openScroll?: () => void
}) {
  const [manual, setManual] = useState(0)
  const [showArt, setShowArt] = useState(false)
  const [sketch, setSketch] = useState(false)
  const [paused, setPaused] = useState(false)
  const [replay, setReplay] = useState(false)
  const [wide, setWide] = useState(true)
  const [time, setTime] = useState(0)
  const [still, setStill] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const recap = dialogIndex < stage && !replay
  const lines = recap ? [{ speaker: '', text: chapter.consequence }]
    : dialogIndex > stage ? [{ speaker: chapter.host, text: `The scroll can wait. Your next stop is ${story.chapters[stage].location}.` }]
    : [
      ...(chapter.opening ? [{ speaker: '', text: chapter.opening }] : []),
      { speaker: chapter.host, text: chapter.dialogue },
      ...(chapter.reply ? [{ speaker: story.lead, text: chapter.reply }] : []),
    ]
  const film = story.id === 'bellvine' && lines.length === 2
  const archive = story.id === 'silk'
  const first = useMemo(() => delivery(chapter.dialogue), [chapter.dialogue])
  const reply = useMemo(() => delivery(chapter.reply ?? ''), [chapter.reply])
  const turn = 3 + first.duration
  const end = turn + reply.duration
  const movie = film && !still
  const page = movie ? Number(time >= turn) : manual
  const { speaker, text } = lines[page]
  const showEncounter = story.id === 'bellvine' &&
    (showArt ? !sketch : !speaker || (film && still && wide))
  const line = useMemo(() => delivery(text), [text])
  const elapsed = movie && page ? time - turn : time
  const duration = movie ? end : line.duration
  const running = !still && !paused && !showArt && !archive && !!speaker && time < duration
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    function change() { setStill(media.matches) }
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    if (!running) return
    let raf: number, last = performance.now()
    function tick(now: number) {
      const delta = Math.max(0, Math.min(.08, (now - last) / 1000))
      last = now
      if (!document.hidden) setTime(t => Math.min(duration, t + delta))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [running, duration])
  function jump(index: number) {
    setManual(index)
    setTime(movie ? (index ? turn : 3) : 0)
  }
  return <Reading title={chapter.location} close={close}>
    <section className="story-film" data-archive={archive}>
      {showEncounter ?
        <img className="story-scene" src={art('Encounter-' + dialogIndex + '.jpg')} alt={`${story.lead} and ${chapter.host} at ${chapter.location}`} /> :
        speaker && !showArt && !archive ? <SpeakingScene story={story} chapterIndex={dialogIndex}
        lead={speaker === story.lead} line={line} time={elapsed} movie={film} still={still} paused={!running} /> :
        <img className="story-scene" src={art(chapter.scene)} alt={`Illustrated scene at ${chapter.location}`} />}
      <div className="story-dialogue" aria-live="polite" aria-atomic="true">
        {speaker && <strong>{speaker}</strong>}
        <p>{text}</p>
      </div>
      {recap && story.id === 'bellvine' && <div className="story-caption">
        <button className="story-button" onClick={() => setReplay(true)}>Replay scene</button>
      </div>}
      {speaker && !archive && <div className="story-caption">
        {film && still && !showArt && <button className="story-button" onClick={() => setWide(!wide)}>
          {wide ? 'Faces' : 'Wide shot'}
        </button>}
        {movie && !showArt && <>
          <button className="story-button" onClick={() => {
            if (time >= end) { setTime(0); setManual(0); setPaused(false) }
            else setPaused(!paused)
          }}>{time >= end ? 'Replay scene' : paused ? 'Resume' : 'Pause'}</button>
          <progress aria-label="Scene progress" value={time} max={end} />
        </>}
        {showArt && story.id === 'bellvine' && <button className="story-button" onClick={() => setSketch(!sketch)}>
          {sketch ? 'Current illustration' : 'Original sketch'}
        </button>}
        <button className="story-button" onClick={() => { setSketch(false); setShowArt(!showArt) }}>
          {showArt ? 'Conversation' : 'Scene art'}
        </button>
      </div>}
      <div className="story-actions">
        <button className="story-button" disabled={page === 0} onClick={() => jump(page - 1)}>Back</button>
        <span>{page + 1} / {lines.length}</span>
        <button className="story-button story-primary" onClick={() => page + 1 === lines.length ? (openScroll ?? close)() : jump(page + 1)}>
          {page + 1 === lines.length ? (openScroll ? 'Open trial scroll' : 'Return to atlas') : 'Next panel'}
        </button>
      </div>
    </section>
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
  const bellvine = chapter.id.startsWith('bellvine.')
  const [typed, setTyped] = useState(!bellvine)
  function accept(result: Completion['method']) {
    if (bellvine) complete(result)
    else setMethod(result)
  }

  return <Reading title={chapter.title} close={close}>
    <p className="story-kicker">{bellvine ? chapter.technique : chapter.module} · {chapter.level}</p>
    {bellvine && <>
      <div className="bv-mode" role="group" aria-label="Answer method">
        <button aria-pressed={!typed} onClick={() => setTyped(false)}>Play trial</button>
        <button aria-pressed={typed} onClick={() => setTyped(true)}>Type answer</button>
      </div>
      {!typed && <BellvineTrial chapter={chapter} solve={() => accept('Interactive trial')} />}
    </>}
    {typed && <>
      <pre className="story-setup">{chapter.setup}</pre>
      {chapter.trace && chapter.id === 'bellvine.1' && <ol className="story-trace">{chapter.trace.map((value, index) => <li key={index}>{value}<small>{index}</small></li>)}</ol>}
      <p><strong>{chapter.question}</strong></p>
    </>}
    {notes && !method && !rubric && <details className="story-field-notes">
      <summary>Warm up with a smaller example</summary>
      <p>{notes.skill}</p>
      <p>{notes.example}</p>
      <p><strong>Try it</strong> {notes.checkpoint}</p>
      <details><summary>Check the warm-up</summary><p>{notes.solution}</p></details>
    </details>}
    {!method && !rubric ? <>
      {typed && <form onSubmit={event => {
        event.preventDefault()
        if (!answer.trim()) return
        if (chapter.response.kind === 'rubric') setRubric(true)
        else if (answerMatches(chapter.response, answer)) accept('Typed answer')
        else setFeedback('Check the requested result and format, then try again.')
      }}>
        <label className="story-field">Your answer<textarea value={answer} onChange={event => {
          setAnswer(event.target.value); setFeedback('')
        }} rows={4} /></label>
        <button className="story-button story-primary" type="submit" disabled={!answer.trim()}>
          {chapter.response.kind === 'rubric' ? 'Compare with rubric' : 'Check answer'}
        </button>
        {feedback && <p role="status">{feedback}</p>}
      </form>}
      {chapter.hints.slice(0, hints).map((hint, index) => <p className="story-hint" key={hint}><strong>Hint {index + 1}</strong> {hint}</p>)}
      {hints < chapter.hints.length && <button className="story-button" onClick={() => setHints(hints + 1)}>
        Reveal hint {hints + 1} of {chapter.hints.length}
      </button>}
      {task && <details className="story-evidence"><summary>Use an Accepted LeetCode submission</summary>
        <p><a href={`https://leetcode.com/problems/${task.slug}/`} target="_blank" rel="noreferrer">
          LeetCode {task.number} · {task.title}</a></p><p>{task.note}</p>
        <label className="story-field">Submission detail link<input type="url" value={url} onChange={event => {
          setURL(event.target.value); setAccepted(false)
        }} /></label>
        <label className="story-check"><input type="checkbox" checked={accepted} onChange={event => setAccepted(event.target.checked)} />
          I verified this submission is Accepted for problem {task.number}.</label>
        <p>Recorded as self-reported evidence.</p>
        <button className="story-button" disabled={!validURL || !accepted}
          onClick={() => accept('LeetCode · self-reported')}>Log Accepted submission</button>
      </details>}
    </> : (
      <section className="story-solution">
        {rubric && chapter.response.kind === 'rubric' && <><h3>Compare your response</h3><blockquote>{answer}</blockquote>
          <ul>{chapter.response.criteria.map(criterion => <li key={criterion}>{criterion}</li>)}</ul></>}
        <Practice chapter={chapter} />
        {method ? <><p>{chapter.consequence}</p><button className="story-button story-primary" onClick={() => complete(method)}>
          Continue to atlas
        </button></> : <button className="story-button story-primary" onClick={() => setMethod('Rubric self-review')}>
          I compared my response with the rubric
        </button>}
      </section>
    )}
  </Reading>
}

function Practice({ chapter }: { chapter: Chapter }) {
  return <>
    <h3>Worked explanation</h3><p>{chapter.walkthrough}</p>
    <h3>Independent practice</h3><p>{chapter.practice}</p>
    <ul>{chapter.checks.map(check => <li key={check}>{check}</li>)}</ul>
  </>
}

function Journal({ save, close }: { save: JadeSave; close: () => void }) {
  const entries = chapters.filter(chapter => save.completions[chapter.id])
  const dateLabel = (date: Date) => date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  return <Reading title="Jade study journal" close={close}>
    <h3>{entries.length} of {chapters.length} scrolls completed</h3>
    <ul>{campaign.routes.map(route => <li key={route.id}>
      {route.name} · {route.chapters.filter(c => save.completions[c.id]).length} / {route.chapters.length}
    </li>)}</ul>
    <h3>Scroll reviews</h3>
    {!entries.length && <p>Complete a scroll to begin your review schedule.</p>}
    {entries.map(chapter => <details className="story-evidence" key={chapter.id}>
      <summary>{chapter.title}</summary>
      <p>{save.completions[chapter.id].method}</p>
      {chapter.id.startsWith('bellvine.') && <Practice chapter={chapter} />}
      <ul>{campaign.reviews.map(review => <li key={review.days}>
        {dateLabel(addDays(save.completions[chapter.id].date, review.days))} · {review.task}
      </li>)}</ul>
    </details>)}
  </Reading>
}
