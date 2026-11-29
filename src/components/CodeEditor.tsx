import {useLayoutEffect,useRef,useState} from 'react'
import type {TextareaHTMLAttributes,KeyboardEvent} from 'react'
import {editCode} from '../lib/codeEditing'
import type {EditAction,TextEdit} from '../lib/codeEditing'
type Props=Omit<TextareaHTMLAttributes<HTMLTextAreaElement>,'value'|'onChange'> & {value:string;onValueChange:(value:string)=>void}
export function CodeEditor({value,onValueChange,readOnly,disabled,className,...props}:Props){
 const input=useRef<HTMLTextAreaElement>(null),pending=useRef<TextEdit|null>(null),escape=useRef(false)
 const [tabIndent,setTabIndent]=useState(true)
 useLayoutEffect(()=>{
  const el=input.current,next=pending.current
  if(el&&next){pending.current=null;if(el.value===next.value)el.setSelectionRange(next.start,next.end)}
 })
 function apply(action:EditAction){
  const el=input.current
  if(!el||readOnly||disabled)return
  const next=editCode(el.value,el.selectionStart,el.selectionEnd,action)
  if(props.maxLength!==undefined&&next.value.length>props.maxLength)return
  if(next.value===el.value){el.focus();el.setSelectionRange(next.start,next.end);return}
  pending.current=next;el.focus();onValueChange(next.value)
 }
 function keys(e:KeyboardEvent<HTMLTextAreaElement>){
  if(e.key==='Escape'){escape.current=true;return}
  if(e.key==='Tab'){
   if(escape.current||!tabIndent||readOnly||disabled){escape.current=false;return}
   e.preventDefault();apply(e.shiftKey?'outdent':'indent');return
  }
  escape.current=false
  if(e.key==='Enter'&&!e.nativeEvent.isComposing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!readOnly&&!disabled){e.preventDefault();apply('newline')}
 }
 return <div className="space-y-1">
  {!readOnly&&!disabled&&<div className="flex flex-wrap items-center gap-2 text-xs" role="group" aria-label="Code indentation controls">
   <button type="button" className="rounded border px-3 py-2 min-h-11" onMouseDown={e=>e.preventDefault()} onClick={()=>apply('indent')}>Indent</button>
   <button type="button" className="rounded border px-3 py-2 min-h-11" onMouseDown={e=>e.preventDefault()} onClick={()=>apply('outdent')}>Outdent</button>
   <label className="flex items-center gap-1"><input type="checkbox" checked={tabIndent} onChange={e=>setTabIndent(e.target.checked)}/> Tab indents</label>
   <span style={{color:'var(--text-muted)'}}>4 spaces · Esc then Tab to leave editor</span>
  </div>}
  <textarea {...props} ref={input} value={value} readOnly={readOnly} disabled={disabled} onChange={e=>onValueChange(e.target.value)} onKeyDown={keys} onBlur={()=>{escape.current=false}} className={'csm-editor '+(className??'')} spellCheck={false} autoCapitalize="off" autoCorrect="off" style={{...props.style,tabSize:4}}/>
 </div>
}
