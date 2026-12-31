import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Check, ChevronRight, Compass, RotateCcw, Sparkle } from 'lucide-react'
import { discover, scenery, type Detail } from '../game/scenery'
import './scenery.css'

type View = Detail | 'menu'

export function Scenery({ valley, image, camera, zoomed, onInspect, found, setFound }: {
  valley: string; image: string; camera: CSSProperties; zoomed: boolean; onInspect: () => void
  found: Set<string>; setFound: (value: Set<string>) => void
}) {
  const details = scenery[valley]
  const [view, setView] = useState<View | null>(null)
  const count = details.filter(detail => found.has(detail.id)).length

  function inspect(target: View) {
    onInspect()
    setView(target)
  }

  return <>
    <button className="story-button story-explore" aria-haspopup="dialog" onClick={() => inspect('menu')}>
      <Compass size={17} /> Explore <small>{count}/{details.length}</small>
    </button>
    {/* Keep controls outside the map's role=img. The menu reaches off-screen points in close-up. */}
    <div className="story-glints" style={camera}>
      {details.map(detail => {
        const seen = found.has(detail.id)
        const label = `Inspect ${detail.name}${seen ? ' · discovered' : ''}`
        return <button key={detail.id} className="story-glint" aria-label={label}
          aria-haspopup="dialog" tabIndex={zoomed ? -1 : 0}
          style={{ left: `${detail.x * 100}%`, top: `${detail.y * 100}%` }}
          onClick={() => inspect(detail)}>
          {seen && <Effect detail={detail} />}
          <span className="story-gem">{seen ? <Check size={12} strokeWidth={3} /> : <Sparkle size={13} fill="currentColor" />}</span>
          <span className="story-site-name" data-align={detail.x < .3 ? 'start' : detail.x > .7 ? 'end' : 'center'}>
            {detail.name}
          </span>
        </button>
      })}
    </div>
    {view && <Inspection view={view} details={details} found={found} image={image}
      select={setView} act={detail => setFound(discover(found, detail))} />}
  </>
}

function Inspection({ view, details, found, image, select, act }: {
  view: View; details: Detail[]; found: Set<string>; image: string
  select: (target: View | null) => void; act: (detail: Detail) => void
}) {
  const modal = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    const dialog = modal.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  useLayoutEffect(() => {
    modal.current!.scrollTop = 0
    heading.current!.focus()
  }, [view])

  return <dialog ref={modal} className="story-dialog story-inspect" aria-labelledby="story-inspect-title"
    onKeyDown={event => event.stopPropagation()}
    onCancel={event => { event.preventDefault(); select(null) }}>
    <header>
      <h2 id="story-inspect-title" tabIndex={-1} ref={heading}>{view === 'menu' ? 'Explore the valley' : view.name}</h2>
      <button className="story-button" onClick={() => select(null)}>Close</button>
    </header>
    {view === 'menu' ? <div className="story-sites">
      {details.map(detail => <button key={detail.id} onClick={() => select(detail)}>
        <Vignette detail={detail} image={image} />
        <span>{detail.name}{found.has(detail.id) && <small><Check size={14} /> Discovered</small>}</span>
        <ChevronRight size={18} />
      </button>)}
    </div> : <Observation key={view.id} detail={view} image={image} seen={found.has(view.id)}
      act={() => act(view)} back={() => select('menu')} />}
  </dialog>
}

function Observation({ detail, image, seen, act, back }: {
  detail: Detail; image: string; seen: boolean; act: () => void; back: () => void
}) {
  const [resolved, setResolved] = useState(seen)
  return <>
    <Vignette detail={detail} image={image}>{resolved && <Effect detail={detail} />}</Vignette>
    <div className="story-observation">
      <p role="status">{resolved ? detail.result : detail.prompt}</p>
      <div className="story-actions">
        <button className="story-button" onClick={back}><Compass size={16} /> Explore</button>
        <button className="story-button story-primary" onClick={() => {
          if (!seen) act()
          setResolved(!resolved)
        }}>{resolved ? <><RotateCcw size={16} /> Replay</> : detail.action}</button>
      </div>
    </div>
  </>
}

// Keep the same crop as the walkable map. Anchor the camera toward the edge
// for details near the frame so the image always fills the viewport.
function Vignette({ detail, image, children }: {
  detail: Detail; image: string; children?: ReactNode
}) {
  const focus = (fraction: number) => `${Math.min(1, Math.max(0, (fraction - .2) / .6)) * 100}%`
  return <span className="story-vignette" aria-hidden="true">
    <span style={{ backgroundImage: `url(${image})`, left: focus(detail.x), top: focus(detail.y),
      translate: `-${focus(detail.x)} -${focus(detail.y)}` }}>
      <span style={{ left: `${detail.x * 100}%`, top: `${detail.y * 100}%` }}>{children}</span>
    </span>
  </span>
}

function Effect({ detail }: { detail: Detail }) {
  const count = { light: 1, petals: 10, ripple: 3 }[detail.effect]
  return <span aria-hidden="true" className={`story-effect story-${detail.effect}`}>
    {Array.from({ length: count }, (_, i) => <i key={i} style={{
      animationDelay: `${i * (detail.effect === 'ripple' ? .7 : .16)}s`, left: detail.effect === 'petals' ? `${(i * 37) % 100}%` : undefined,
    }} />)}
  </span>
}
