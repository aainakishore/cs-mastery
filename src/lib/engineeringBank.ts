export const ENGINEERING_LABS = [
  {
    "id": 10001,
    "slug": "lru",
    "title": "LRU cache",
    "minutes": 60,
    "brief": "Build a bounded integer cache. get returns -1 on miss, successful reads and all puts refresh recency. Evict the least recently used key when capacity is exceeded. Capacity is positive; values are nonnegative.",
    "contract": "Solution(int capacity), int get(int key), void put(int key,int value)",
    "starter": "class Solution {\n    Solution(int capacity) {}\n    int get(int key) { return -1; }\n    void put(int key, int value) {}\n}",
    "invariant": "At most capacity keys; access order determines eviction.",
    "change": "Add eviction metrics without changing lookup semantics.",
    "caseNames": [
      "read refresh",
      "overwrite refresh",
      "capacity one",
      "miss does not insert"
    ],
    "example": "Solution s=new Solution(2); s.put(1,10); s.put(2,20); s.get(1); s.put(3,30); return s.get(2)+\",\"+s.get(1)+\",\"+s.get(3);",
    "expected": "-1,10,30"
  },
  {
    "id": 10002,
    "slug": "rate-limiter",
    "title": "Sliding-window rate limiter",
    "minutes": 60,
    "brief": "Allow at most limit accepted requests per client in (now-windowMs, now]. Rejected requests do not count. Timestamps are nonnegative and nondecreasing per client. Both constructor arguments are positive.",
    "contract": "Solution(int limit,long windowMs), boolean allow(String client,long now)",
    "starter": "class Solution {\n    Solution(int limit, long windowMs) {}\n    boolean allow(String client, long now) { return false; }\n}",
    "invariant": "Only accepted events strictly newer than now-windowMs count; clients are isolated.",
    "change": "Add a retry-after estimate and discuss memory cleanup for inactive clients.",
    "caseNames": [
      "exact boundary",
      "client isolation",
      "rejected not counted",
      "same timestamp"
    ],
    "example": "Solution s=new Solution(2,100); return s.allow(\"a\",0)+\",\"+s.allow(\"a\",1)+\",\"+s.allow(\"a\",99)+\",\"+s.allow(\"a\",100);",
    "expected": "true,true,false,true"
  },
  {
    "id": 10003,
    "slug": "ttl-store",
    "title": "Time-based key-value store",
    "minutes": 60,
    "brief": "Store timestamped integer versions, with strictly increasing put times per key and nonnegative query times. get chooses the newest version at or before now, returns -1 if absent or expired. Expiration is exclusive at writtenAt+ttl; expired latest versions do not resurrect older ones. TTL is positive; timestamps and sums fit long; values nonnegative.",
    "contract": "Solution(), void put(String key,int value,long writtenAt,long ttl), int get(String key,long now)",
    "starter": "class Solution {\n    void put(String key, int value, long writtenAt, long ttl) {}\n    int get(String key, long now) { return -1; }\n}",
    "invariant": "Historical reads choose the correct version, then check its TTL.",
    "change": "Discuss tombstones, compaction and whether historical reads must survive restart.",
    "caseNames": [
      "historical lookup",
      "expiration boundary",
      "no resurrection",
      "isolated keys"
    ],
    "example": "Solution s=new Solution(); s.put(\"a\",1,10,100); s.put(\"a\",2,20,100); return s.get(\"a\",9)+\",\"+s.get(\"a\",15)+\",\"+s.get(\"a\",20);",
    "expected": "-1,1,2"
  },
  {
    "id": 10004,
    "slug": "inventory",
    "title": "Concurrent inventory reservation",
    "minutes": 75,
    "brief": "Implement a thread-safe in-memory stock counter. reserve succeeds only if positive quantity is available, subtracting atomically. Invalid (<=0) quantities fail without mutation. Constructor receives nonnegative stock.",
    "contract": "Solution(int stock), boolean reserve(int quantity), int remaining()",
    "starter": "class Solution {\n    Solution(int stock) {}\n    boolean reserve(int quantity) { return false; }\n    int remaining() { return 0; }\n}",
    "invariant": "Stock never becomes negative; total successful reservations plus remaining equals initial stock.",
    "change": "Support cancellation with reservation IDs and discuss durable database transactions.",
    "caseNames": [
      "sequential",
      "invalid quantity",
      "concurrent contention",
      "concurrent bulk"
    ],
    "example": "Solution s=new Solution(5); return s.reserve(3)+\",\"+s.reserve(3)+\",\"+s.remaining();",
    "expected": "true,false,2"
  },
  {
    "id": 10005,
    "slug": "payments",
    "title": "Idempotent payment ledger",
    "minutes": 75,
    "brief": "In-memory payment model, not a real payment service. charge(key,amount) returns OK for first positive integer amount, REPLAY for same key and amount, CONFLICT for same key but different positive amount, INVALID for nonpositive amount. Failed calls never alter state. All methods thread-safe; amounts are minor units and total fits long.",
    "contract": "Solution(), String charge(String key,int amount), long total()",
    "starter": "class Solution {\n    String charge(String key, int amount) { return \"INVALID\"; }\n    long total() { return 0; }\n}",
    "invariant": "Each key contributes to the total at most once, including concurrent retries.",
    "change": "Design a persistent idempotency record, transaction boundary and crash recovery.",
    "caseNames": [
      "retry",
      "conflict",
      "invalid not stored",
      "concurrent retries"
    ],
    "example": "Solution s=new Solution(); return s.charge(\"a\",20)+\",\"+s.charge(\"a\",20)+\",\"+s.total();",
    "expected": "OK,REPLAY,20"
  },
  {
    "id": 10006,
    "slug": "queue",
    "title": "Message queue, retries and DLQ",
    "minutes": 75,
    "brief": "Implement a single-consumer FIFO queue with unique message IDs (each ID enqueued once). poll removes the head into an in-flight slot, returning null if empty or already processing. ack drops matching in-flight message. fail requeues matching message at tail until maxAttempts deliveries, then moves to DLQ. Unknown ack/fail does nothing. maxAttempts positive.",
    "contract": "Solution(int maxAttempts), void enqueue(String id), String poll(), void ack(String id), void fail(String id), int deadLetters()",
    "starter": "class Solution {\n    Solution(int maxAttempts) {}\n    void enqueue(String id) {}\n    String poll() { return null; }\n    void ack(String id) {}\n    void fail(String id) {}\n    int deadLetters() { return 0; }\n}",
    "invariant": "A message occupies only one of queued, in-flight, acknowledged or dead-letter states.",
    "change": "Add visibility timeout, redelivery after consumer crash and idempotent consumption.",
    "caseNames": [
      "FIFO and ack",
      "retry tail",
      "dead letter",
      "unknown ack and in-flight"
    ],
    "example": "Solution s=new Solution(2); s.enqueue(\"a\");s.enqueue(\"b\");String a=s.poll();s.ack(a);String b=s.poll();s.ack(b);return a+\",\"+b+\",\"+s.poll();",
    "expected": "a,b,null"
  }
] as const
export const INCIDENTS = [
  {
    "id": "poison-message",
    "title": "Queue backlog after deployment",
    "signal": "SQS oldest message age 18 min; one message receive count 230; consumer logs show NullPointerException for missing customerId; other messages succeed.",
    "options": [
      "Increase consumer replicas only",
      "Quarantine invalid message with bounded retries and DLQ; validate schema",
      "Delete the entire queue"
    ],
    "correct": 1,
    "explanation": "A poison message repeatedly fails. Validate input, isolate it after bounded retries, retain evidence, then replay repaired messages safely.",
    "verify": "Confirm DLQ alarm, falling message age, no duplicate processing and successful replay."
  },
  {
    "id": "lost-update",
    "title": "Inventory oversold during traffic spike",
    "signal": "Stock=1; requests A and B both SELECT 1, then UPDATE stock=0; both return success. No constraint violation.",
    "options": [
      "Increase connection pool",
      "Cache stock for 60 seconds",
      "Use atomic conditional UPDATE with stock >= quantity and verify affected rows"
    ],
    "correct": 2,
    "explanation": "Read-modify-write allows both requests to observe stale stock. Atomic conditional mutation makes the decision and write one operation.",
    "verify": "Run concurrent reservations and verify successful quantities + remaining = initial stock."
  },
  {
    "id": "ci-proxy",
    "title": "CI builds cannot download dependencies",
    "signal": "Build runs in isolated subnet. DNS resolves repository; direct TCP 443 times out; HTTPS_PROXY is absent; previous build with proxy succeeded.",
    "options": [
      "Restore approved proxy config and verify allowlist and TLS trust",
      "Disable TLS verification",
      "Retry with larger runner"
    ],
    "correct": 0,
    "explanation": "Evidence points to missing approved egress, not certificate verification or compute capacity. Preserve TLS and least-privilege allowlisting.",
    "verify": "Verify approved repository request through proxy, check no secrets in logs and rerun clean build."
  },
  {
    "id": "latency",
    "title": "API p99 latency rises after retry change",
    "signal": "Downstream p95=900ms; client timeout=200ms; retries immediately 5 times; request rate unchanged but downstream calls grow 5x.",
    "options": [
      "Increase immediate retries to 10",
      "Bound attempts and total deadline; use backoff/jitter and measure downstream load",
      "Remove all timeout limits"
    ],
    "correct": 1,
    "explanation": "Retry amplification increases load on a slow dependency. Use deadline budgets, bounded retries, jitter and circuit breaking as appropriate.",
    "verify": "Compare attempts per request, p99 latency, saturation and error rate under controlled load."
  }
] as const
export type EngineeringLab = typeof ENGINEERING_LABS[number]
export type Incident = typeof INCIDENTS[number]
export const ENGINEERING_STARTERS: Record<number,string> = Object.fromEntries(ENGINEERING_LABS.map(l=>[l.id,l.starter]))
