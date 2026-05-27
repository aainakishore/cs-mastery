"""Domain-specific practice generators for the `system-design/` folder.

9 topics: api-design-patterns, caching-advanced, data-structures-advanced,
database-internals, distributed-systems, event-driven-architecture,
microservices-patterns, observability, system-design-fundamentals.
"""
from __future__ import annotations
from . import cwd, file_content, challenge, lab, practice


def gen_api_design_patterns() -> dict:
    scratch = "/home/student/api-lab"
    files = {
        "openapi.yml": (
            "openapi: 3.0.3\n"
            "info: { title: Orders API, version: 1.0 }\n"
            "paths:\n"
            "  /v1/orders:\n"
            "    get:\n      summary: List orders\n      parameters:\n"
            "        - { name: page, in: query, schema: { type: integer } }\n"
            "        - { name: limit, in: query, schema: { type: integer, maximum: 100 } }\n"
            "      responses:\n        '200': { description: ok }\n"
            "    post:\n      summary: Create order\n      requestBody:\n"
            "        content: { application/json: { schema: { $ref: '#/components/schemas/Order' } } }\n"
            "      responses:\n        '201': { description: created }\n"
            "        '409': { description: conflict (Idempotency-Key reused) }\n"
            "  /v1/orders/{id}:\n"
            "    get: { responses: { '200': { description: ok }, '404': { description: not found } } }\n"
            "components:\n  schemas:\n    Order: { type: object, properties: { id: { type: string }, total: { type: number } } }\n"
        ),
        "rest-vs-graphql.md": (
            "# REST vs GraphQL vs gRPC\n"
            "- REST: resource URLs, HTTP verbs, easy caching at edge\n"
            "- GraphQL: single endpoint, client picks fields, hard caching\n"
            "- gRPC: protobuf schema, streaming, polyglot, harder to debug\n"
            "Pick by: client diversity (GraphQL), service-to-service (gRPC), public API (REST)\n"
            "TODO: when to use webhooks vs polling\n"
        ),
        "versioning.md": (
            "# API versioning strategies\n"
            "- URI path: /v1/orders -> /v2/orders\n"
            "- Header: Accept: application/vnd.app.v2+json\n"
            "- Query: ?version=2\n"
            "- Deprecation policy: Sunset header + 6-month grace\n"
        ),
    }
    return practice(
        intro=(
            "API design: pagination, idempotency, versioning, REST vs GraphQL "
            "vs gRPC.  Inspect a real OpenAPI spec + comparison + versioning."
        ),
        labs=[
            lab(
                "openapi",
                "📜 Lab 1 · OpenAPI spec",
                "## Goal\nGrep paths, verbs, status codes, params.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ap-cd",       f"Move into the API lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("ap-cat",      "Print `openapi.yml`.", expect_command=r"^cat\s+.*openapi\.yml"),
                    challenge("ap-paths",   "Find the `paths:` block.",
                              expect_command=r"grep\s+.*\bpaths:.*openapi\.yml"),
                    challenge("ap-200",     "Find every `'200':` response.",
                              expect_command=r"grep\s+.*['\"]200['\"]:.*openapi\.yml|grep\s+.*200.*openapi\.yml"),
                    challenge("ap-409",     "Find the `409` conflict (idempotency).",
                              expect_command=r"grep\s+.*409.*openapi\.yml"),
                    challenge("ap-page",    "Find the pagination `page` parameter.",
                              expect_command=r"grep\s+.*\bpage\b.*openapi\.yml"),
                    challenge("ap-limit",   "Find the `maximum: 100` cap.",
                              expect_command=r"grep\s+.*maximum:.*openapi\.yml"),
                    challenge("ap-ref",     "Find every `$ref:` schema reference.",
                              expect_command=r"grep\s+.*\$ref.*openapi\.yml"),
                ],
            ),
            lab(
                "rest-graphql-grpc",
                "🆚 Lab 2 · REST vs GraphQL vs gRPC",
                "## Goal\nGrep tradeoffs.\n\n**Commands:** `cat`, `grep`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("rg-cat",      "Print `rest-vs-graphql.md`.", expect_command=r"^cat\s+.*rest-vs-graphql\.md"),
                    challenge("rg-rest",    "Find the REST tradeoffs.",
                              expect_command=r"grep\s+.*\bREST:.*rest-vs-graphql\.md"),
                    challenge("rg-graphql", "Find the GraphQL tradeoffs.",
                              expect_command=r"grep\s+.*GraphQL.*rest-vs-graphql\.md"),
                    challenge("rg-grpc",    "Find the gRPC tradeoffs.",
                              expect_command=r"grep\s+.*gRPC.*rest-vs-graphql\.md"),
                    challenge("rg-add-webhook","Append `- Webhooks: server -> client push on events` to `rest-vs-graphql.md`.",
                              expect_fs=file_content(scratch + "/rest-vs-graphql.md", r"Webhooks")),
                ],
            ),
            lab(
                "versioning",
                "🔖 Lab 3 · Versioning",
                "## Goal\nGrep versioning strategies.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("vr-cat",      "Print `versioning.md`.", expect_command=r"^cat\s+.*versioning\.md"),
                    challenge("vr-uri",     "Find the URI path strategy.",
                              expect_command=r"grep\s+.*URI\s+path.*versioning\.md"),
                    challenge("vr-header",  "Find the Header strategy.",
                              expect_command=r"grep\s+.*Header:.*versioning\.md"),
                    challenge("vr-sunset",  "Find the `Sunset` header note.",
                              expect_command=r"grep\s+.*Sunset.*versioning\.md"),
                ],
            ),
        ],
    )


def gen_caching_advanced() -> dict:
    scratch = "/home/student/cache-adv"
    files = {
        "layers.md": (
            "# Multi-layer caching\n"
            "1. Browser cache (Cache-Control: max-age)\n"
            "2. CDN edge (CloudFront, Fastly)\n"
            "3. Reverse proxy (nginx, varnish)\n"
            "4. App-level (in-memory LRU, Caffeine, lru-cache)\n"
            "5. Distributed (Redis, Memcached)\n"
            "6. DB query cache / materialised view\n"
        ),
        "invalidation.md": (
            "# Cache invalidation strategies\n"
            "- TTL: simple, predictable, stale within window\n"
            "- Event-based: publish invalidate on write (pub/sub)\n"
            "- Tag-based: cache.tag(['user:42']) + invalidate by tag\n"
            "- Version key: ?v=hash(content) bypasses old caches\n"
            "TODO: cache stampede with probabilistic refresh\n"
        ),
        "consistency.md": (
            "# Cache + DB consistency\n"
            "- write-through: update both atomically (simple, slow writes)\n"
            "- cache-aside: update DB, invalidate cache (races possible)\n"
            "- write-behind: update cache, async flush to DB (data loss risk)\n"
            "Tip: write-then-delete > write-then-update to avoid race\n"
        ),
    }
    return practice(
        intro=(
            "Advanced caching: multi-layer hierarchies, invalidation, cache/DB "
            "consistency.  Inspect three deep-dive notes."
        ),
        labs=[
            lab(
                "layers",
                "🪜 Lab 1 · Cache layers",
                "## Goal\nGrep all 6 layers.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ly-cd",      f"Move into the advanced cache lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("ly-cat",     "Print `layers.md`.", expect_command=r"^cat\s+.*layers\.md"),
                    challenge("ly-browser", "Find the Browser cache layer.",
                              expect_command=r"grep\s+.*Browser.*layers\.md"),
                    challenge("ly-cdn",     "Find the CDN edge layer.",
                              expect_command=r"grep\s+.*\bCDN\b.*layers\.md"),
                    challenge("ly-proxy",   "Find the reverse proxy layer.",
                              expect_command=r"grep\s+.*proxy.*layers\.md"),
                    challenge("ly-redis",   "Find the distributed (Redis) layer.",
                              expect_command=r"grep\s+.*Redis.*layers\.md"),
                ],
            ),
            lab(
                "invalidation",
                "🧹 Lab 2 · Invalidation strategies",
                "## Goal\nGrep TTL/event/tag/version.\n\n**Commands:** `cat`, `grep`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("iv-cat",      "Print `invalidation.md`.", expect_command=r"^cat\s+.*invalidation\.md"),
                    challenge("iv-ttl",     "Find the TTL line.",
                              expect_command=r"grep\s+.*\bTTL:.*invalidation\.md"),
                    challenge("iv-event",   "Find the event-based line.",
                              expect_command=r"grep\s+.*Event-based.*invalidation\.md"),
                    challenge("iv-tag",     "Find the tag-based line.",
                              expect_command=r"grep\s+.*Tag-based.*invalidation\.md"),
                    challenge("iv-add-stam","Append `- stampede: probabilistic early refresh keeps hot keys warm` to `invalidation.md`.",
                              expect_fs=file_content(scratch + "/invalidation.md", r"stampede.*probabilistic|probabilistic")),
                ],
            ),
            lab(
                "consistency",
                "⚖️ Lab 3 · Cache + DB consistency",
                "## Goal\nGrep consistency strategies.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("cn-cat",      "Print `consistency.md`.", expect_command=r"^cat\s+.*consistency\.md"),
                    challenge("cn-through", "Find the write-through line.",
                              expect_command=r"grep\s+.*write-through.*consistency\.md"),
                    challenge("cn-aside",   "Find the cache-aside line.",
                              expect_command=r"grep\s+.*cache-aside.*consistency\.md"),
                    challenge("cn-behind",  "Find the write-behind line.",
                              expect_command=r"grep\s+.*write-behind.*consistency\.md"),
                ],
            ),
        ],
    )


def gen_data_structures_advanced() -> dict:
    scratch = "/home/student/ds-adv"
    files = {
        "bloom-filter.py": (
            "import hashlib\n\n"
            "class BloomFilter:\n"
            "    def __init__(self, size=1024, k=3):\n"
            "        self.size = size\n"
            "        self.k = k\n"
            "        self.bits = [0] * size\n"
            "    def _hashes(self, item):\n"
            "        h = hashlib.md5(item.encode()).digest()\n"
            "        return [int.from_bytes(h[i:i+4], 'little') % self.size for i in range(self.k)]\n"
            "    def add(self, item):\n"
            "        for i in self._hashes(item): self.bits[i] = 1\n"
            "    def __contains__(self, item):\n"
            "        return all(self.bits[i] for i in self._hashes(item))\n"
        ),
        "skip-list.md": (
            "# Skip list\n"
            "- Layered linked lists for O(log n) probabilistic search\n"
            "- Used in Redis sorted sets, LevelDB MemTable, ConcurrentSkipListMap\n"
            "- Random level promotion at insert\n"
        ),
        "structures.md": (
            "# Advanced structures cheat-sheet\n"
            "- Bloom filter: probabilistic set, no false negatives\n"
            "- HyperLogLog: cardinality estimation in ~12kb\n"
            "- Count-min sketch: frequency estimation\n"
            "- Skip list: O(log n) sorted set\n"
            "- Trie: prefix search, autocomplete\n"
            "- Segment tree / BIT: range sum queries\n"
            "- LSM tree: write-optimised storage (RocksDB, Cassandra)\n"
            "- B+ tree: read-optimised storage (Postgres, MySQL)\n"
            "TODO: roaring bitmaps\n"
        ),
    }
    return practice(
        intro=(
            "Advanced data structures: Bloom filters, HyperLogLog, skip lists, "
            "LSM trees, B+ trees.  Inspect a working Python Bloom filter and "
            "cheat-sheets."
        ),
        labs=[
            lab(
                "bloom",
                "🌸 Lab 1 · Bloom filter",
                "## Goal\nGrep hash count, bit array, add/contains.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("bf-cd",       f"Move into the advanced DS lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("bf-cat",      "Print `bloom-filter.py`.", expect_command=r"^cat\s+.*bloom-filter\.py"),
                    challenge("bf-md5",     "Find the `hashlib.md5` hash.",
                              expect_command=r"grep\s+.*hashlib\.md5.*bloom-filter\.py"),
                    challenge("bf-bits",    "Find the bit-array allocation.",
                              expect_command=r"grep\s+.*self\.bits.*bloom-filter\.py"),
                    challenge("bf-add",     "Find the `add(` method.",
                              expect_command=r"grep\s+.*def\s+add.*bloom-filter\.py"),
                    challenge("bf-contains","Find the `__contains__` method.",
                              expect_command=r"grep\s+.*__contains__.*bloom-filter\.py"),
                ],
            ),
            lab(
                "cheat-sheet",
                "📋 Lab 2 · Structures cheat-sheet",
                "## Goal\nGrep + extend.\n\n**Commands:** `cat`, `grep`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("cs-cat",     "Print `structures.md`.", expect_command=r"^cat\s+.*structures\.md"),
                    challenge("cs-hll",     "Find the HyperLogLog line.",
                              expect_command=r"grep\s+.*HyperLogLog.*structures\.md"),
                    challenge("cs-lsm",     "Find the LSM tree line.",
                              expect_command=r"grep\s+.*LSM\s+tree.*structures\.md"),
                    challenge("cs-bplus",   "Find the B+ tree line.",
                              expect_command=r"grep\s+.*B\+\s+tree.*structures\.md"),
                    challenge("cs-trie",    "Find the Trie line.",
                              expect_command=r"grep\s+.*Trie:.*structures\.md"),
                    challenge("cs-add-roar","Append `- roaring bitmaps: compressed bitmap for big sets` to `structures.md`.",
                              expect_fs=file_content(scratch + "/structures.md", r"roaring\s+bitmaps")),
                ],
            ),
        ],
    )


def gen_database_internals() -> dict:
    scratch = "/home/student/db-internals"
    files = {
        "storage-engines.md": (
            "# Storage engines\n"
            "- Heap: rows scattered (Postgres tables before clustering)\n"
            "- B+ tree: in-place sorted pages (MySQL InnoDB, Postgres index)\n"
            "- LSM tree: append-only sorted runs + compaction (RocksDB, Cassandra)\n"
            "- Columnar: per-column files (Parquet, ClickHouse)\n"
        ),
        "wal-config.txt": (
            "# Postgres WAL settings\n"
            "wal_level = replica\n"
            "max_wal_size = 4GB\n"
            "checkpoint_timeout = 15min\n"
            "synchronous_commit = on\n"
            "wal_compression = on\n"
            "archive_mode = on\n"
            "archive_command = 'rsync %p backup:/wal/%f'\n"
        ),
        "mvcc.md": (
            "# MVCC (Multi-Version Concurrency Control)\n"
            "- Each row has xmin (created tx) and xmax (deleted tx)\n"
            "- Readers see the snapshot of their tx; never block writers\n"
            "- Postgres VACUUM cleans dead tuples\n"
            "- Read isolation: READ COMMITTED (default), REPEATABLE READ, SERIALIZABLE\n"
        ),
        "indexes.md": (
            "# Index types\n"
            "- B-tree: default; equality + range\n"
            "- Hash: equality only (fast = lookups)\n"
            "- GIN: full-text, jsonb, arrays\n"
            "- BRIN: tiny index for huge sorted-ish tables (block ranges)\n"
            "- Partial: WHERE clause filter (index only active rows)\n"
            "- Covering: INCLUDE clause for index-only scans\n"
        ),
    }
    return practice(
        intro=(
            "Database internals: storage engines, WAL, MVCC, index types.  "
            "Inspect four deep-dive references."
        ),
        labs=[
            lab(
                "storage-engines",
                "🗃 Lab 1 · Storage engines",
                "## Goal\nGrep engine types.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("se-cd",       f"Move into the DB internals lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("se-cat",      "Print `storage-engines.md`.", expect_command=r"^cat\s+.*storage-engines\.md"),
                    challenge("se-lsm",     "Find the LSM tree entry.",
                              expect_command=r"grep\s+.*LSM\s+tree.*storage-engines\.md"),
                    challenge("se-bplus",   "Find the B+ tree entry.",
                              expect_command=r"grep\s+.*B\+\s+tree.*storage-engines\.md"),
                    challenge("se-column",  "Find the Columnar entry.",
                              expect_command=r"grep\s+.*Columnar.*storage-engines\.md"),
                ],
            ),
            lab(
                "wal",
                "📝 Lab 2 · WAL config",
                "## Goal\nGrep WAL knobs.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("wl-cat",      "Print `wal-config.txt`.", expect_command=r"^cat\s+.*wal-config\.txt"),
                    challenge("wl-level",   "Find `wal_level`.",
                              expect_command=r"grep\s+.*wal_level.*wal-config\.txt"),
                    challenge("wl-max",     "Find `max_wal_size`.",
                              expect_command=r"grep\s+.*max_wal_size.*wal-config\.txt"),
                    challenge("wl-sync",    "Find `synchronous_commit`.",
                              expect_command=r"grep\s+.*synchronous_commit.*wal-config\.txt"),
                    challenge("wl-archive", "Find `archive_mode`.",
                              expect_command=r"grep\s+.*archive_mode.*wal-config\.txt"),
                ],
            ),
            lab(
                "mvcc",
                "🧬 Lab 3 · MVCC",
                "## Goal\nGrep MVCC concepts.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("mv-cat",      "Print `mvcc.md`.", expect_command=r"^cat\s+.*mvcc\.md"),
                    challenge("mv-xmin",    "Find the `xmin` description.",
                              expect_command=r"grep\s+.*xmin.*mvcc\.md"),
                    challenge("mv-vacuum",  "Find the VACUUM line.",
                              expect_command=r"grep\s+.*VACUUM.*mvcc\.md"),
                    challenge("mv-iso",     "Find the isolation levels.",
                              expect_command=r"grep\s+.*SERIALIZABLE.*mvcc\.md"),
                ],
            ),
            lab(
                "indexes",
                "📇 Lab 4 · Index types",
                "## Goal\nGrep all index types.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ix-cat",      "Print `indexes.md`.", expect_command=r"^cat\s+.*indexes\.md"),
                    challenge("ix-btree",   "Find B-tree.",
                              expect_command=r"grep\s+.*B-tree.*indexes\.md"),
                    challenge("ix-gin",     "Find GIN.",
                              expect_command=r"grep\s+.*\bGIN\b.*indexes\.md"),
                    challenge("ix-brin",    "Find BRIN.",
                              expect_command=r"grep\s+.*\bBRIN\b.*indexes\.md"),
                    challenge("ix-partial", "Find Partial index.",
                              expect_command=r"grep\s+.*Partial.*indexes\.md"),
                    challenge("ix-covering","Find Covering index.",
                              expect_command=r"grep\s+.*Covering.*indexes\.md"),
                ],
            ),
        ],
    )


def gen_distributed_systems() -> dict:
    scratch = "/home/student/distsys-lab"
    files = {
        "cap.md": (
            "# CAP theorem\n"
            "- C: every read returns the latest write\n"
            "- A: every request gets a response (no errors)\n"
            "- P: tolerate network partitions\n"
            "Pick 2: in practice P is non-negotiable, so it's CP or AP\n"
            "- CP: HBase, MongoDB (default), Zookeeper, etcd\n"
            "- AP: Cassandra, DynamoDB, Couchbase\n"
        ),
        "consensus.md": (
            "# Consensus algorithms\n"
            "- Paxos: classic but hard to reason about\n"
            "- Raft: leader election + log replication, easier to teach\n"
            "- ZAB: Zookeeper Atomic Broadcast\n"
            "- PBFT: Byzantine fault tolerant\n"
            "Leader steps: election -> log replication -> commit when majority ack\n"
        ),
        "consistency.md": (
            "# Consistency models (strongest -> weakest)\n"
            "1. Linearizable: appears as single global timeline\n"
            "2. Sequential: every client sees same order\n"
            "3. Causal: causally related writes seen in order\n"
            "4. Read-your-writes session guarantee\n"
            "5. Eventual: convergence eventually\n"
            "TODO: monotonic reads\n"
        ),
        "patterns.md": (
            "# Distributed system patterns\n"
            "- Saga: long-running tx via compensating actions\n"
            "- 2PC: two-phase commit (prepare + commit)\n"
            "- Outbox: write to DB + outbox in same tx; publisher reads outbox\n"
            "- Idempotency key: dedupe on retries\n"
            "- Circuit breaker: open after N failures\n"
        ),
    }
    return practice(
        intro=(
            "Distributed systems: CAP, consensus, consistency models, patterns. "
            "Inspect four foundational notes."
        ),
        labs=[
            lab(
                "cap",
                "🎯 Lab 1 · CAP theorem",
                "## Goal\nGrep C/A/P + CP/AP examples.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("cp-cd",       f"Move into the distsys lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("cp-cat",      "Print `cap.md`.", expect_command=r"^cat\s+.*cap\.md"),
                    challenge("cp-c",       "Find the C definition.",
                              expect_command=r"grep\s+.*^- C:.*cap\.md|grep\s+.*- C:.*cap\.md"),
                    challenge("cp-cp",      "Find the CP examples.",
                              expect_command=r"grep\s+.*CP:.*cap\.md"),
                    challenge("cp-ap",      "Find the AP examples.",
                              expect_command=r"grep\s+.*AP:.*cap\.md"),
                ],
            ),
            lab(
                "consensus",
                "🗳 Lab 2 · Consensus",
                "## Goal\nGrep algos.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("cn-cat",      "Print `consensus.md`.", expect_command=r"^cat\s+.*consensus\.md"),
                    challenge("cn-paxos",   "Find Paxos.",
                              expect_command=r"grep\s+.*Paxos.*consensus\.md"),
                    challenge("cn-raft",    "Find Raft.",
                              expect_command=r"grep\s+.*Raft.*consensus\.md"),
                    challenge("cn-pbft",    "Find PBFT.",
                              expect_command=r"grep\s+.*PBFT.*consensus\.md"),
                    challenge("cn-leader",  "Find the leader-steps line.",
                              expect_command=r"grep\s+.*Leader\s+steps.*consensus\.md"),
                ],
            ),
            lab(
                "consistency",
                "⚖️ Lab 3 · Consistency models",
                "## Goal\nGrep + extend.\n\n**Commands:** `cat`, `grep`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("co-cat",      "Print `consistency.md`.", expect_command=r"^cat\s+.*consistency\.md"),
                    challenge("co-lin",     "Find Linearizable.",
                              expect_command=r"grep\s+.*Linearizable.*consistency\.md"),
                    challenge("co-causal",  "Find Causal.",
                              expect_command=r"grep\s+.*Causal.*consistency\.md"),
                    challenge("co-eventual","Find Eventual.",
                              expect_command=r"grep\s+.*Eventual.*consistency\.md"),
                    challenge("co-add-mono","Append `6. Monotonic reads: never see older state once a newer one is read` to `consistency.md`.",
                              expect_fs=file_content(scratch + "/consistency.md", r"Monotonic\s+reads")),
                ],
            ),
            lab(
                "patterns",
                "🧩 Lab 4 · Patterns",
                "## Goal\nGrep saga/outbox/2PC/circuit breaker.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("pa-cat",      "Print `patterns.md`.", expect_command=r"^cat\s+.*patterns\.md"),
                    challenge("pa-saga",    "Find Saga.",
                              expect_command=r"grep\s+.*Saga.*patterns\.md"),
                    challenge("pa-2pc",     "Find 2PC.",
                              expect_command=r"grep\s+.*2PC.*patterns\.md"),
                    challenge("pa-outbox",  "Find Outbox.",
                              expect_command=r"grep\s+.*Outbox.*patterns\.md"),
                    challenge("pa-circuit", "Find Circuit breaker.",
                              expect_command=r"grep\s+.*Circuit\s+breaker.*patterns\.md"),
                ],
            ),
        ],
    )


def gen_event_driven_architecture() -> dict:
    scratch = "/home/student/eda-lab"
    files = {
        "events.json": (
            "[\n"
            "  { \"type\": \"OrderCreated\", \"aggregate\": \"order:42\", \"data\": { \"total\": 100 }, \"version\": 1 },\n"
            "  { \"type\": \"OrderPaid\",    \"aggregate\": \"order:42\", \"data\": { \"method\": \"card\" }, \"version\": 2 },\n"
            "  { \"type\": \"OrderShipped\", \"aggregate\": \"order:42\", \"data\": { \"carrier\": \"ups\" }, \"version\": 3 }\n"
            "]\n"
        ),
        "patterns.md": (
            "# Event-driven patterns\n"
            "- Event notification: small payload, consumers re-fetch state\n"
            "- Event-carried state transfer: event includes the new state\n"
            "- Event sourcing: events are the source of truth, current state = fold(events)\n"
            "- CQRS: separate write model + read model\n"
            "- Choreography vs Orchestration: implicit vs explicit flow\n"
        ),
        "consumer.py": (
            "from kafka import KafkaConsumer\n"
            "import json\n\n"
            "HANDLERS = {\n"
            "    'OrderCreated': lambda e: print('create receipt for', e['aggregate']),\n"
            "    'OrderPaid':    lambda e: print('send thanks for',  e['aggregate']),\n"
            "    'OrderShipped': lambda e: print('email tracking for', e['aggregate']),\n"
            "}\n"
            "for msg in KafkaConsumer('order-events', group_id='shipping'):\n"
            "    event = json.loads(msg.value)\n"
            "    fn = HANDLERS.get(event['type'])\n"
            "    if fn: fn(event)\n"
        ),
    }
    return practice(
        intro=(
            "Event-driven architecture: event sourcing, CQRS, choreography vs "
            "orchestration.  Inspect an event log + patterns + consumer."
        ),
        labs=[
            lab(
                "event-log",
                "📜 Lab 1 · Event log",
                "## Goal\nGrep event types + versions.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ev-cd",       f"Move into the EDA lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("ev-cat",      "Print `events.json`.", expect_command=r"^cat\s+.*events\.json"),
                    challenge("ev-types",   "Find every event `type`.",
                              expect_command=r"grep\s+.*\"type\".*events\.json"),
                    challenge("ev-aggr",    "Find every `aggregate`.",
                              expect_command=r"grep\s+.*\"aggregate\".*events\.json"),
                    challenge("ev-version", "Find every `version`.",
                              expect_command=r"grep\s+.*\"version\".*events\.json"),
                ],
            ),
            lab(
                "patterns",
                "🧩 Lab 2 · EDA patterns",
                "## Goal\nGrep notification/state-transfer/sourcing/CQRS.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("pt-cat",      "Print `patterns.md`.", expect_command=r"^cat\s+.*patterns\.md"),
                    challenge("pt-sourcing","Find Event sourcing.",
                              expect_command=r"grep\s+.*[Ee]vent\s+sourcing.*patterns\.md"),
                    challenge("pt-cqrs",    "Find CQRS.",
                              expect_command=r"grep\s+.*\bCQRS\b.*patterns\.md"),
                    challenge("pt-choreo",  "Find Choreography.",
                              expect_command=r"grep\s+.*Choreography.*patterns\.md"),
                ],
            ),
            lab(
                "consumer",
                "👂 Lab 3 · Event consumer",
                "## Goal\nGrep handler dispatch.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("cs-cat",      "Print `consumer.py`.", expect_command=r"^cat\s+.*consumer\.py"),
                    challenge("cs-handlers","Find the `HANDLERS` dict.",
                              expect_command=r"grep\s+.*HANDLERS.*consumer\.py"),
                    challenge("cs-types",   "Find every event-type handler.",
                              expect_command=r"grep\s+.*Order.*consumer\.py"),
                    challenge("cs-kafka",   "Find the KafkaConsumer.",
                              expect_command=r"grep\s+.*KafkaConsumer.*consumer\.py"),
                ],
            ),
        ],
    )


def gen_microservices_patterns() -> dict:
    scratch = "/home/student/msa-lab"
    files = {
        "patterns.md": (
            "# Microservices patterns\n"
            "- API Gateway: single entry point for clients, fanout to services\n"
            "- BFF (backend-for-frontend): per-client gateway\n"
            "- Service Discovery: Consul, Eureka, Kubernetes DNS\n"
            "- Service Mesh: Istio, Linkerd (mTLS, retries, circuit breaking)\n"
            "- Strangler Fig: gradually replace monolith piece-by-piece\n"
            "- Database per service: own data; share via events not DB joins\n"
        ),
        "gateway.yml": (
            "routes:\n"
            "  - path: /api/users/*\n    service: users-svc\n    timeout: 5s\n    retries: 2\n"
            "  - path: /api/orders/*\n   service: orders-svc\n   timeout: 5s\n    retries: 2\n"
            "  - path: /api/payments/*\n service: payments-svc\n timeout: 10s\n   retries: 1\n"
            "rate_limit: 1000/min\n"
            "auth: jwt\n"
        ),
        "circuit-breaker.py": (
            "import time\n"
            "class CircuitBreaker:\n"
            "    def __init__(self, threshold=5, reset_after=30):\n"
            "        self.failures = 0\n"
            "        self.opened_at = None\n"
            "        self.threshold = threshold\n"
            "        self.reset_after = reset_after\n"
            "    def call(self, fn, *a, **kw):\n"
            "        if self.opened_at and time.time() - self.opened_at < self.reset_after:\n"
            "            raise RuntimeError('circuit open')\n"
            "        try:\n"
            "            r = fn(*a, **kw)\n"
            "            self.failures = 0\n"
            "            self.opened_at = None\n"
            "            return r\n"
            "        except Exception:\n"
            "            self.failures += 1\n"
            "            if self.failures >= self.threshold:\n"
            "                self.opened_at = time.time()\n"
            "            raise\n"
        ),
    }
    return practice(
        intro=(
            "Microservices patterns: gateway, BFF, service mesh, strangler fig, "
            "circuit breaker.  Inspect a gateway config + circuit breaker impl."
        ),
        labs=[
            lab(
                "patterns",
                "🧩 Lab 1 · Patterns cheat-sheet",
                "## Goal\nGrep patterns.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ms-cd",       f"Move into the microservices lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("ms-cat",      "Print `patterns.md`.", expect_command=r"^cat\s+.*patterns\.md"),
                    challenge("ms-gateway", "Find API Gateway.",
                              expect_command=r"grep\s+.*API\s+Gateway.*patterns\.md"),
                    challenge("ms-bff",     "Find BFF.",
                              expect_command=r"grep\s+.*BFF.*patterns\.md"),
                    challenge("ms-mesh",    "Find Service Mesh.",
                              expect_command=r"grep\s+.*Service\s+Mesh.*patterns\.md"),
                    challenge("ms-strangler","Find Strangler Fig.",
                              expect_command=r"grep\s+.*Strangler.*patterns\.md"),
                    challenge("ms-dbper",   "Find Database per service.",
                              expect_command=r"grep\s+.*[Dd]atabase\s+per\s+service.*patterns\.md"),
                ],
            ),
            lab(
                "gateway",
                "🚪 Lab 2 · Gateway config",
                "## Goal\nGrep routes, timeouts, retries, rate limit.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("gw-cat",      "Print `gateway.yml`.", expect_command=r"^cat\s+.*gateway\.yml"),
                    challenge("gw-routes",  "Find the `routes:` block.",
                              expect_command=r"grep\s+.*routes:.*gateway\.yml"),
                    challenge("gw-timeout", "Find every `timeout:` line.",
                              expect_command=r"grep\s+.*timeout:.*gateway\.yml"),
                    challenge("gw-retries", "Find every `retries:` line.",
                              expect_command=r"grep\s+.*retries:.*gateway\.yml"),
                    challenge("gw-rl",      "Find the `rate_limit:` line.",
                              expect_command=r"grep\s+.*rate_limit.*gateway\.yml"),
                    challenge("gw-jwt",     "Find the `auth: jwt` line.",
                              expect_command=r"grep\s+.*jwt.*gateway\.yml"),
                ],
            ),
            lab(
                "circuit-breaker",
                "🔌 Lab 3 · Circuit breaker",
                "## Goal\nGrep threshold/reset/open state.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("cb-cat",      "Print `circuit-breaker.py`.", expect_command=r"^cat\s+.*circuit-breaker\.py"),
                    challenge("cb-threshold","Find the `threshold` parameter.",
                              expect_command=r"grep\s+.*threshold.*circuit-breaker\.py"),
                    challenge("cb-open",    "Find the `circuit open` raise.",
                              expect_command=r"grep\s+.*circuit\s+open.*circuit-breaker\.py"),
                    challenge("cb-reset",   "Find the `reset_after` parameter.",
                              expect_command=r"grep\s+.*reset_after.*circuit-breaker\.py"),
                ],
            ),
        ],
    )


def gen_observability() -> dict:
    scratch = "/home/student/obs-lab"
    files = {
        "metrics.md": (
            "# Three pillars of observability\n"
            "1. Metrics: numeric time series (counters, gauges, histograms)\n"
            "2. Logs: timestamped text records (structured JSON preferred)\n"
            "3. Traces: distributed spans showing request flow\n"
            "USE method: Utilisation, Saturation, Errors\n"
            "RED method: Rate, Errors, Duration\n"
            "Golden signals: latency, traffic, errors, saturation\n"
        ),
        "prometheus.yml": (
            "global:\n  scrape_interval: 15s\nscrape_configs:\n"
            "  - job_name: api\n    static_configs:\n"
            "      - targets: ['api:8080']\n    metrics_path: /metrics\n"
            "  - job_name: db\n    static_configs:\n"
            "      - targets: ['db:9187']\n"
            "rule_files: ['alerts.yml']\n"
        ),
        "alerts.yml": (
            "groups:\n  - name: api-alerts\n    rules:\n"
            "      - alert: HighErrorRate\n        expr: rate(http_errors_total[5m]) > 5\n"
            "        for: 5m\n        labels: { severity: page }\n"
            "        annotations: { summary: 'Error rate above 5/s' }\n"
            "      - alert: SlowRequests\n        expr: histogram_quantile(0.95, http_latency_ms) > 500\n"
            "        for: 10m\n        labels: { severity: ticket }\n"
        ),
        "tracing.md": (
            "# Distributed tracing\n"
            "- Span: unit of work with start/end\n"
            "- Trace: tree of spans across services, linked by trace_id\n"
            "- Sampling: head-based (decide at root) or tail-based (decide after end)\n"
            "- W3C Trace Context: traceparent header\n"
            "TODO: exemplars to link metrics -> traces\n"
        ),
    }
    return practice(
        intro=(
            "Observability: metrics + logs + traces, USE/RED methods, "
            "Prometheus rules, alerts.  Inspect four real artifacts."
        ),
        labs=[
            lab(
                "pillars",
                "🏛 Lab 1 · Three pillars",
                "## Goal\nGrep methods.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ob-cd",       f"Move into the observability lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("ob-cat",      "Print `metrics.md`.", expect_command=r"^cat\s+.*metrics\.md"),
                    challenge("ob-metrics", "Find the Metrics line.",
                              expect_command=r"grep\s+.*Metrics:.*metrics\.md"),
                    challenge("ob-logs",    "Find the Logs line.",
                              expect_command=r"grep\s+.*Logs:.*metrics\.md"),
                    challenge("ob-traces",  "Find the Traces line.",
                              expect_command=r"grep\s+.*Traces:.*metrics\.md"),
                    challenge("ob-use",     "Find the USE method line.",
                              expect_command=r"grep\s+.*USE\s+method.*metrics\.md"),
                    challenge("ob-red",     "Find the RED method line.",
                              expect_command=r"grep\s+.*RED\s+method.*metrics\.md"),
                    challenge("ob-golden",  "Find the Golden signals.",
                              expect_command=r"grep\s+.*Golden\s+signals.*metrics\.md"),
                ],
            ),
            lab(
                "prometheus",
                "📊 Lab 2 · Prometheus config",
                "## Goal\nGrep scrape configs.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("pr-cat",      "Print `prometheus.yml`.", expect_command=r"^cat\s+.*prometheus\.yml"),
                    challenge("pr-scrape",  "Find `scrape_interval`.",
                              expect_command=r"grep\s+.*scrape_interval.*prometheus\.yml"),
                    challenge("pr-jobs",    "Find every `job_name:`.",
                              expect_command=r"grep\s+.*job_name.*prometheus\.yml"),
                    challenge("pr-targets", "Find every `targets:` line.",
                              expect_command=r"grep\s+.*targets:.*prometheus\.yml"),
                ],
            ),
            lab(
                "alerts",
                "🚨 Lab 3 · Alert rules",
                "## Goal\nGrep alert expr + severity.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("al-cat",      "Print `alerts.yml`.", expect_command=r"^cat\s+.*alerts\.yml"),
                    challenge("al-alert",   "Find every `alert:` declaration.",
                              expect_command=r"grep\s+.*\balert:.*alerts\.yml"),
                    challenge("al-expr",    "Find every `expr:` PromQL line.",
                              expect_command=r"grep\s+.*\bexpr:.*alerts\.yml"),
                    challenge("al-page",    "Find the page severity.",
                              expect_command=r"grep\s+.*severity:\s*page.*alerts\.yml"),
                    challenge("al-quantile","Find the histogram_quantile usage.",
                              expect_command=r"grep\s+.*histogram_quantile.*alerts\.yml"),
                ],
            ),
            lab(
                "tracing",
                "🧵 Lab 4 · Distributed tracing",
                "## Goal\nGrep span/trace/sampling.\n\n**Commands:** `cat`, `grep`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("tr-cat",      "Print `tracing.md`.", expect_command=r"^cat\s+.*tracing\.md"),
                    challenge("tr-span",    "Find the Span definition.",
                              expect_command=r"grep\s+.*\bSpan:.*tracing\.md"),
                    challenge("tr-trace",   "Find the Trace definition.",
                              expect_command=r"grep\s+.*\bTrace:.*tracing\.md"),
                    challenge("tr-sample",  "Find the Sampling line.",
                              expect_command=r"grep\s+.*Sampling.*tracing\.md"),
                    challenge("tr-add-exemplar","Append `- Exemplars: latency histograms link to a sample trace_id` to `tracing.md`.",
                              expect_fs=file_content(scratch + "/tracing.md", r"Exemplars")),
                ],
            ),
        ],
    )


def gen_system_design_fundamentals() -> dict:
    scratch = "/home/student/sd-fund"
    files = {
        "framework.md": (
            "# System design interview framework\n"
            "1. Clarify requirements (functional + non-functional)\n"
            "2. Estimate scale: QPS, storage, bandwidth\n"
            "3. High-level diagram (clients -> LB -> app -> cache -> DB)\n"
            "4. Deep-dive on bottlenecks\n"
            "5. Trade-offs + alternatives\n"
            "6. Edge cases + monitoring\n"
        ),
        "capacity.txt": (
            "DAU = 10M\n"
            "Posts per user per day = 2\n"
            "Reads per user per day = 100\n"
            "Avg post size = 1KB\n"
            "Write QPS = 10M * 2 / 86400 = ~232 wps\n"
            "Read QPS = 10M * 100 / 86400 = ~11574 rps\n"
            "Storage / day = 10M * 2 * 1KB = 20GB\n"
            "Storage / year = ~7.3TB\n"
        ),
        "trade-offs.md": (
            "# Common trade-offs\n"
            "- SQL vs NoSQL: ACID vs scale + schema flexibility\n"
            "- Sync vs Async: latency vs decoupling\n"
            "- Push vs Pull: real-time vs simple\n"
            "- Monolith vs Microservices: simplicity vs team autonomy\n"
            "- Strong vs Eventual consistency: correctness vs availability\n"
        ),
        "checklist.md": (
            "# Pre-interview checklist\n"
            "- [ ] CAP intuition fresh\n"
            "- [ ] Common QPS math (10k/s req, 1KB/req -> 10MB/s)\n"
            "- [ ] Cache patterns (aside, through, behind)\n"
            "- [ ] Sharding + replication trade-offs\n"
            "- [ ] Message queue use cases\n"
            "- [ ] Monitoring + golden signals\n"
        ),
    }
    return practice(
        intro=(
            "System design fundamentals: interview framework, capacity math, "
            "trade-offs, checklist.  Inspect four study artifacts."
        ),
        labs=[
            lab(
                "framework",
                "📐 Lab 1 · Design framework",
                "## Goal\nGrep the 6 steps.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("fr-cd",       f"Move into the system design lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("fr-cat",      "Print `framework.md`.", expect_command=r"^cat\s+.*framework\.md"),
                    challenge("fr-clarify", "Find the Clarify step.",
                              expect_command=r"grep\s+.*Clarify.*framework\.md"),
                    challenge("fr-scale",   "Find the Estimate scale step.",
                              expect_command=r"grep\s+.*Estimate\s+scale.*framework\.md"),
                    challenge("fr-bottleneck","Find the Deep-dive on bottlenecks step.",
                              expect_command=r"grep\s+.*bottleneck.*framework\.md"),
                    challenge("fr-tradeoffs","Find the Trade-offs step.",
                              expect_command=r"grep\s+.*Trade-offs.*framework\.md"),
                ],
            ),
            lab(
                "capacity",
                "🔢 Lab 2 · Capacity math",
                "## Goal\nGrep QPS + storage estimates.\n\n**Commands:** `cat`, `grep`, `awk`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("cp-cat",      "Print `capacity.txt`.", expect_command=r"^cat\s+.*capacity\.txt"),
                    challenge("cp-dau",     "Find the `DAU =` line.",
                              expect_command=r"grep\s+.*DAU.*capacity\.txt"),
                    challenge("cp-write",   "Find the Write QPS line.",
                              expect_command=r"grep\s+.*Write\s+QPS.*capacity\.txt"),
                    challenge("cp-read",    "Find the Read QPS line.",
                              expect_command=r"grep\s+.*Read\s+QPS.*capacity\.txt"),
                    challenge("cp-storage", "Find every `Storage` line.",
                              expect_command=r"grep\s+.*Storage.*capacity\.txt"),
                ],
            ),
            lab(
                "tradeoffs",
                "⚖️ Lab 3 · Trade-offs",
                "## Goal\nGrep tradeoffs.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("to-cat",      "Print `trade-offs.md`.", expect_command=r"^cat\s+.*trade-offs\.md"),
                    challenge("to-sql",     "Find SQL vs NoSQL.",
                              expect_command=r"grep\s+.*SQL\s+vs\s+NoSQL.*trade-offs\.md"),
                    challenge("to-sync",    "Find Sync vs Async.",
                              expect_command=r"grep\s+.*Sync\s+vs\s+Async.*trade-offs\.md"),
                    challenge("to-mono",    "Find Monolith vs Microservices.",
                              expect_command=r"grep\s+.*Monolith\s+vs\s+Microservices.*trade-offs\.md"),
                    challenge("to-cons",    "Find Strong vs Eventual.",
                              expect_command=r"grep\s+.*Strong\s+vs\s+Eventual.*trade-offs\.md"),
                ],
            ),
            lab(
                "checklist",
                "✅ Lab 4 · Interview checklist",
                "## Goal\nGrep checklist items.\n\n**Commands:** `cat`, `grep`, `sed`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ck-cat",      "Print `checklist.md`.", expect_command=r"^cat\s+.*checklist\.md"),
                    challenge("ck-unchecked","Find every unchecked item (`[ ]`).",
                              expect_command=r"grep\s+.*\[\s\].*checklist\.md"),
                    challenge("ck-mark",    "Use `sed` to mark `CAP intuition fresh` as checked (`[x]`) in `checklist.md`.",
                              expect_command=r"sed\s+(-i[^\s]*\s+)?(-e\s+)?[\"']?s/\[\s\]\s*CAP/\[x\]\s*CAP|sed.*\[\s\].*CAP"),
                ],
            ),
        ],
    )


TOPIC_GENERATORS = {
    "api-design-patterns":         gen_api_design_patterns,
    "caching-advanced":            gen_caching_advanced,
    "data-structures-advanced":    gen_data_structures_advanced,
    "database-internals":          gen_database_internals,
    "distributed-systems":         gen_distributed_systems,
    "event-driven-architecture":   gen_event_driven_architecture,
    "microservices-patterns":      gen_microservices_patterns,
    "observability":               gen_observability,
    "system-design-fundamentals":  gen_system_design_fundamentals,
}

