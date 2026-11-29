// Original recall variations. Exact short-answer checks, not free-text semantic grading.
export interface RecallVariant { prompt:string; format:string; accepted:string[]; explanation:string }
export interface RecallCard { id:string; title:string; kind:'coding'|'visual'; variants:RecallVariant[]; problemId?:number; labId?:string; misconception:string }
const v=(prompt:string,format:string,answer:string|string[],explanation:string):RecallVariant=>({prompt,format,accepted:typeof answer==='string'?[answer]:answer,explanation})
const n='Enter a single number.'
const b='Enter true or false.'
const seq='Enter comma-separated values, without brackets.'
const coding=(id:number,title:string,misconception:string,variants:RecallVariant[]):RecallCard=>({id:'code:'+id,title,kind:'coding',problemId:id,misconception,variants})
const visual=(id:string,title:string,misconception:string,variants:RecallVariant[]):RecallCard=>({id:'visual:'+id,title,kind:'visual',labId:id,misconception,variants})
export const RECALL_CARDS:RecallCard[]=[
 coding(217,'Contains Duplicate','Membership must be checked before insertion.',[
  v('Stream: 6, -2, 9, -2, 6. At which zero-based index can you first conclude a duplicate exists?',n,'3','Index 3 repeats -2. Earlier elements are distinct.'),
  v('Stream: 0, -1, 8, 2. After scanning every value, what should containsDuplicate return?',b,'false','All four keys are distinct; a set membership check never hits.')]),
 coding(1,'Two Sum','Store prior indices; do not reuse the current element.',[
  v('nums=[3,2,4], target=6. Give the two zero-based indices in ascending order.',seq,'1,2','2+4=6; using index 0 twice would be invalid.'),
  v('nums=[-4,7,0,5], target=1. Give the two zero-based indices in ascending order.',seq,'0,3','-4+5=1. Lookup the complement among prior indices.')]),
 coding(242,'Valid Anagram','Equal character sets do not guarantee equal frequencies.',[
  v('Are "aabbc" and "abbbc" anagrams?',b,'false','Counts of a and b differ even though the distinct letters match.'),
  v('Are "abbc" and "cbba" anagrams?',b,'true','Both have one a, two b and one c.')]),
 coding(125,'Valid Palindrome','Ignore punctuation and case; compare the remaining characters.',[
  v('Is "No lemon, no melon!" a palindrome after normalization?',b,'true','Normalized text is nolemonnomelon, which reads the same in reverse.'),
  v('Is "1a, a2" a palindrome after normalization?',b,'false','Digits are alphanumeric. 1 and 2 differ.')]),
 coding(283,'Move Zeroes','Preserve relative order of nonzero elements.',[
  v('Apply Move Zeroes to [0,-2,0,4,-1]. Give the final array.',seq,'-2,4,-1,0,0','The nonzeros retain their original order; remaining cells become zero.'),
  v('Apply Move Zeroes to [3,0,0,3,2]. Give the final array.',seq,'3,3,2,0,0','Each nonzero is copied to the next write position.')]),
 coding(704,'Binary Search','Maintain an inclusive interval containing the target if present.',[
  v('Sorted [2,4,6,8,10,12,14], target=4. Initially lo=0, hi=6. After one comparison give lo,hi.',seq,'0,2','mid=3 has value 8, so hi=mid-1=2.'),
  v('Sorted [1,5,9,12,20], target=10. Initially lo=0,hi=4. After one comparison give lo,hi.',seq,'3,4','mid=2 has value 9, so lo=mid+1=3.')]),
 coding(20,'Valid Parentheses','Closers must match the latest unmatched opener.',[
  v('Is "{[()]}" valid?',b,'true','Each closing bracket matches the top of the stack.'),
  v('Is "([]{)" valid?',b,'false','The final ) encounters { at the top.')]),
 coding(206,'Reverse Linked List','Save the next node before redirecting curr.next.',[
  v('Before reversing N0→N1→N2→null, prev=null and curr=N0. After one complete iteration, what is curr?', 'Enter node identity, e.g. N1.','N1','Save N1, redirect N0.next to null, advance prev=N0 and curr=N1.'),
  v('Reverse a list with values 7→7→2→4. Give the resulting values.',seq,'4,2,7,7','Node identities stay distinct even when values repeat.')]),
 visual('duplicate','Set membership trace','Check membership before inserting the current key.',[
  v('Seen set={-1,4,8}. Incoming key=4. Is it a repeat?',b,'true','4 is already present.'),
  v('Seen set={0,2,9}. Incoming key=-2. What is the set size after inserting it?',n,'4','-2 is new, so size grows by one.')]),
 visual('binary-search','Search boundary trace','Exclude mid from the next interval when it does not match.',[
  v('lo=2,hi=8,mid=5. a[mid] is greater than the target. What is next hi?',n,'4','The middle cannot contain the target; hi becomes mid-1.'),
  v('lo=3,hi=3 and the only value differs from the target. How many candidates remain after updating bounds?',n,'0','The interval becomes empty.')]),
 visual('reverse-list','Pointer state trace','Keep the unreversed chain reachable.',[
  v('prev=N2, curr=N3, curr.next=N4. To which node should curr.next be redirected?','Enter node identity.','N2','Redirect to prev after saving N4.'),
  v('When curr=null after reversing a nonempty list, which variable is the new head?','Enter prev or curr.','prev','prev points to the reversed chain.')]),
 visual('window','Sliding window arithmetic','Subtract the outgoing value and add the incoming value.',[
  v('Window sum=8, outgoing=-3, incoming=2. What is the next sum?',n,'13','8-(-3)+2=13.'),
  v('Window sum=-7, outgoing=-4, incoming=-8. What is the next sum?',n,'-11','-7-(-4)-8=-11.')]),
 visual('recursion','Recursion stack','A caller waits for the callee return; each call owns a frame.',[
  v('For f(n)=n*f(n-1), f(0)=1, what value does f(3) return?',n,'6','3*2*1=6.'),
  v('Calling f(4) pushes f(3), f(2), f(1), f(0) before any return. How many frames are active at peak?',n,'5','Count the original call plus each smaller call.')]),
 visual('collisions','Hash collision probing','Linear probing wraps around the table.',[
  v('Table size=7, slot 6 occupied. Linear probing: which index is next?',n,'0','(6+1) mod 7=0.'),
  v('Table size=5. Using floorMod(key,5), which initial slot does -1 map to?',n,'4','Nonnegative modulo maps -1 to 4.')]),
 visual('brackets','Stack matching','Counts alone cannot detect crossed bracket order.',[
  v('Stack bottom→top is [ followed by (. Next input is ]. Can it close the top?',b,'false','The top is (, which requires ).'),
  v('Stack initially empty. Process "({[". How many opening brackets are stored?',n,'3','Every opening bracket is pushed.')]),
 visual('bfs','Breadth-first traversal','Mark discovered on enqueue, and dequeue in FIFO order.',[
  v('Queue front→rear B,C. Visiting B discovers D. Give queue front→rear after B is removed and D enqueued.',seq,'C,D','FIFO leaves C first; D joins the rear.'),
  v('A and B both point to C. C is already discovered when B is visited. Should B enqueue C again?',b,'false','Mark on enqueue to avoid duplicates and cycles.')]),
 visual('memory','Java reference aliasing','Mutation of a shared object differs from reassigning a variable.',[
  v('Box a has value 4. Box b=a. b.value=12. What is a.value?',n,'12','Both references name the same object.'),
  v('Box a has value 4. Box b=a. b=new Box(12). What is a.value?',n,'4','Reassigning b does not mutate the original box.')]),
 visual('transactions','Lost update vs atomic update','Absolute stale writes overwrite concurrent changes.',[
  v('Balance 200. Two transactions read 200; A writes 170, commits; B writes stale computed 150, commits. Final balance?',n,'150','B overwrites A’s subtraction.'),
  v('Balance 200. A commits atomic subtract 30; B then commits atomic subtract 50. Final balance?',n,'120','Both changes apply to the latest row.')]),
 visual('tcp','TCP handshake','A missing reply is not a successful connection.',[
  v('Client sends SYN, server responds SYN-ACK. What does the client send to complete the handshake?','Enter packet name.','ACK','The final ACK lets the server enter ESTABLISHED.'),
  v('A SYN-ACK is lost before reaching the client. May the client assume the connection is established?',b,'false','It must retry or eventually fail.')]),
 visual('replication','Majority persistence','A local acknowledgement is not a majority commit.',[
  v('A cluster has five replicas. How many durable copies form a majority?',n,'3','floor(5/2)+1=3.'),
  v('A write is acknowledged by leader alone, then the leader loses its disk before replication. Can followers recover the missing write from their logs?',b,'false','No follower has the entry. A complete consensus protocol needs stronger commit rules.')]),
 visual('kv-cache','KV-cache memory','Count both keys and values, layers, KV heads, dimension and element bytes.',[
  v('One sequence: 3 tokens, 2 layers, 2 KV heads, head dimension 8, FP16 (2 bytes). Unpadded KV bytes?',n,'384','2*3*2*2*8*2=384 bytes.'),
  v('One sequence: 4 layers, 1 KV head, head dimension 16, FP16. How many extra bytes does one new token add?',n,'256','2*4*1*16*2=256 bytes.')]),
]
export const cardById=(id:string)=>RECALL_CARDS.find(c=>c.id===id)
export function normalizeAnswer(answer:string):string{
 return answer.trim().toLowerCase().replace(/^\[|\]$/g,'').replace(/\s*,\s*/g,',').replace(/\s+/g,' ')
}
export function answerMatches(variant:RecallVariant,answer:string){
 return variant.accepted.some(a=>normalizeAnswer(a)===normalizeAnswer(answer))
}
