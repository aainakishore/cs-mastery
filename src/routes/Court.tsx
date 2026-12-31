import { useEffect, useRef, useState } from 'react'
import { art } from '../game/jade'
import { sites, type Edition } from '../game/court'
import { SkyControls, type Weather } from './Bellvine'
import { mountCourt } from '../game/renderCourt'
import './court.css'

export default function Court({close}:{close:()=>void}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [edition, setEdition] = useState<Edition>('Revised')
  const [weather, setWeather] = useState<Weather>('Rain')
  const [reference, setReference] = useState(false)
  const [status, setStatus] = useState('Opening courtyard…')
  const [step, advance] = useState(0)
  const [hint, setHint] = useState('')
  const [near, setNear] = useState(false)
  const [message, say] = useState('')
  const control = useRef<ReturnType<typeof mountCourt> | null>(null)
  useEffect(()=>{
    const canvasEl = canvas.current!
    try {
      const game = mountCourt(canvasEl, setStatus, (text,enabled)=>{setHint(text);setNear(enabled)}, next=>{
        advance(next)
        say(next ? sites[next-1].result : '')
      })
      control.current=game
      return ()=>{game.dispose(); control.current=null}
    } catch {
      queueMicrotask(()=>setStatus('WebGL 2 is unavailable here. Try this local link in Safari with graphics acceleration enabled.'))
    }
  },[])
  useEffect(()=>control.current?.load(edition),[edition])
  useEffect(()=>control.current?.weather(weather),[weather])
  useEffect(()=>control.current?.pause(reference),[reference])
  const target=sites[step]
  return <section className="jc-court" aria-label="Town courtyard">
    <div className="jc-bar">
      <button className="story-button" onClick={close}>Back to Bellvine</button>
      <select aria-label="Courtyard version" value={edition} onChange={e=>{
        const next=e.target.value as Edition
        e.currentTarget.blur()
        setEdition(next);setWeather(next==='Original'?'Day':'Rain');setReference(false)
      }}>
        <option value="Revised">Revised 3D</option><option value="Original">Original · day</option><option value="Relit">Original · relit</option>
      </select>
      <button className="story-button" onClick={()=>setReference(!reference)}>{reference?'Return to 3D':'Approved D'}</button>
    </div>
    <div className="jc-view">
      <canvas ref={canvas} tabIndex={0} aria-label="3D courtyard. WASD to move, arrows to turn and walk, E to interact."/>
      {reference ? <img src={art('court/D.jpg')} alt="Approved D concept painting"/> : status ?
        <div className="jc-load" role="status">{status}</div> : <>
        <div className="jc-task" aria-live="polite"><small>THE FERRY SIGNAL · {step} / 4</small>
          <h2>{target?.name ?? 'The light returns'}</h2>
          <span>{message || 'Find the note beside the teapot.'}</span>
        </div>
        <div className="jc-prompt">
          {!target ? <button className="story-button" onClick={()=>control.current?.restart()}>Play again</button> :
          near ? <button className="story-button story-primary" onClick={()=>control.current?.act()}>E · {target.action}</button> : hint}
        </div>
      </>}
    </div>
    {!reference && <><SkyControls value={weather} select={setWeather}/>
      <div className="jc-help">WASD to move · Drag or ← → to look · E to interact · R to return to the entrance</div>
      <div className="jc-touch">Slide on the left to move · Drag on the right to look</div></>}
  </section>
}
