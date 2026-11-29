export const INDENT='    '
export type EditAction='indent'|'outdent'|'newline'
export interface TextEdit {value:string;start:number;end:number}
export function editCode(value:string,start:number,end:number,action:EditAction):TextEdit{
 const replace=(from:number,to:number,text:string,caret=from+text.length):TextEdit=>({value:value.slice(0,from)+text+value.slice(to),start:caret,end:caret})
 const lineStart=value.lastIndexOf('\n',start-1)+1
 if(action==='newline'){
  const before=value.slice(lineStart,start),leading=before.match(/^[ \t]*/)?.[0]??''
  return replace(start,end,'\n'+leading+(before.trimEnd().endsWith('{')?INDENT:''))
 }
 if(action==='indent'&&start===end)return replace(start,end,INDENT)
 const lastSelected=end>start&&value[end-1]==='\n'?end-1:end
 const nextBreak=value.indexOf('\n',lastSelected)
 const blockEnd=nextBreak===-1?value.length:nextBreak
 const lines=value.slice(lineStart,blockEnd).split('\n')
 const changes=lines.map(line=>action==='indent'?INDENT.length:-(line.match(/^(?:\t| {1,4})/)?.[0].length??0))
 const transformed=lines.map((line,i)=>changes[i]>0?INDENT+line:line.slice(-changes[i])).join('\n')
 const first=changes[0],total=changes.reduce((a,b)=>a+b,0)
 const newStart=Math.max(lineStart,start+first)
 const newEnd=start===end?newStart:Math.max(newStart,end+total)
 return {value:value.slice(0,lineStart)+transformed+value.slice(blockEnd),start:newStart,end:newEnd}
}
