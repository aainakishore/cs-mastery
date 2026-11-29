import {describe,it,expect} from 'vitest'
import {editCode} from '../lib/codeEditing'
describe('code indentation',()=>{
 it('inserts four spaces at caret',()=>expect(editCode('ab',1,1,'indent')).toEqual({value:'a    b',start:5,end:5}))
 it('indents multiple selected lines but not the next unselected line',()=>{
  const s='a\nb\nc',r=editCode(s,0,4,'indent')
  expect(r.value).toBe('    a\n    b\nc')
  expect(editCode(r.value,r.start,r.end,'outdent').value).toBe(s)
 })
 it('outdents partial spaces and tab, clamps caret',()=>{
  expect(editCode('  a',1,1,'outdent')).toEqual({value:'a',start:0,end:0})
  expect(editCode('\ta',1,1,'outdent')).toEqual({value:'a',start:0,end:0})
 })
 it('handles a blank first line without moving the next line',()=>{
  expect(editCode('\nabc',0,0,'outdent')).toEqual({value:'\nabc',start:0,end:0})
 })
 it('keeps indentation after Enter and adds a level after opening brace',()=>{
  expect(editCode('    if (x) {',12,12,'newline').value).toBe('    if (x) {\n        ')
  expect(editCode('    value;',10,10,'newline').value).toBe('    value;\n    ')
 })
})
