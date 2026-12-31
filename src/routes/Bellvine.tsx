import { useState } from 'react'
import { ArrowRight, Bell, BookOpen, Check, ChevronRight, CloudRain, Moon, RotateCcw, Snowflake, Sun } from 'lucide-react'
import { art, type Chapter, type Journey, type Story } from '../game/jade'
import { cluesFound, memory, pick, tasks, trialAnswer, trialFeedback, type TaskID } from '../game/bellvine'
import { scenery } from '../game/scenery'
import './bellvine.css'

export function BellvineTrial({ chapter, solve }: { chapter: Chapter; solve: () => void }) {
  const [choice, select] = useState<number[]>([])
  const [feedback, report] = useState('')
  const task = tasks[chapter.id as TaskID]
  const values = chapter.trace!
  const interval = task.noun === 'Reed'
  const [first, last = first] = choice
  const strength = values.slice(first, last + 1).reduce((n, value) => n + value, 0)
  const result = trialAnswer(chapter, choice)
  return <section className="bv-trial">
    <p>{task.prompt}</p>
    <div className="bv-board" role="group" aria-label={task.noun + ' selection'} data-kind={task.noun}>
      {values.map((value, index) => {
        const selected = first <= index && index <= last
        const label = (interval ? 'Post ' : 'Index ') + (interval ? index + 1 : index)
        return <button key={index} type="button" aria-pressed={selected}
          aria-label={label + ', ' + task.noun.toLowerCase() + ' ' + value}
          onClick={() => { select(pick(choice, index, interval)); report('') }}>
          <span className="bv-token" style={interval ? { height: 38 + value * 8 } : undefined}>
            {task.noun === 'Bell' && <Bell strokeWidth={1} aria-hidden="true" />}
            <b>{value}</b>
          </span>
          <small>{interval ? index + 1 : index}</small>
        </button>
      })}
    </div>
    <div className="bv-selection" role="status">
      {choice.length === 0 ? (interval ? 'Choose a starting post' : 'Select a ' + task.noun.toLowerCase() + ' above')
        : interval ? (choice.length === 1 ? 'Post ' + (first + 1) + ' · Choose the other end' :
          'Posts ' + result + '  ·  ' + (last - first + 1) + ' reeds  ·  Strength ' + strength)
        : task.noun + ' ' + values[first] + '  ·  Index ' + first}
      {!!feedback && <span>{feedback}</span>}
    </div>
    <button className="story-button story-primary" disabled={!result} onClick={() => {
      const message = trialFeedback(chapter, choice)
      if (message) report(message)
      else solve()
    }}>{task.action} <ArrowRight size={17} /></button>
  </section>
}

const conditions = { Dusk: Moon, Day: Sun, Night: Moon, Rain: CloudRain, Snow: Snowflake }
export type Weather = keyof typeof conditions

export function SkyControls({ value, select }: { value: Weather; select: (v: Weather) => void }) {
  return <div className="bv-sky" role="group" aria-label="Map weather">
    {(Object.keys(conditions) as Weather[]).map(key => {
      const Icon = conditions[key]
      return <button key={key} aria-pressed={value === key} onClick={() => select(key)}>
        {key !== 'Dusk' && <Icon size={15} />} {key}
      </button>
    })}
  </div>
}

export function Sky({ weather }: { weather: Weather }) {
  return <div className="bv-air" aria-hidden="true" data-sky={weather}>
    {(weather === 'Rain' || weather === 'Snow') && Array.from({ length: 64 }, (_, i) =>
      <i key={i} style={{ left: ((i * 41) % 103) + '%', opacity: .26 + (i % 6) * .085,
        animationDuration: (weather === 'Rain' ? .45 + (i % 5) * .08 : 4 + i % 6) + 's',
        animationDelay: -(i * .727) + 's' }} />)}
  </div>
}

export function BellvineGuide({ story, journey, distance, walking, go, open, stop, recall, found, readEnding, restart, next }: {
  story: Story; journey: Journey; distance: number; walking: boolean; go: () => void; open?: () => void
  stop: () => void; recall: (index: number) => void; found: Set<string>
  readEnding: () => void; restart: () => void; next?: () => void
}) {
  const { stage, ending } = journey
  const finished = ending !== null
  const last = stage === story.chapters.length
  const active = Math.min(stage, story.chapters.length - 1)
  const target = story.chapters[active]
  const clues = cluesFound(found)
  return <aside className="bv-guide">
    <img alt="" src={art(finished ? endingImage(ending) : 'Encounter-' + active + '.jpg')} />
    <div>
      <p className="story-kicker">{finished ? 'Valley complete' : last ? 'The final choice' :
        'Trial ' + (stage + 1) + ' of ' + story.chapters.length + '  ·  ' + target.host}</p>
      <h2>{finished ? story.endings[ending].title : last ? 'Before the furnace wakes' : target.title}</h2>
      <p aria-live="polite">{finished ? (journey.seenEndings?.length ?? 1) + ' of 2 endings found' :
        walking ? 'Following the gold trail…' : open ? last ? 'Decide who will hear the score.' :
        'The scroll is ready at ' + target.location + '.' :
        (distance ? 'Find ' + target.host + ' at ' : 'Speak to ' + target.host + ' at ') + target.location + '.'}</p>
      {finished ? <button className="story-button story-primary" onClick={readEnding}>View ending <BookOpen size={17} /></button> :
        walking ? <button className="story-button" onClick={stop}>Stop walking</button> :
        open ? <button className="story-button story-primary" onClick={open}>
          {last ? 'Choose ending' : 'Open trial scroll'} <ArrowRight size={17} />
        </button> :
        !distance && <button className="story-button story-primary" onClick={go}>Talk to {target.host}</button>}
      <ol className="bv-route" aria-label="Story progress">
        {story.chapters.map((chapter, i) => <li key={chapter.id} aria-current={i === active && !finished ? 'step' : undefined}>
          <button disabled={i > stage} onClick={() => i < stage ? recall(i) : go()}>
            <span>{i < stage ? <Check size={13} aria-label="Complete" /> : i + 1}</span>
            {chapter.location}
            {i <= stage && <ChevronRight size={15} />}
          </button>
        </li>)}
      </ol>
      <div className="bv-memory">
        <p><Bell size={14} /> {clues} / {scenery.bellvine.length} memories</p>
        {clues === scenery.bellvine.length ? <details><summary>The girl at the forge</summary>{memory}</details>
          : <small>Inspect the three glints to recover Yue Fen’s memory.</small>}
      </div>
      {finished && <div className="bv-after">
        <button className="story-button" onClick={restart}><RotateCcw size={15} /> Replay valley</button>
        {next && <button className="story-button" onClick={next}>Next valley <ArrowRight size={15} /></button>}
      </div>}
    </div>
  </aside>
}

function endingImage(index: number) {
  return index === 0 ? 'Bellvine-shrine.jpg' : 'Bellvine-river.jpg'
}

export function BellvineEpilogue({ story, journey, found, leave, revisit }: {
  story: Story; journey: Journey; found: Set<string>; leave: () => void; revisit: () => void
}) {
  const index = journey.ending!
  return <section className="bv-epilogue">
    <img src={art(endingImage(index))} alt={index === 0 ? 'The bell at the shrine above Bellvine at sunrise' :
      'A bronze bell on the ferry leaving Bellvine at dawn'} />
    <div>
      <p className="story-kicker">Bellvine Hollow · Ending {index + 1} of 2</p>
      <h3>{story.endings[index].title}</h3>
      <p>{story.endings[index].epilogue}</p>
      {cluesFound(found) === scenery.bellvine.length &&
        <blockquote>{index === 0 ? 'The girl who left her thumbprint in the clay is the first to put her hand on the bell.' :
          'His sister presses her thumb against the smallest bell. “You kept my mark,” she says.'}</blockquote>}
      <div className="story-actions">
        <button className="story-button" onClick={revisit}>Revisit the choice</button>
        <button className="story-button story-primary" onClick={leave}>Return to the hollow</button>
      </div>
    </div>
  </section>
}
