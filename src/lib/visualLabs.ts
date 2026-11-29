// Pure deterministic traces: no user code execution, no DOM, no timing dependency.
export type Tone = 'normal'|'active'|'muted'|'success'|'warning'
export interface Cell { label:string; value:string; tone?:Tone }
export interface Lane { label:string; cells:Cell[]; arrows?:boolean }
export interface Frame { title:string; lanes:Lane[]; note?:string }
export interface Transition { question:string; options:string[]; correct:number; explanation:string; next:Frame }
export interface Scenario { id:string; title:string; intro:string; initial:Frame; steps:Transition[]; transfer:string }
export interface Lab { id:string; title:string; track:'DSA'|'CS'|'Systems'|'AI'; topics:string[]; scenarios:Scenario[] }
const cell=(label:string,value:string|number,tone:Tone='normal'):Cell=>({label,value:String(value),tone})
const lane=(label:string,cells:Cell[],arrows=false):Lane=>({label,cells,arrows})
const frame=(title:string,lanes:Lane[],note?:string):Frame=>({title,lanes,note})
function step(question:string,answer:string,alternatives:string[],explanation:string,next:Frame,position:number):Transition {
  const options=[...new Set([answer,...alternatives])].slice(0,3)
  if(options.length<2) throw new Error('Prediction requires at least two distinct options')
  const offset=position%options.length
  const rotated=[...options.slice(offset),...options.slice(0,offset)]
  return {question,options:rotated,correct:rotated.indexOf(answer),explanation,next}
}
export function binarySearch(values:number[],target:number,id:string):Scenario {
  if(!values.length || values.some((v,i)=>i>0&&v<=values[i-1])) throw new Error('Use a nonempty strictly increasing array')
  let lo=0,hi=values.length-1
  const steps:Transition[]=[]
  function state(title:string,found?:number):Frame {
    const mid=lo<=hi?lo+Math.floor((hi-lo)/2):-1
    return frame(title,[lane('Sorted array',values.map((v,i)=>cell(i===mid?'mid '+i:String(i),v,found===i?'success':i===mid?'active':i<lo||i>hi?'muted':'normal'))),lane('Search bounds',[cell('lo',lo),cell('hi',hi),cell('target',target)])],lo>hi?'Empty search interval.':undefined)
  }
  const initial=state('Inclusive search interval')
  while(lo<=hi){
    const mid=lo+Math.floor((hi-lo)/2),v=values[mid],oldLo=lo,oldHi=hi
    if(v===target){
      steps.push(step('What should the algorithm do?', 'Return index '+mid,['Set lo = '+(mid+1),'Set hi = '+(mid-1)],'The middle value equals the target. Return its index, not the value.',state('Found target',mid),steps.length));break
    }
    if(v<target)lo=mid+1;else hi=mid-1
    const answer='['+lo+', '+hi+']'
    steps.push(step('What are the next inclusive bounds?',answer,['['+oldLo+', '+(mid-1)+']','['+(mid+1)+', '+oldHi+']','['+oldLo+', '+oldHi+']'],'a[mid] = '+v+(v<target?' < ':' > ')+target+'. Discard the middle and the impossible half.',state('Shrink the interval'),steps.length))
  }
  if(lo>hi)steps.push(step('The interval is empty. Return what?','-1',['0',String(target)],'No remaining candidate can contain the target.',state('Target absent'),steps.length))
  return {id,title:'Target '+target,intro:'Predict inclusive bounds. The invariant is: if the target exists, it is inside [lo, hi].',initial,steps,transfer:'Implement the same invariant in Java. Try a singleton and a target between two values.'}
}
export function duplicateTrace(values:number[],id:string):Scenario {
  const seen=new Set<number>(),steps:Transition[]=[]
  function state(i:number,hit=false):Frame{
    return frame(hit?'Duplicate found':i===values.length?'Input exhausted':'Inspect next identity',[lane('Incoming array',values.map((v,j)=>cell(String(j),v,j===i?(hit?'success':'active'):j<i?'muted':'normal'))),lane('Seen set',[...seen].map(v=>cell('key',v,'success')))],'Set order is illustrative; a HashSet has no iteration-order guarantee.')
  }
  const initial=state(0)
  if(!values.length)steps.push(step('No inputs. Is there a duplicate?','false',['true'],'An empty input contains no repeated key.',state(0),0))
  for(let i=0;i<values.length;i++){
    const n=values[i],hit=seen.has(n)
    if(!hit)seen.add(n)
    steps.push(step('What happens when '+n+' arrives?',hit?'Return true: already seen':'Insert '+n+' and continue',['Return true: already seen','Insert '+n+' and continue','Clear the set'],hit?'Membership is sufficient to establish a duplicate.':'This is the first occurrence; remember it.',state(hit?i:i+1,hit),i))
    if(hit)break
    if(i===values.length-1)steps.push(step('No inputs remain. What is the result?','false',['true','The last value'],'Every key was new, so there is no duplicate.',state(values.length),steps.length))
  }
  return {id,title:values.join(', '),intro:'You are checking arrivals. Predict membership before updating the set.',initial,steps,transfer:'Solve LC 217 independently. Explain expected time and auxiliary space, including hash collisions.'}
}
export function reverseTrace(values:number[],id:string):Scenario {
  const steps:Transition[]=[]
  const links=values.map((_,i)=>i+1<values.length?i+1:-1)
  let prev=-1,cur=values.length?0:-1
  const name=(i:number)=>i<0?'null':'N'+i
  function state(title:string):Frame {
    const chains=(head:number)=>{const out:Cell[]=[];const visited=new Set<number>();let n=head;while(n>=0&&!visited.has(n)){visited.add(n);out.push(cell(name(n),values[n],n===cur?'active':'normal'));n=links[n]}out.push(cell('end',n<0?'null':'cycle','muted'));return out}
    return frame(title,[lane('Reversed chain (prev)',chains(prev),true),lane('Remaining chain (curr)',chains(cur),true),lane('Pointers',[cell('prev',name(prev)),cell('curr',name(cur)),cell('curr.next',cur<0?'null':name(links[cur]))])])
  }
  const initial=state('Before reversing')
  while(cur>=0){
    const n=cur,next=links[cur],oldPrev=prev
    links[cur]=prev;prev=cur;cur=next
    steps.push(step('Save next, then redirect '+name(n)+'.next to which node?',name(oldPrev),[name(next),name(n),oldPrev<0?'N0':'null'],'Save original next before overwriting the link. Then advance prev to curr and curr to saved next.',state('One link reversed'),steps.length))
  }
  steps.push(step('Which node identity is the new head?',name(prev),['N0','N1','null'],'The previous pointer is the head of the reversed chain.',state('Return prev'),steps.length))
  return {id,title:values.join(' → ')||'Empty list',intro:'Nodes have distinct identities even when their values repeat. Predict the redirected link.',initial,steps,transfer:'Implement LC 206. Test null, one node and repeated values.'}
}
export function factorialTrace(n:number,id:string):Scenario {
  if(!Number.isInteger(n)||n<0||n>6)throw new Error('Use n from 0 to 6')
  const steps:Transition[]=[],stack=[n]
  const view=(title:string,result?:number)=>frame(title,[lane('Stack: bottom → top',stack.map((v,i)=>cell('frame '+i,'f('+v+')',i===stack.length-1?'active':'normal')),true),lane('Return register',[cell('value',result===undefined?'pending':result,result===undefined?'muted':'success')])])
  const initial=view('Call f('+n+')')
  for(let k=n;k>0;k--){
    stack.push(k-1)
    steps.push(step('f('+k+') = '+k+' × f(?). Which frame is pushed?','f('+(k-1)+')',['f('+k+')','f('+(k+1)+')'],'Each call has its own frame and waits for the result of the smaller problem.',view('Push f('+(k-1)+')'),steps.length))
  }
  stack.pop();let result=1
  steps.push(step('What does the base case f(0) return?','1',['0','undefined'],'0! is 1. Pop the base case and pass its return value to the caller.',view('Return from base case',result),steps.length))
  while(stack.length){
    const k=stack.pop()!,old=result;result=k*result
    steps.push(step('What does f('+k+') return now?',String(result),[String(k+old),String(old),String(result+1)],k+' × '+old+' = '+result+'. Pop the frame after returning.',view('Unwind f('+k+')',result),steps.length))
  }
  return {id,title:'factorial('+n+')',intro:'Trace f(n)=n×f(n−1), with f(0)=1. The top frame is active.',initial,steps,transfer:'Write an iterative factorial and compare stack usage. Then trace Fibonacci, where each frame can make two calls.'}
}
export function collisionTrace(keys:number[],size:number,id:string):Scenario {
  if(!Number.isInteger(size)||size<2||keys.length>size||new Set(keys).size!==keys.length)throw new Error('Choose a table with enough slots')
  const slots:(number|null)[]=Array(size).fill(null),steps:Transition[]=[]
  const view=(title:string,key:number|null,index:number)=>frame(title,[lane('Hash table',slots.map((v,i)=>cell('slot '+i,v??'empty',i===index?'active':v===null?'muted':'normal'))),lane('Insertion',[cell('key',key??'done'),cell('probe index',index<0?'—':index)])],'Toy table: h(k)=floorMod(k, '+size+'); linear probing; unique keys, no deletion or resizing.')
  const initial=view('Begin insertions',keys[0]??null,-1)
  for(const [i,k] of keys.entries()){
    let p=((k%size)+size)%size
    steps.push(step('Where does h('+k+') initially point?',String(p),[String((p+1)%size),String((p+size-1)%size)],'Normalize the remainder to a valid slot.',view('Initial hash',k,p),steps.length))
    while(slots[p]!==null){
      const old=p;p=(p+1)%size
      steps.push(step('Slot '+old+' is occupied. Next probe?',String(p),[String(old),String((p+1)%size)],'Linear probing advances by one and wraps at the table size.',view('Collision: probe next',k,p),steps.length))
    }
    slots[p]=k
    steps.push(step('Slot '+p+' is empty. What next?','Store '+k+' here',['Overwrite the previous occupied slot','Stop without inserting'],'An empty slot ends the probe. Other keys are preserved.',view('Inserted',keys[i+1]??null,-1),steps.length))
  }
  return {id,title:'Insert '+keys.join(', ')+' into '+size+' slots',intro:'Predict collisions and wraparound. This is open addressing, not Java HashMap’s bucket strategy.',initial,steps,transfer:'Compare separate chaining and linear probing. What happens as load factor approaches one?'}
}
export function windowTrace(values:number[],k:number,id:string):Scenario {
  if(!Number.isInteger(k)||k<1||k>values.length)throw new Error('Invalid window width')
  let left=0,right=k-1,sum=values.slice(0,k).reduce((a,b)=>a+b,0),best=sum
  const steps:Transition[]=[]
  const view=(title:string)=>frame(title,[lane('Array',values.map((v,i)=>cell(String(i),v,i>=left&&i<=right?'active':'muted'))),lane('Window state',[cell('left',left),cell('right',right),cell('sum',sum),cell('best',best,'success')])])
  const initial=view('First window')
  while(right<values.length-1){
    const outgoing=values[left],incoming=values[right+1],old=sum
    sum=sum-outgoing+incoming;left++;right++;best=Math.max(best,sum)
    steps.push(step('Slide one place. What is the new sum?',String(sum),[String(old+incoming),String(old-outgoing),String(sum+1)],old+' − ('+outgoing+') + ('+incoming+') = '+sum+'. Update the maximum if needed.',view('Window advanced'),steps.length))
  }
  steps.push(step('What is the maximum sum over all windows?',String(best),[String(sum),String(best+1),String(best-1)],'The best variable preserves the maximum seen across all complete windows.',view('Return best'),steps.length))
  return {id,title:values.join(', ')+' · k='+k,intro:'Track a fixed-size window, including negative values.',initial,steps,transfer:'Implement maximum fixed-window sum, then compare with the variable-size window technique.'}
}
const memory=(id:string,mutation:boolean):Scenario=>{
  const snapshot=(title:string,a:string,b:string,x:number,y?:number)=>frame(title,[lane('Stack references',[cell('a',a,'active'),cell('b',b,'active')]),lane('Heap objects',[cell('O1.value',x),...(y===undefined?[]:[cell('O2.value',y)])])],'References are abstract object identities, not raw JVM addresses.')
  const initial=snapshot('Box a = new Box(7); Box b = a;','O1','O1',7)
  const first=mutation?snapshot('b.value = 9;','O1','O1',9):snapshot('b = new Box(9);','O1','O2',7,9)
  const steps=[step(mutation?'After b.value = 9, what is a.value?':'After b = new Box(9), what is a.value?',mutation?'9':'7',[mutation?'7':'9','null'],mutation?'Both references identify the same mutable object.':'Reassignment changes b, not a or O1.',first,0),step('Does setting b = null necessarily free O1?','No; a still references O1',['Yes, immediately','Yes, on the next method return'],'Garbage collection depends on reachability; a keeps O1 reachable.',snapshot('b = null;','O1','null',mutation?9:7,mutation?undefined:9),1)]
  return {id,title:mutation?'Aliasing and mutation':'Reference reassignment',intro:'Predict what Java references point to, and distinguish mutation from rebinding.',initial,steps,transfer:'Write a Box class and a method that reassigns a parameter. Explain why Java is pass-by-value.'}
}
function transaction(id:string,atomic:boolean):Scenario {
  const view=(title:string,balance:number,a:string,b:string,note?:string)=>frame(title,[lane('Committed database',[cell('balance',balance,'success')]),lane('Transaction A',[cell('operation',a,'active')]),lane('Transaction B',[cell('operation',b,'active')])],note)
  const initial=view('Start balance 100',100,'withdraw 10','withdraw 20',atomic?'Atomic SQL UPDATE balance = balance - amount; PostgreSQL READ COMMITTED.':'Read-modify-write with separate SELECT and absolute UPDATE; READ COMMITTED.')
  const afterRead=view('A and B prepare',100,atomic?'UPDATE −10':'read 100 → plan 90',atomic?'UPDATE −20':'read 100 → plan 80')
  const afterA=view('A commits',90,'committed',atomic?'waiting / update next':'planned write 80')
  const final=view('B commits',atomic?70:80,'committed','committed')
  return {id,title:atomic?'Atomic updates':'Lost update',intro:'Two withdrawals race against a shared balance. Predict committed values.',initial,steps:[
    step('Before either write commits, what balance is visible to a new reader?','100',['90','70'],'Uncommitted changes are not visible in this scenario.',afterRead,0),
    step('A completes its withdrawal. What is committed?','90',['80','100'],'A subtracts 10 from 100.',afterA,1),
    step('B now completes. What is the final balance?',atomic?'70':'80',[atomic?'80':'70','90'],atomic?'The atomic UPDATE acts on the latest committed row after any lock wait.':'B writes its stale computed value 80, losing A’s update.',final,2)
  ],transfer:'Reproduce both cases using two PostgreSQL sessions; compare SELECT FOR UPDATE and atomic UPDATE. Discuss retry on serialization failure.'}
}
function replication(id:string,majority:boolean):Scenario {
  const view=(title:string,values:string[],ack:string)=>frame(title,[lane('Client',[cell('response',ack,'active')]),lane('Replicas',values.map((v,i)=>cell(['leader A','follower B','follower C'][i],v,v==='v2'?'success':v==='offline'?'muted':'normal')))],'Simplified three-replica majority-commit model. Election safety and log terms are omitted.')
  return {id,title:majority?'Majority acknowledgement':'Premature acknowledgement',intro:'A client writes v2. Predict what survives a leader crash.',initial:view('Initial committed v1',['v1','v1','v1'],'pending'),steps:[
    step('A writes v2 locally. Has a majority stored v2?','No',['Yes','All replicas have v2'],'One replica is not a majority of three.',view('Local append',['v2','v1','v1'],majority?'pending':'acknowledged (unsafe policy)'),0),
    step(majority?'B also persists v2. Is two of three a majority?':'A crashes before replication. Can B or C recover v2 from their own logs?',majority?'Yes':'No',[majority?'No':'Yes','Only C decides'],majority?'Two durable copies form a majority; this model permits acknowledging.':'Neither surviving replica stored v2. The acknowledged write can be lost.',majority?view('Majority persisted',['v2','v2','v1'],'acknowledged'):view('Leader crashes',['offline','v1','v1'],'acknowledged, v2 lost'),1),
    ...(majority?[step('A crashes after the majority commit. Does at least one surviving replica contain v2?','Yes',['No','Only if C already has v2'],'B contains v2; a correct consensus protocol must preserve committed entries during election.',view('Leader crashes',['offline','v2','v1'],'acknowledged'),2)]:[])
  ],transfer:'Explain why majority intersection alone is not a complete consensus protocol. Review Raft election restrictions and durable logs.'}
}
function tcp(id:string,lost:boolean):Scenario {
  const v=(title:string,c:string,s:string,wire:string)=>frame(title,[lane('Endpoints',[cell('client',c),cell('server',s)],true),lane('In flight',[cell('packet',wire,'active')])],'Simplified TCP three-way handshake; retransmission timers and sequence arithmetic omitted.')
  return {id,title:lost?'Lost SYN-ACK':'Normal handshake',intro:'Predict handshake messages and what each endpoint knows.',initial:v('Client initiates','CLOSED','LISTEN','none'),steps:[
    step('What is the first packet?','SYN',['ACK','FIN'],'Client initiates a connection with SYN.',v('Client sends SYN','SYN-SENT','LISTEN','SYN'),0),
    step('Server receives SYN. What does it reply?','SYN-ACK',['FIN','RST'],'Server acknowledges the client sequence and sends its own SYN.',v(lost?'SYN-ACK lost':'SYN-ACK sent','SYN-SENT','SYN-RECEIVED',lost?'lost SYN-ACK':'SYN-ACK'),1),
    ...(lost?[step('No SYN-ACK arrives. What can the client do after timeout?','Retransmit SYN',['Assume established','Send application data as if connected'],'A missing reply requires retransmission or eventually failure; not assumed success.',v('Retry and response','SYN-SENT','SYN-RECEIVED','retransmitted SYN / SYN-ACK'),2)]:[]),
    step('Client receives SYN-ACK. What completes the handshake at server?','ACK',['Another FIN','No packet required'],'Client sends ACK; server reaches ESTABLISHED when it receives it.',v('Handshake complete','ESTABLISHED','ESTABLISHED','ACK delivered'),lost?3:2)
  ],transfer:'Capture a local connection with Wireshark or tcpdump and identify SYN, SYN-ACK, ACK and retransmission.'}
}
export function kvBytes(tokens:number,layers:number,kvHeads:number,headDim:number,bytesPerElement:number) {
  return 2*tokens*layers*kvHeads*headDim*bytesPerElement
}
function kv(id:string,headCount:number):Scenario {
  const bytes=(tokens:number)=>kvBytes(tokens,4,headCount,16,2)
  const view=(title:string,tokens:number)=>frame(title,[lane('Token cache',Array.from({length:tokens},(_,i)=>cell('t'+i,'K + V',i===tokens-1?'active':'normal'))),lane('Per sequence',[cell('layers',4),cell('KV heads',headCount),cell('head dim',16),cell('bytes/element',2)]),lane('Cache memory',[cell('bytes',bytes(tokens),'success')])],'Simplified unpadded KV tensors; excludes weights, allocator overhead, activations and temporary workspace.')
  return {id,title:headCount===2?'Two KV heads':'Four KV heads',intro:'A tiny model caches K and V for each token in every layer. Predict memory growth.',initial:view('Prefill two tokens',2),steps:[
    step('Decode one token. What is the new KV cache size?',String(bytes(3))+' B',[String(bytes(2))+' B',String(bytes(3)*2)+' B'],'2 × tokens × layers × KV heads × head dimension × bytes per element.',view('Decode one token',3),0),
    step('Decode one more token. How much additional memory is needed?',String(bytes(1))+' B',[String(bytes(4))+' B','0 B'],'One more token adds one K and V per layer and KV head.',view('Decode another token',4),1)
  ],transfer:'Calculate cache memory for a realistic model at 4,096 tokens. Compare multi-head and grouped-query attention.'}
}
export function bracketTrace(text:string,id:string):Scenario {
  const stack:string[]=[],steps:Transition[]=[]
  const pairs:Record<string,string>={')':'(',']':'[','}':'{'}
  const view=(i:number,title:string)=>frame(title,[lane('Input',Array.from(text,(v,j)=>cell(String(j),v,j===i?'active':j<i?'muted':'normal'))),lane('Stack: bottom → top',stack.map((v,j)=>cell(String(j),v,j===stack.length-1?'active':'normal')),true)])
  const initial=view(0,'Begin scanning')
  let invalid=false
  for(const [i,c] of Array.from(text).entries()){
    if('([{'.includes(c)){
      stack.push(c)
      steps.push(step('Read '+c+'. What happens to the stack?','Push '+c,['Pop the top','Return false'],'An opening bracket must wait for its matching close.',view(i+1,'Push opening bracket'),steps.length))
    }else{
      const top=stack.at(-1)
      if(top!==pairs[c]||top===undefined){
        invalid=true
        steps.push(step('Read '+c+'. Top is '+(top??'empty')+'. What next?','Return false',['Pop and continue','Push '+c],'A close must match the most recent unmatched opening bracket.',view(i,'Mismatch'),steps.length));break
      }
      stack.pop()
      steps.push(step('Read '+c+'. What next?','Pop '+top,['Push '+c,'Return false'],'The closing bracket matches the top of the stack.',view(i+1,'Matched pair'),steps.length))
    }
  }
  if(!invalid)steps.push(step('Input exhausted. Is it valid?',stack.length?'false':'true',[stack.length?'true':'false','Depends on string length'],'The stack must be empty at the end.',view(text.length,'Return result'),steps.length))
  return {id,title:text||'Empty input',intro:'Use last-in, first-out matching, not just counts of brackets.',initial,steps,transfer:'Implement LC 20 with ArrayDeque. Test a leading close, crossed pairs and a trailing unmatched opening.'}
}
export function bfsTrace(graph:Record<string,string[]>,start:string,id:string):Scenario {
  const queue=[start],seen=new Set([start]),visited:string[]=[],steps:Transition[]=[]
  const view=(title:string)=>frame(title,[lane('Graph adjacency',Object.entries(graph).map(([n,edges])=>cell(n,edges.join(', ')||'none',visited.includes(n)?'success':'normal'))),lane('FIFO queue: front → rear',queue.map((n,i)=>cell(String(i),n,i===0?'active':'normal')),true),lane('Discovered',[...seen].map(n=>cell('node',n))),lane('Visited order',visited.map((n,i)=>cell(String(i),n,'success')),true)],'Mark nodes discovered when enqueued, not when dequeued. Adjacency order is fixed.')
  const initial=view('Enqueue '+start)
  while(queue.length){
    const n=queue.shift()!
    visited.push(n)
    for(const neighbor of graph[n]??[]){
      if(!seen.has(neighbor)){seen.add(neighbor);queue.push(neighbor)}
    }
    steps.push(step('Which node will be visited next (removed from queue)?',n,[...Object.keys(graph).filter(v=>v!==n),'No node'],n+' is at the front. Enqueue undiscovered neighbors in adjacency order.',view('Visit '+n),steps.length))
  }
  steps.push(step('Queue empty. What should BFS do?','Stop',['Re-enqueue visited nodes','Restart from the first node'],'All nodes reachable from the start have been processed.',view('Traversal finished'),steps.length))
  return {id,title:'Start '+start,intro:'Predict FIFO traversal in a graph with cycles or converging paths.',initial,steps,transfer:'Implement BFS in Java and return shortest unweighted distances; handle disconnected components.'}
}

export const LABS:Lab[]=[
 {id:'duplicate',title:'Hash set membership',track:'DSA',topics:['dsa-java-hashing','dsa-java-arrays'],scenarios:[duplicateTrace([4,2,7,1,7],'repeat'),duplicateTrace([-2,0,9],'unique')]},
 {id:'binary-search',title:'Binary search boundaries',track:'DSA',topics:['dsa-java-searching'],scenarios:[binarySearch([1,3,5,7,9,11,13],11,'found'),binarySearch([2,4,8,12,16],7,'absent')]},
 {id:'reverse-list',title:'Linked-list pointer reversal',track:'DSA',topics:['dsa-java-linked-lists','pointers-references'],scenarios:[reverseTrace([1,2,3],'three'),reverseTrace([8,8,2],'repeated')]},
 {id:'window',title:'Sliding window state',track:'DSA',topics:['dsa-java-sliding-window','dsa-java-arrays'],scenarios:[windowTrace([2,1,5,1,3,2],3,'positive'),windowTrace([-4,-2,-7,-1],2,'negative')]},
 {id:'recursion',title:'Recursion stack and returns',track:'DSA',topics:['dsa-java-recursion','recursion-mental-model'],scenarios:[factorialTrace(3,'three'),factorialTrace(0,'base')]},
 {id:'collisions',title:'Hash collisions and probing',track:'DSA',topics:['dsa-java-hashing'],scenarios:[collisionTrace([2,7,12],5,'cluster'),collisionTrace([4,9,14],5,'wrap')]},
 {id:'brackets',title:'Stack and bracket matching',track:'DSA',topics:['dsa-java-stacks'],scenarios:[bracketTrace('([{}])','nested'),bracketTrace('([)]','crossed')]},
 {id:'bfs',title:'Breadth-first graph traversal',track:'DSA',topics:['dsa-java-graphs-basics','dsa-java-queues','dsa-java-binary-trees'],scenarios:[bfsTrace({A:['B','C'],B:['D'],C:['D'],D:[]},'A','diamond'),bfsTrace({A:['B'],B:['C'],C:['A'],D:[]},'B','cycle')]},
 {id:'memory',title:'Java references and heap',track:'CS',topics:['memory-stack-heap','pointers-references'],scenarios:[memory('alias',true),memory('rebind',false)]},
 {id:'transactions',title:'Database transaction race',track:'CS',topics:['relational-databases','relational-databases-sql','database-internals'],scenarios:[transaction('lost',false),transaction('atomic',true)]},
 {id:'tcp',title:'TCP handshake and retry',track:'Systems',topics:['rpc','firewalls','aws-vpc-networking'],scenarios:[tcp('normal',false),tcp('loss',true)]},
 {id:'replication',title:'Replication and leader failure',track:'Systems',topics:['distributed-systems'],scenarios:[replication('unsafe',false),replication('majority',true)]},
 {id:'kv-cache',title:'LLM KV-cache memory',track:'AI',topics:['inference-optimization','transformers','llm-ops'],scenarios:[kv('two',2),kv('four',4)]},
]
export function labsForTopic(id:string){return LABS.filter(l=>l.topics.includes(id))}
export function labForProblem(id:number){return ({217:'duplicate',704:'binary-search',20:'brackets',206:'reverse-list'} as Partial<Record<number,string>>)[id]}
// Related concepts are suggestions, not solution-equivalent assessments.
export const VISUAL_KEY='visualLabProgressV1'
export type VisualProgress=Record<string,number[]>
export function scenarioKey(lab:Lab,scenario:Scenario){return lab.id+'/'+scenario.id}
export function readAnswers(scenario:Scenario,raw:unknown):number[]{
  if(!Array.isArray(raw))return []
  const valid:number[]=[]
  for(const [i,a] of raw.entries()){
    if(i>=scenario.steps.length||!Number.isInteger(a)||a<0||a>=scenario.steps[i].options.length)break
    valid.push(a)
  }
  return valid
}
export function submitPrediction(scenario:Scenario,answers:number[],index:number,choice:number){
  const valid=readAnswers(scenario,answers)
  if(index!==valid.length||index>=scenario.steps.length||!Number.isInteger(choice)||choice<0||choice>=scenario.steps[index].options.length)return valid
  return [...valid,choice]
}
export function predictionScore(scenario:Scenario,answers:number[]){
  const valid=readAnswers(scenario,answers)
  return {correct:valid.filter((a,i)=>a===scenario.steps[i].correct).length,answered:valid.length,total:scenario.steps.length,complete:valid.length===scenario.steps.length}
}
