import { ENGINEERING_LABS } from './engineeringBank'
export type RoundKind='dsa'|'machine'|'design'|'cs'|'behavioral'
export interface InterviewRound {key:string;kind:RoundKind;title:string;minutes:number;prompt:string;follow:string;rubric:readonly string[];problemId?:number;starter?:string;caseNames?:readonly string[]}
const dsa:InterviewRound[] = [
  {
    "key": "dsa:11001",
    "kind": "dsa",
    "title": "Longest consecutive sequence",
    "minutes": 40,
    "prompt": "Given an unsorted integer array, return the length of the longest run of consecutive values. Duplicates do not extend a run. Values are between -10^8 and 10^8. Aim for expected O(n).",
    "follow": "What changes if the integers arrive in a stream and you need the current longest run after each insertion?",
    "rubric": [
      "Explain why only sequence starts are expanded.",
      "Analyze expected time and auxiliary memory.",
      "Handle empty arrays, negative values and duplicates."
    ],
    "problemId": 11001,
    "starter": "class Solution {\n    int longestConsecutive(int[] nums) { return 0; }\n}",
    "caseNames": [
      "unsorted",
      "duplicates and negatives",
      "empty",
      "single"
    ]
  },
  {
    "key": "dsa:11002",
    "kind": "dsa",
    "title": "Subarray sum equals K",
    "minutes": 40,
    "prompt": "Count contiguous nonempty subarrays whose sum equals k. Values may be negative or zero. Assume all prefix sums and the answer fit int. Aim for expected O(n).",
    "follow": "How would you return the longest matching subarray rather than count every match?",
    "rubric": [
      "Derive the relationship between two prefix sums.",
      "Explain why ordinary sliding window fails with negatives.",
      "Count repeated prefix sums and include the empty prefix."
    ],
    "problemId": 11002,
    "starter": "class Solution {\n    int subarraySum(int[] nums, int k) { return 0; }\n}",
    "caseNames": [
      "overlap",
      "negative values",
      "zero multiplicity",
      "empty"
    ]
  },
  {
    "key": "dsa:11003",
    "kind": "dsa",
    "title": "Daily temperatures",
    "minutes": 40,
    "prompt": "For each temperature, return how many days until a strictly warmer day. Return zero if no such day exists. Aim for O(n).",
    "follow": "How would you adapt the solution to return the next strictly warmer temperature rather than the distance?",
    "rubric": [
      "State the stack invariant.",
      "Explain why equal temperatures cannot resolve an earlier day.",
      "Use amortized analysis to show linear time."
    ],
    "problemId": 11003,
    "starter": "class Solution {\n    int[] dailyTemperatures(int[] temperatures) { return new int[temperatures.length]; }\n}",
    "caseNames": [
      "mixed",
      "equal values",
      "descending",
      "empty"
    ]
  },
  {
    "key": "dsa:11004",
    "kind": "dsa",
    "title": "Course schedule",
    "minutes": 40,
    "prompt": "There are n courses labeled 0 through n-1. Each prerequisite pair [a,b] means b must precede a. Return whether all courses can be completed. Inputs contain valid indices, possibly disconnected components.",
    "follow": "How would you return one valid course ordering or report that no ordering exists?",
    "rubric": [
      "Model prerequisites with correctly oriented edges.",
      "Detect cycles across disconnected components.",
      "Explain O(V+E) time and space."
    ],
    "problemId": 11004,
    "starter": "class Solution {\n    boolean canFinish(int n, int[][] prerequisites) { return false; }\n}",
    "caseNames": [
      "DAG",
      "cycle",
      "disconnected cycle",
      "self loop"
    ]
  }
]
const written:InterviewRound[] = [
  {
    "key": "design:notifications",
    "kind": "design",
    "title": "Multi-channel notification service",
    "minutes": 45,
    "prompt": "Design a service sending email, SMS and push for 10 million users. Peak 5,000 requests/s, provider outages, duplicate requests and user preferences must be handled.",
    "follow": "A provider accepts a message but its acknowledgement times out. How do you avoid duplicate delivery while preserving eventual delivery?",
    "rubric": [
      "Clarifies delivery guarantees, user preferences and scope",
      "Estimates traffic, storage and latency budget",
      "Defines APIs, queues, workers and data model",
      "Handles idempotency, backpressure, retry and DLQ",
      "Explains monitoring, privacy and failure recovery"
    ]
  },
  {
    "key": "design:booking",
    "kind": "design",
    "title": "Ticket booking under contention",
    "minutes": 45,
    "prompt": "Design a ticket booking system for a popular event with 50,000 seats and a burst of 100,000 users. Prevent overselling while allowing expiring reservations and payment retries.",
    "follow": "Payment succeeds just after the reservation expires. What state transitions and reconciliation are required?",
    "rubric": [
      "Clarifies reservation semantics and consistency",
      "Estimates traffic and identifies hotspots",
      "Defines state machine, API and durable data model",
      "Explains concurrency and idempotency",
      "Addresses expiry, recovery and observability"
    ]
  },
  {
    "key": "design:rag",
    "kind": "design",
    "title": "Tenant-isolated knowledge search",
    "minutes": 45,
    "prompt": "Design an internal document question-answering service for 500 tenants. Documents change daily. Answers must cite sources and never expose another tenant's content.",
    "follow": "Retrieval quality drops after a new embedding model rollout. How do you detect, roll back and recover safely?",
    "rubric": [
      "Clarifies ingestion, freshness and quality objectives",
      "Defines indexing, retrieval and generation pipeline",
      "Enforces tenant isolation at every boundary",
      "Plans evaluation, rollout and rollback",
      "Estimates capacity, latency and cost trade-offs"
    ]
  },
  {
    "key": "cs:transaction",
    "kind": "cs",
    "title": "Transaction isolation and lost updates",
    "minutes": 25,
    "prompt": "Two workers read a balance of 100 and each computes a withdrawal of 30. Both write 70 and commit. Explain the anomaly, how READ COMMITTED relates, and propose two correct fixes.",
    "follow": "How would deadlock or serialization failure affect your retry policy?",
    "rubric": [
      "Identifies stale read-modify-write and lost update",
      "Distinguishes isolation guarantees from application logic",
      "Explains atomic conditional update or locking",
      "Discusses retries, contention and testing"
    ]
  },
  {
    "key": "cs:java",
    "kind": "cs",
    "title": "Java concurrency and visibility",
    "minutes": 25,
    "prompt": "A shared boolean stop flag is written by one thread and read in a loop by another. A second shared integer counter is incremented by multiple threads. Explain visibility, atomicity and appropriate fixes.",
    "follow": "Would making the counter volatile make ++counter atomic? Why?",
    "rubric": [
      "Explains happens-before and visibility",
      "Distinguishes volatile from atomic read-modify-write",
      "Selects suitable atomic or locking approach",
      "Describes a test and its limitations"
    ]
  },
  {
    "key": "cs:network",
    "kind": "cs",
    "title": "HTTP timeouts and retries",
    "minutes": 25,
    "prompt": "A client sends a POST, times out, and retries. The server had already committed the first request. Explain what the client can know, the potential failure and a robust API design.",
    "follow": "How do you distinguish connection timeout, request deadline and server processing latency in telemetry?",
    "rubric": [
      "Separates transport outcome from application commit",
      "Identifies duplicate side effects",
      "Defines idempotency keys and persistent result semantics",
      "Explains retry budgets, tracing and reconciliation"
    ]
  },
  {
    "key": "behavior:incident",
    "kind": "behavioral",
    "title": "Own a production incident",
    "minutes": 20,
    "prompt": "Describe a genuine incident you helped resolve. State impact, your role, evidence, decisions, mitigation and measurable outcome. Anonymize confidential information.",
    "follow": "What did you change afterward to prevent recurrence, and how did you verify it?",
    "rubric": [
      "Explains situation and personal responsibility",
      "Uses specific evidence and actions",
      "Quantifies impact where genuinely available",
      "Describes prevention and learning"
    ]
  },
  {
    "key": "behavior:conflict",
    "kind": "behavioral",
    "title": "Technical disagreement",
    "minutes": 20,
    "prompt": "Describe a real disagreement over an engineering decision. Explain alternatives, constraints, how you gathered evidence and the outcome.",
    "follow": "What would you do differently if your preferred option was rejected?",
    "rubric": [
      "Describes genuine disagreement and stakes",
      "Shows trade-offs and evidence rather than blame",
      "Explains collaboration and own contribution",
      "Reflects on outcome and learning"
    ]
  },
  {
    "key": "behavior:ownership",
    "kind": "behavioral",
    "title": "Deliver under constraints",
    "minutes": 20,
    "prompt": "Describe a genuine project with a deadline or resource constraint. Explain scope, risks, prioritization, communication and the outcome.",
    "follow": "Which shortcut did you reject, and how did you manage any remaining debt?",
    "rubric": [
      "Clarifies constraint and ownership",
      "Explains prioritized decisions and alternatives",
      "Shows communication and risk handling",
      "Supports outcomes with honest evidence"
    ]
  }
]
export const INTERVIEW_ROUNDS:InterviewRound[]=[...dsa,...ENGINEERING_LABS.map((l):InterviewRound=>({key:'machine:'+l.id,kind:'machine',title:l.title,minutes:l.minutes,prompt:l.brief+'\nContract: '+l.contract,follow:l.change,rubric:['States component invariant and explains design','Tests boundaries and failure cases','Explains complexity, resource or concurrency trade-offs','Defends response to the change request'],problemId:l.id,starter:l.starter,caseNames:l.caseNames})),...written]
export const ROUND_KINDS:RoundKind[]=['dsa','machine','design','cs','behavioral']
export const INTERVIEW_STARTERS:Record<number,string>=Object.fromEntries(dsa.map(r=>[r.problemId!,r.starter!]))
export const roundByKey=(key:string)=>INTERVIEW_ROUNDS.find(r=>r.key===key)
