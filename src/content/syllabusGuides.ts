// Optional companion material. Keep local exercises independent of external progress.
export const guideSources = {
  notes: { title: 'System Design Notes', author: 'liquidslr', url: 'https://github.com/liquidslr/system-design-notes' },
  lab: { title: 'CS Lab', author: 'Mridul Sharma', url: 'https://cs-lab-by-mridul.vercel.app/#/' },
}

export interface SyllabusGuide {
  source: keyof typeof guideSources
  requirement: string
  topic: string
  title: string
  url: string
  exercise: string
}

function chapter(folder: string, requirement: string, topic: string, exercise: string): SyllabusGuide {
  return {
    source: 'notes', requirement, topic, exercise,
    title: folder.replace(/\s+/g, ' '),
    url: `${guideSources.notes.url}/tree/main/${encodeURIComponent(folder)}`,
  }
}

function lab(path: string, title: string, requirement: string, topic: string, exercise: string): SyllabusGuide {
  return {
    source: 'lab', title, requirement, topic, exercise,
    url: `${guideSources.lab.url}${path}/1`,
  }
}

export const syllabusGuides: readonly SyllabusGuide[] = [
  chapter('01. Scaling', 'design-foundations', 'load-balancing', 'Sketch a single-server shop. Add a second server and show where a returning shopper’s cart lives.'),
  chapter('02. Back Of the Envelope Estimation', 'design-foundations', 'qps-capacity', 'Estimate average and peak requests per second for 80,000 people making 24 requests each per day. State your peak assumption.'),
  chapter('03. System Design Framework', 'design-foundations', 'system-design-fundamentals', 'Choose a photo-sharing service. Write three scope questions and one measurable reliability goal before drawing a box.'),
  chapter('04. Rate Limiter', 'design-reliability', 'rate-limiting', 'A bucket holds three tokens and gains one per second. Start full, send five requests at once and two after one second. Which pass?'),
  chapter('05. Consistent Hashing', 'design-storage', 'sharding', 'Place four servers and ten keys on a ring. Remove one server and mark exactly which keys move.'),
  chapter('06. Key-Value Store', 'db-scaling', 'distributed-systems', 'Draw three replicas. When one falls behind, which reads can return stale data?'),
  chapter('07. Unique-Id Generator', 'design-distributed', 'distributed-systems', 'Split an ID into time, worker and sequence fields. Explain what happens if two workers share a number.'),
  chapter('08. URL Shortener', 'design-transfer', 'api-design-patterns', 'Write the create and redirect contracts. Show how a duplicate alias and an expired link differ.'),
  chapter('09. Web Crawler', 'design-transfer', 'dsa-java-graphs-basics', 'Draw a site with a cycle. Trace the crawl queue and decide when to mark each page visited.'),
  chapter('10. Notification System', 'design-reliability', 'rabbitmq', 'A worker sends a reminder and exits before acknowledging it. Sketch how to avoid sending it twice.'),
  chapter('11. News Feed System', 'design-transfer', 'caching-advanced', 'Compare pushing a post to 100 followers and to ten million. Decide where you would switch to fetching on read.'),
  chapter('12. Chat System', 'design-transfer', 'websockets', 'Trace a message sent while the recipient is offline. Add a reconnect cursor and show where duplicates are removed.'),
  chapter('13. Search Autocomplete', 'design-storage', 'dsa-java-tries', 'Insert five related words into a trie. Mark the three most popular completions at each shared prefix.'),
  chapter('14. Youtube', 'design-transfer', 'caching', 'Trace a video from upload to first playback. Mark what the edge cache can serve and what needs the origin.'),
  chapter('15. Google Drive', 'design-transfer', 'event-driven-architecture', 'Two offline devices edit the same file. Draw a sync sequence that preserves both edits.'),
  chapter('16. Proximity Service', 'design-transfer', 'partitioning', 'Divide a town into grid cells. Find nearby cafés for a customer standing just inside a cell boundary.'),
  chapter('17. Nearby Friends', 'design-transfer', 'websockets', 'Plan location updates for a moving user. Explain when to expire a stale location and how to handle opt-out.'),
  chapter('18. Google Maps', 'design-transfer', 'dsa-java-graphs-advanced', 'Sketch a road graph with travel times. Recompute a route when a bridge closes.'),
  chapter('19. Distributed Message Queue', 'design-reliability', 'kafka', 'Assign six partitions to three consumers. Remove one consumer and describe how each replacement resumes.'),
  chapter('20. Metrics Monitoring and Alerting System', 'prod-sre', 'observability', 'Choose an alert for slow checkout. Show how a percentile can reveal a problem that a mean hides.'),
  chapter('21. Ad Click Event Aggregation', 'prod-data', 'event-driven-architecture', 'Count clicks per minute from a stream. Add a duplicate and a late event, then revise the counts.'),
  chapter('22. Hotel Reservation System', 'design-transfer', 'database-internals', 'Two guests request the final room simultaneously. Write the transaction rule that prevents a double booking.'),
  chapter('23. Distributed Email Service', 'design-reliability', 'aws-sqs', 'Separate temporary delivery failures from permanent ones. Give each queue a retry policy.'),
  chapter('24. S3-like Object Storage', 'design-storage', 'cloud-fundamentals', 'Design a resumable upload in five parts. Decide what metadata a client needs after part three fails.'),
  chapter('25. Real-time Gaming Leaderboard', 'design-transfer', 'dsa-java-heaps', 'Maintain the top five scores in a stream. Decide how to handle a tied score and a returning player.'),
  chapter('26. Payment System', 'design-transfer', 'microservices-patterns', 'A checkout request times out after the payment succeeds. Draw the retry path using a stable request ID.'),
  // The directory name in the repository contains two spaces.
  chapter('27.  Digital Wallet', 'design-distributed', 'database-internals', 'Record both sides of a transfer. Show how a replay of the same event leaves the total unchanged.'),
  chapter('28. Stock Exchange', 'design-transfer', 'event-driven-architecture', 'Two orders have equal prices. Trace the match sequence and show how to recover the same order after a restart.'),

  lab('dsa/big-o', 'Counting work', 'complexity', 'time-space-complexity', 'Double the input to a nested loop. Predict the ratio of operation counts before tracing it.'),
  lab('dsa/arrays', 'Arrays', 'arrays', 'dsa-java-arrays', 'Insert one element at the front of a five-item array. Count how many values move.'),
  lab('java/strings', 'Strings in Java', 'strings', 'dsa-java-strings', 'Compare two equal strings built separately. Predict the result of identity and content comparisons.'),
  lab('dsa/hash-tables', 'Hash tables', 'hashing', 'dsa-java-hashing', 'Send keys 1, 5 and 9 to four buckets using the remainder. Draw a collision chain.'),
  lab('dsa/two-pointers', 'Two pointers', 'two-pointers', 'dsa-java-two-pointers', 'Find a pair summing to 9 in [1, 3, 5, 6, 8]. Explain which pointer moves when the target changes to 11.'),
  lab('dsa/sliding-window', 'Sliding windows', 'sliding-window', 'dsa-java-sliding-window', 'Find the largest three-item sum in [4, 1, 6, 3, 8] by recording only outgoing and incoming values.'),
  lab('dsa/prefix-sums', 'Prefix sums', 'prefix-sums', 'dsa-java-arrays', 'Build a prefix array with an initial zero. Use two entries to sum positions 2 through 4.'),
  lab('dsa/merge-sort', 'Merge sort', 'sorting', 'dsa-java-sorting', 'Merge [1, 4, 7] with [2, 4, 6]. Mark the source of each 4 to check stability.'),
  lab('dsa/binary-search', 'Binary search', 'binary-search', 'dsa-java-searching', 'Find the first 4 in [1, 4, 4, 4, 6]. Record each change to the search bounds.'),
  lab('dsa/fast-slow', 'Fast and slow pointers', 'linked-lists', 'dsa-java-linked-lists', 'Draw a five-node list whose tail points to node two. Trace both pointers until they meet.'),
  lab('dsa/monotonic-stack', 'Monotonic stack', 'stacks', 'dsa-java-stacks', 'Find each next greater value in [4, 1, 3, 5]. Show the stack after every pop.'),
  lab('dsa/queues', 'Queues', 'queues', 'dsa-java-queues', 'Enqueue three items, dequeue two and add a fourth. Name the next item before advancing.'),
  lab('dsa/recursion', 'Recursive calls', 'recursion', 'recursion-mental-model', 'Draw the stack for factorial of four. Mark the first frame to return.'),
  lab('dsa/subsets', 'Backtracking through subsets', 'backtracking', 'dsa-java-recursion', 'Draw the include and exclude branches for three values. Count the leaves.'),
  lab('dsa/tree-traversals', 'Tree traversals', 'binary-trees', 'dsa-java-binary-trees', 'Sketch a tree with one missing left child. Compare its inorder and preorder sequences.'),
  lab('dsa/bst', 'Binary search trees', 'bst', 'dsa-java-trees', 'Insert 5, 3, 8, 7 and 9. Replace the root using its inorder successor.'),
  lab('dsa/heaps', 'Heaps', 'heaps', 'dsa-java-heaps', 'Push 7, 2, 9 and 1 into a min-heap. Trace the swaps after removing the minimum.'),
  lab('dsa/tries', 'Prefix trees', 'tries', 'dsa-java-tries', 'Insert tea, team and ten. Mark the end-of-word nodes and trace a search for te.'),
  lab('dsa/bfs', 'Breadth-first search', 'graphs', 'dsa-java-graphs-basics', 'Draw a graph with two paths to the same node. Predict the queue if a node is marked on insertion.'),
  lab('dsa/topological-sort', 'Topological order', 'topological', 'dsa-java-graphs-advanced', 'Order five tasks with prerequisites. Add a dependency cycle and explain how to detect it.'),
  lab('dsa/union-find', 'Union-find', 'union-find', 'data-structures-advanced', 'Join two pairs of nodes, then join their sets. Trace how path compression affects a second lookup.'),
  lab('dsa/dijkstra', 'Dijkstra’s algorithm', 'shortest-paths', 'dsa-java-graphs-advanced', 'Give a triangle nonnegative edge weights where the shortest route uses two edges. Trace the priority queue.'),
  lab('dsa/spanning-trees', 'Minimum spanning trees', 'mst', 'dsa-java-graphs-advanced', 'Connect four sites at minimum cost. Circle the cheapest edge you skipped to prevent a cycle.'),
  lab('dsa/greedy', 'Greedy choices', 'greedy', 'dsa-java-dp-intro', 'Try change for 6 using coins 1, 3 and 4. Compare the largest-first result with the optimum.'),
  lab('dsa/memoization', 'Memoization', 'dp1', 'dsa-java-dp-intro', 'Count repeated calls in Fibonacci of five, then mark which calls a cache removes.'),
  lab('dsa/lcs', 'Longest common subsequence', 'dp2', 'dsa-java-dp-sequences', 'Fill a table for CAT and CAST. Trace the matching characters backward.'),
  lab('java/classes-objects', 'Objects and references', 'java-language', 'pointers-references', 'Draw two names pointing to one instance. Mutate a field, then reassign one reference.'),
  lab('java/hash-maps', 'Java collections', 'java-collections', 'dsa-java-hashing', 'Insert two equal keys with different values. Predict the map size and the value retrieved.'),
  lab('java/jvm-memory', 'JVM memory', 'jvm', 'memory-stack-heap', 'Call a method that allocates an object. Label the frame, reference and heap object.'),
  lab('java/garbage-collection', 'Garbage collection', 'jvm', 'memory-stack-heap', 'Draw three objects and two roots. Remove one root and identify which objects become unreachable.'),
  lab('java/races-synchronized', 'Thread safety', 'java-concurrency', 'java-multithreading', 'Interleave two increments to lose one write. Then protect the critical section.'),
  lab('java/executors', 'Java executors', 'java-concurrency', 'java-concurrency-advanced', 'Schedule four tasks on two workers. Mark which tasks wait and when they can start.'),
  lab('os/round-robin', 'Round-robin scheduling', 'os-core', 'linux-essentials', 'Give two processes bursts of 5 and 3 ticks with a quantum of 2. Draw the CPU timeline.'),
  lab('os/deadlock-conditions', 'Deadlock conditions', 'os-core', 'java-multithreading', 'Draw two threads taking locks in opposite order. Show one change that breaks the cycle.'),
  lab('os/process-states', 'Process states', 'os-tools', 'linux-essentials', 'Follow a process through a blocking read. Label the states before, during and after the read.'),
  lab('cn/tcp', 'TCP connections', 'net-transport', 'firewalls', 'Draw a TCP handshake and mark when each endpoint can consider the connection established.'),
  lab('cn/routing', 'IP routing', 'net-transport', 'aws-vpc-networking', 'Make two routes overlap. Choose the route for a destination inside both prefixes.'),
  lab('cn/http', 'HTTP', 'net-web', 'api-design-patterns', 'Write a request and a response for a missing article. Identify the method, path and status.'),
  lab('cn/tls', 'TLS', 'net-web', 'security-fundamentals', 'Mark server identity verification on a connection diagram and explain why the hostname matters.'),
  lab('cn/dns', 'DNS resolution', 'net-browser', 'proxies', 'Trace the first lookup for a host, then repeat with a cached answer. Which steps disappear?'),
  lab('dbms/normal-forms', 'Database normalization', 'db-sql', 'relational-databases', 'Split a table with repeated customer addresses and show how to reconstruct one order.'),
  lab('dbms/sql', 'SQL joins', 'db-sql', 'relational-databases-sql', 'Predict how many rows two customers and three orders produce under an inner join and a left join when one customer has no orders.'),
  lab('dbms/b-plus-trees', 'B+ tree indexes', 'db-internals', 'database-internals', 'Sketch a three-leaf index. Trace a point lookup and then a range scan across leaves.'),
  lab('dbms/transactions', 'Transactions', 'db-internals', 'embedded-databases', 'Interrupt a transfer after its first write. Identify which changes a rollback must reverse.'),
  lab('se/design-patterns', 'Design patterns', 'lld-oop', 'microservices-patterns', 'Give a notification service two interchangeable delivery strategies. Add a third without editing the caller.'),
  lab('se/testing', 'Software testing', 'lld-testing', 'cicd-pipelines', 'Write a valid, invalid and boundary case for a seat reservation. Pick which checks belong in CI.'),
  lab('se/version-control', 'Version control', 'prod-build', 'git-fundamentals', 'Draw two branches with separate commits and show the parents of a merge commit.'),
  lab('ml/gradient-descent', 'Gradient descent', 'ai-math', 'ml-basics', 'For loss x² at x = 3, calculate the first update using a learning rate of 0.1.'),
  lab('ml/training', 'Training a neural network', 'ai-transformer', 'neural-nets', 'Trace one example through a forward pass, loss calculation and weight update.'),
]
