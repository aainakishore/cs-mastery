"""Domain-specific practice generators for the `scaling/` folder.

5 topics: caching, kafka, partitioning, rabbitmq, sharding.
(embedded-databases lives under foundations/ and is already covered.)
"""
from __future__ import annotations
from . import cwd, file_content, challenge, lab, practice


# ---------------------------------------------------------------------------
# caching
# ---------------------------------------------------------------------------
def gen_caching() -> dict:
    scratch = "/home/student/cache-lab"
    files = {
        "redis.conf": (
            "# Redis cache config\n"
            "maxmemory 4gb\n"
            "maxmemory-policy allkeys-lru\n"
            "appendonly no                   # cache, not source of truth\n"
            "save \"\"                         # disable RDB snapshots\n"
            "timeout 300\n"
            "tcp-keepalive 60\n"
        ),
        "cache.py": (
            "import redis, json\n"
            "r = redis.Redis(host='localhost', port=6379)\n\n"
            "def get_user(uid):\n"
            "    key = f'user:{uid}'\n"
            "    cached = r.get(key)\n"
            "    if cached:\n"
            "        return json.loads(cached)\n"
            "    user = db.fetch_user(uid)             # slow path\n"
            "    r.setex(key, 300, json.dumps(user))   # TTL 5 min\n"
            "    return user\n\n"
            "def invalidate(uid):\n"
            "    r.delete(f'user:{uid}')\n"
        ),
        "patterns.md": (
            "# Caching patterns\n"
            "- cache-aside: app reads, on miss fetches + writes back\n"
            "- write-through: writes go to cache and DB together\n"
            "- write-back: writes go to cache, async flush to DB (risk on crash)\n"
            "- read-through: cache reads through to DB on miss\n"
            "- stale-while-revalidate: serve stale + refresh in background\n"
            "TODO: cache stampede mitigation (locking / probabilistic refresh)\n"
        ),
        "hit-rate.log": (
            "minute=0 hits=850 misses=150 hit_rate=0.85\n"
            "minute=1 hits=920 misses=80  hit_rate=0.92\n"
            "minute=2 hits=400 misses=600 hit_rate=0.40   COLD CACHE\n"
            "minute=3 hits=900 misses=100 hit_rate=0.90\n"
        ),
    }
    return practice(
        intro=(
            "Caching speeds up reads by 100-1000x.  Inspect a Redis config "
            "(LRU + maxmemory + TTL), a Python cache-aside implementation, the "
            "common patterns, and a hit-rate log."
        ),
        labs=[
            lab(
                "redis-config",
                "🗄 Lab 1 · Redis cache config",
                "## Goal\nGrep maxmemory, eviction, persistence.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ca-cd",      f"Move into the cache lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("ca-cat",     "Print `redis.conf`.", expect_command=r"^cat\s+.*redis\.conf"),
                    challenge("ca-mem",     "Find the `maxmemory` setting.",
                              expect_command=r"grep\s+.*\bmaxmemory\b.*redis\.conf"),
                    challenge("ca-policy",  "Find the eviction policy (`maxmemory-policy`).",
                              expect_command=r"grep\s+.*maxmemory-policy.*redis\.conf"),
                    challenge("ca-lru",     "Find every `lru` mention.",
                              expect_command=r"grep\s+.*\blru\b.*redis\.conf"),
                    challenge("ca-aof",     "Find the `appendonly` setting (AOF persistence).",
                              expect_command=r"grep\s+.*appendonly.*redis\.conf"),
                ],
            ),
            lab(
                "cache-aside",
                "🔁 Lab 2 · Cache-aside implementation",
                "## Goal\nGrep get/set/delete + TTL.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("cs-cat",      "Print `cache.py`.", expect_command=r"^cat\s+.*cache\.py"),
                    challenge("cs-get",      "Find the `r.get(` call.",
                              expect_command=r"grep\s+.*r\.get\(.*cache\.py"),
                    challenge("cs-setex",    "Find the `setex(` (set + TTL) call.",
                              expect_command=r"grep\s+.*setex\(.*cache\.py"),
                    challenge("cs-delete",   "Find the `r.delete(` (invalidation) call.",
                              expect_command=r"grep\s+.*r\.delete\(.*cache\.py"),
                    challenge("cs-key",      "Find the cache-key format `user:{uid}`.",
                              expect_command=r"grep\s+.*user:.*cache\.py"),
                ],
            ),
            lab(
                "patterns",
                "📚 Lab 3 · Caching patterns",
                "## Goal\nGrep the 5 cache patterns.\n\n**Commands:** `cat`, `grep`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("pt-cat",      "Print `patterns.md`.", expect_command=r"^cat\s+.*patterns\.md"),
                    challenge("pt-aside",   "Find the cache-aside line.",
                              expect_command=r"grep\s+.*cache-aside.*patterns\.md"),
                    challenge("pt-through", "Find the write-through line.",
                              expect_command=r"grep\s+.*write-through.*patterns\.md"),
                    challenge("pt-back",    "Find the write-back line.",
                              expect_command=r"grep\s+.*write-back.*patterns\.md"),
                    challenge("pt-swr",     "Find the stale-while-revalidate line.",
                              expect_command=r"grep\s+.*stale-while-revalidate.*patterns\.md"),
                    challenge("pt-add-stampede","Append `- stampede: use SETNX lock around miss-refresh` to `patterns.md`.",
                              expect_fs=file_content(scratch + "/patterns.md", r"stampede.*SETNX|SETNX")),
                ],
            ),
            lab(
                "hit-rate",
                "📊 Lab 4 · Hit-rate analysis",
                "## Goal\nFind the cold-cache minute.\n\n**Commands:** `cat`, `grep`, `awk`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("hr-cat",      "Print `hit-rate.log`.", expect_command=r"^cat\s+.*hit-rate\.log"),
                    challenge("hr-cold",    "Find every `COLD CACHE` event.",
                              expect_command=r"grep\s+.*COLD\s+CACHE.*hit-rate\.log"),
                    challenge("hr-low",     "Find low hit-rate rows (`hit_rate=0.[0-4]`).",
                              expect_command=r"grep\s+.*hit_rate=0\.[0-4].*hit-rate\.log"),
                    challenge("hr-rates",   "Find every `hit_rate=` measurement.",
                              expect_command=r"grep\s+.*hit_rate=.*hit-rate\.log"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# kafka
# ---------------------------------------------------------------------------
def gen_kafka() -> dict:
    scratch = "/home/student/kafka-lab"
    files = {
        "server.properties": (
            "broker.id=0\n"
            "listeners=PLAINTEXT://0.0.0.0:9092\n"
            "log.dirs=/var/lib/kafka/data\n"
            "num.partitions=3\n"
            "default.replication.factor=3\n"
            "min.insync.replicas=2\n"
            "log.retention.hours=168\n"
            "log.segment.bytes=1073741824\n"
            "auto.create.topics.enable=false\n"
        ),
        "producer.py": (
            "from kafka import KafkaProducer\nimport json\n\n"
            "producer = KafkaProducer(\n"
            "    bootstrap_servers='localhost:9092',\n"
            "    acks='all',                              # wait for all in-sync replicas\n"
            "    enable_idempotence=True,                 # exactly-once-ish per producer\n"
            "    value_serializer=lambda v: json.dumps(v).encode(),\n"
            "    compression_type='lz4',\n"
            ")\n"
            "producer.send('orders', key=b'42', value={'id': 42, 'total': 100})\n"
            "producer.flush()\n"
        ),
        "consumer.py": (
            "from kafka import KafkaConsumer\nimport json\n\n"
            "consumer = KafkaConsumer(\n"
            "    'orders',\n"
            "    bootstrap_servers='localhost:9092',\n"
            "    group_id='order-processor',              # consumer group\n"
            "    enable_auto_commit=False,                # manual commit for reliability\n"
            "    auto_offset_reset='earliest',\n"
            "    value_deserializer=lambda b: json.loads(b.decode()),\n"
            ")\n"
            "for msg in consumer:\n"
            "    process(msg.value)\n"
            "    consumer.commit()\n"
        ),
        "topics.txt": (
            "orders          partitions=12  replication=3  cleanup.policy=delete  retention.ms=604800000\n"
            "user-events     partitions=24  replication=3  cleanup.policy=delete  retention.ms=86400000\n"
            "audit-log       partitions=6   replication=3  cleanup.policy=compact min.compaction.lag.ms=86400000\n"
        ),
    }
    return practice(
        intro=(
            "Kafka: topics, partitions, replication, producers with acks=all, "
            "consumer groups with manual commits.  Inspect a broker config + "
            "producer/consumer code + topic catalogue."
        ),
        labs=[
            lab(
                "broker-config",
                "🛰 Lab 1 · Broker config",
                "## Goal\nGrep partitions, replication, retention.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("kb-cd",       f"Move into the Kafka lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("kb-cat",      "Print `server.properties`.", expect_command=r"^cat\s+.*server\.properties"),
                    challenge("kb-parts",    "Find the `num.partitions` default.",
                              expect_command=r"grep\s+.*num\.partitions.*server\.properties"),
                    challenge("kb-repl",     "Find the `default.replication.factor`.",
                              expect_command=r"grep\s+.*replication\.factor.*server\.properties"),
                    challenge("kb-isr",      "Find the `min.insync.replicas` setting.",
                              expect_command=r"grep\s+.*min\.insync\.replicas.*server\.properties"),
                    challenge("kb-retention","Find the `log.retention.hours` setting.",
                              expect_command=r"grep\s+.*log\.retention\.hours.*server\.properties"),
                ],
            ),
            lab(
                "producer",
                "📤 Lab 2 · Producer",
                "## Goal\nGrep acks, idempotence, key.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("kp-cat",     "Print `producer.py`.", expect_command=r"^cat\s+.*producer\.py"),
                    challenge("kp-acks",    "Find the `acks=` setting.",
                              expect_command=r"grep\s+.*acks=.*producer\.py"),
                    challenge("kp-idem",    "Find the `enable_idempotence=True` setting.",
                              expect_command=r"grep\s+.*enable_idempotence.*producer\.py"),
                    challenge("kp-key",     "Find the `key=` parameter on `.send(`.",
                              expect_command=r"grep\s+.*\bkey=b.*producer\.py"),
                    challenge("kp-compress","Find the `compression_type` setting.",
                              expect_command=r"grep\s+.*compression_type.*producer\.py"),
                ],
            ),
            lab(
                "consumer",
                "📥 Lab 3 · Consumer group",
                "## Goal\nGrep group_id, manual commit, offset reset.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("kc-cat",     "Print `consumer.py`.", expect_command=r"^cat\s+.*consumer\.py"),
                    challenge("kc-group",   "Find the `group_id=` setting.",
                              expect_command=r"grep\s+.*group_id.*consumer\.py"),
                    challenge("kc-commit",  "Find the `enable_auto_commit=` setting.",
                              expect_command=r"grep\s+.*enable_auto_commit.*consumer\.py"),
                    challenge("kc-reset",   "Find the `auto_offset_reset=` setting.",
                              expect_command=r"grep\s+.*auto_offset_reset.*consumer\.py"),
                    challenge("kc-commit-call","Find the `consumer.commit()` call.",
                              expect_command=r"grep\s+.*consumer\.commit.*consumer\.py"),
                ],
            ),
            lab(
                "topics",
                "📜 Lab 4 · Topic catalogue",
                "## Goal\nGrep partition counts + cleanup policies.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("kt-cat",      "Print `topics.txt`.", expect_command=r"^cat\s+.*topics\.txt"),
                    challenge("kt-compact",  "Find topics with `cleanup.policy=compact`.",
                              expect_command=r"grep\s+.*cleanup\.policy=compact.*topics\.txt"),
                    challenge("kt-delete",   "Find topics with `cleanup.policy=delete`.",
                              expect_command=r"grep\s+.*cleanup\.policy=delete.*topics\.txt"),
                    challenge("kt-retention","Find every `retention.ms=` value.",
                              expect_command=r"grep\s+.*retention\.ms=.*topics\.txt"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# partitioning
# ---------------------------------------------------------------------------
def gen_partitioning() -> dict:
    scratch = "/home/student/partition-lab"
    files = {
        "schemes.md": (
            "# Partitioning schemes\n"
            "- Range: rows split by ordered key (created_at -> daily partitions)\n"
            "- Hash:  hash(key) % N  -> uniform distribution\n"
            "- List:  explicit value lists (country='US' -> partition US)\n"
            "- Composite: range(date) + hash(user_id)\n"
            "TODO: directory / consistent-hashing variants\n"
        ),
        "schema.sql": (
            "-- Range partitioning by month\n"
            "CREATE TABLE orders (\n"
            "    id BIGINT,\n"
            "    user_id BIGINT,\n"
            "    created_at TIMESTAMP NOT NULL,\n"
            "    total NUMERIC(10,2)\n"
            ") PARTITION BY RANGE (created_at);\n\n"
            "CREATE TABLE orders_2026_01 PARTITION OF orders\n"
            "    FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');\n"
            "CREATE TABLE orders_2026_02 PARTITION OF orders\n"
            "    FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');\n"
            "CREATE INDEX ON orders_2026_01 (user_id);\n"
            "CREATE INDEX ON orders_2026_02 (user_id);\n"
        ),
        "hot-key.log": (
            "partition=orders_2026_02 rows=12000000  size=18GB   HOT\n"
            "partition=orders_2026_01 rows=4500000   size=6GB\n"
            "partition=orders_2025_12 rows=4200000   size=5.5GB\n"
        ),
    }
    return practice(
        intro=(
            "Partitioning splits a big table by a key.  Inspect range partitions, "
            "the SQL DDL, and a partition-size log showing a hot partition."
        ),
        labs=[
            lab(
                "schemes",
                "🗂 Lab 1 · Partitioning schemes",
                "## Goal\nGrep range/hash/list/composite.\n\n**Commands:** `cat`, `grep`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("p-cd",       f"Move into the partition lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("p-cat",      "Print `schemes.md`.", expect_command=r"^cat\s+.*schemes\.md"),
                    challenge("p-range",    "Find the Range scheme.",
                              expect_command=r"grep\s+.*\bRange\b.*schemes\.md"),
                    challenge("p-hash",     "Find the Hash scheme.",
                              expect_command=r"grep\s+.*\bHash\b.*schemes\.md"),
                    challenge("p-list",     "Find the List scheme.",
                              expect_command=r"grep\s+.*\bList\b.*schemes\.md"),
                    challenge("p-add-cons", "Append `- Consistent hashing: hash ring with virtual nodes` to `schemes.md`.",
                              expect_fs=file_content(scratch + "/schemes.md", r"Consistent\s+hashing")),
                ],
            ),
            lab(
                "schema",
                "📐 Lab 2 · Partition DDL",
                "## Goal\nGrep PARTITION BY + child tables.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ps-cat",     "Print `schema.sql`.", expect_command=r"^cat\s+.*schema\.sql"),
                    challenge("ps-by",      "Find the `PARTITION BY` line.",
                              expect_command=r"grep\s+.*PARTITION\s+BY.*schema\.sql"),
                    challenge("ps-of",      "Find every child `PARTITION OF` declaration.",
                              expect_command=r"grep\s+.*PARTITION\s+OF.*schema\.sql"),
                    challenge("ps-values",  "Find every `FOR VALUES FROM` clause.",
                              expect_command=r"grep\s+.*FOR\s+VALUES\s+FROM.*schema\.sql"),
                    challenge("ps-index",   "Find every per-partition `CREATE INDEX`.",
                              expect_command=r"grep\s+.*CREATE\s+INDEX.*schema\.sql"),
                ],
            ),
            lab(
                "hot-partition",
                "🔥 Lab 3 · Find the hot partition",
                "## Goal\nGrep size + HOT marker.\n\n**Commands:** `cat`, `grep`, `sort`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("hp-cat",     "Print `hot-key.log`.", expect_command=r"^cat\s+.*hot-key\.log"),
                    challenge("hp-hot",     "Find the HOT row.",
                              expect_command=r"grep\s+.*\bHOT\b.*hot-key\.log"),
                    challenge("hp-rows",    "Find every `rows=` count.",
                              expect_command=r"grep\s+.*rows=.*hot-key\.log"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# rabbitmq
# ---------------------------------------------------------------------------
def gen_rabbitmq() -> dict:
    scratch = "/home/student/rabbit-lab"
    files = {
        "rabbitmq.conf": (
            "listeners.tcp.default = 5672\n"
            "management.tcp.port = 15672\n"
            "vm_memory_high_watermark.relative = 0.5\n"
            "disk_free_limit.relative = 1.0\n"
            "default_user = admin\n"
            "default_pass = changeme\n"
            "default_vhost = /\n"
        ),
        "topology.yml": (
            "exchanges:\n"
            "  - name: orders\n"
            "    type: topic\n"
            "    durable: true\n"
            "  - name: dlx\n"
            "    type: fanout\n"
            "    durable: true\n"
            "queues:\n"
            "  - name: orders.process\n"
            "    durable: true\n"
            "    arguments:\n"
            "      x-dead-letter-exchange: dlx\n"
            "      x-max-priority: 10\n"
            "  - name: orders.dlq\n"
            "    durable: true\n"
            "bindings:\n"
            "  - exchange: orders\n"
            "    queue: orders.process\n"
            "    routing_key: order.*.created\n"
            "  - exchange: dlx\n"
            "    queue: orders.dlq\n"
        ),
        "publisher.py": (
            "import pika, json\n"
            "conn = pika.BlockingConnection(pika.URLParameters('amqp://admin:changeme@localhost:5672/'))\n"
            "ch = conn.channel()\n"
            "ch.basic_publish(\n"
            "    exchange='orders',\n"
            "    routing_key='order.us.created',\n"
            "    body=json.dumps({'id': 42}),\n"
            "    properties=pika.BasicProperties(delivery_mode=2, priority=5)   # durable\n"
            ")\n"
        ),
        "consumer.py": (
            "import pika\n"
            "conn = pika.BlockingConnection(pika.URLParameters('amqp://admin:changeme@localhost:5672/'))\n"
            "ch = conn.channel()\n"
            "ch.basic_qos(prefetch_count=10)\n"
            "def callback(channel, method, properties, body):\n"
            "    try:\n"
            "        process(body)\n"
            "        channel.basic_ack(delivery_tag=method.delivery_tag)\n"
            "    except Exception:\n"
            "        channel.basic_nack(delivery_tag=method.delivery_tag, requeue=False)\n"
            "ch.basic_consume(queue='orders.process', on_message_callback=callback)\n"
            "ch.start_consuming()\n"
        ),
    }
    return practice(
        intro=(
            "RabbitMQ: exchanges (topic/fanout/direct), durable queues, DLX, "
            "publisher confirms, manual ack/nack.  Inspect a real topology + "
            "broker config + publisher/consumer."
        ),
        labs=[
            lab(
                "topology",
                "🐰 Lab 1 · Exchanges + queues + bindings",
                "## Goal\nGrep exchange types, durable queues, DLX.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("rb-cd",       f"Move into the RabbitMQ lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("rb-cat",      "Print `topology.yml`.", expect_command=r"^cat\s+.*topology\.yml"),
                    challenge("rb-exchanges","Find the `exchanges:` block.",
                              expect_command=r"grep\s+.*exchanges:.*topology\.yml"),
                    challenge("rb-type",     "Find every `type:` (topic/fanout).",
                              expect_command=r"grep\s+.*\btype:.*topology\.yml"),
                    challenge("rb-durable",  "Find every `durable: true` line.",
                              expect_command=r"grep\s+.*durable:\s*true.*topology\.yml"),
                    challenge("rb-dlx",      "Find the `x-dead-letter-exchange` argument.",
                              expect_command=r"grep\s+.*dead-letter-exchange.*topology\.yml"),
                    challenge("rb-priority", "Find the `x-max-priority` argument.",
                              expect_command=r"grep\s+.*x-max-priority.*topology\.yml"),
                    challenge("rb-routing",  "Find the `routing_key:` binding.",
                              expect_command=r"grep\s+.*routing_key.*topology\.yml"),
                ],
            ),
            lab(
                "publisher",
                "📤 Lab 2 · Publisher",
                "## Goal\nGrep exchange/routing/delivery_mode.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("rp-cat",      "Print `publisher.py`.", expect_command=r"^cat\s+.*publisher\.py"),
                    challenge("rp-publish",  "Find the `basic_publish(` call.",
                              expect_command=r"grep\s+.*basic_publish.*publisher\.py"),
                    challenge("rp-exchange", "Find the `exchange=` parameter.",
                              expect_command=r"grep\s+.*exchange=.*publisher\.py"),
                    challenge("rp-routing",  "Find the `routing_key=` parameter.",
                              expect_command=r"grep\s+.*routing_key=.*publisher\.py"),
                    challenge("rp-delivery", "Find the `delivery_mode=2` (durable) setting.",
                              expect_command=r"grep\s+.*delivery_mode.*publisher\.py"),
                ],
            ),
            lab(
                "consumer",
                "📥 Lab 3 · Consumer with ack/nack",
                "## Goal\nGrep prefetch, ack, nack.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("rc-cat",      "Print `consumer.py`.", expect_command=r"^cat\s+.*consumer\.py"),
                    challenge("rc-qos",      "Find the `basic_qos(` prefetch setup.",
                              expect_command=r"grep\s+.*basic_qos.*consumer\.py"),
                    challenge("rc-prefetch", "Find the `prefetch_count=` value.",
                              expect_command=r"grep\s+.*prefetch_count.*consumer\.py"),
                    challenge("rc-ack",      "Find the `basic_ack(` call.",
                              expect_command=r"grep\s+.*basic_ack.*consumer\.py"),
                    challenge("rc-nack",     "Find the `basic_nack(` call.",
                              expect_command=r"grep\s+.*basic_nack.*consumer\.py"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# sharding
# ---------------------------------------------------------------------------
def gen_sharding() -> dict:
    scratch = "/home/student/shard-lab"
    files = {
        "shard-map.yml": (
            "shards:\n"
            "  - id: shard-0\n    host: db-0.example.com\n    range: 0-32767\n"
            "  - id: shard-1\n    host: db-1.example.com\n    range: 32768-65535\n"
            "  - id: shard-2\n    host: db-2.example.com\n    range: 65536-98303\n"
            "  - id: shard-3\n    host: db-3.example.com\n    range: 98304-131071\n"
            "hash_function: crc32\n"
            "shard_key: user_id\n"
        ),
        "router.py": (
            "import zlib\n"
            "SHARD_COUNT = 4\n"
            "SHARDS = ['db-0', 'db-1', 'db-2', 'db-3']\n"
            "def shard_for(user_id: int) -> str:\n"
            "    h = zlib.crc32(str(user_id).encode())\n"
            "    return SHARDS[h % SHARD_COUNT]\n\n"
            "def query_all_shards(sql):\n"
            "    return [conn(s).execute(sql) for s in SHARDS]   # scatter-gather\n"
        ),
        "rebalance.md": (
            "# Re-sharding strategies\n"
            "- consistent hashing: minimise key movement when N changes\n"
            "- virtual nodes: even load even with skewed key distribution\n"
            "- double-writing during cutover (write to old + new shard)\n"
            "- back-fill historical data, then flip reads\n"
            "TODO: handle cross-shard transactions (saga or two-phase commit)\n"
        ),
    }
    return practice(
        intro=(
            "Sharding splits data across multiple databases.  Inspect a shard "
            "map, a hash-mod router, and re-sharding notes."
        ),
        labs=[
            lab(
                "shard-map",
                "🗺 Lab 1 · Shard map",
                "## Goal\nGrep shard ids, hosts, ranges.\n\n**Commands:** `cat`, `grep`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("sh-cd",      f"Move into the sharding lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("sh-cat",     "Print `shard-map.yml`.", expect_command=r"^cat\s+.*shard-map\.yml"),
                    challenge("sh-ids",     "Find every `id: shard-` line.",
                              expect_command=r"grep\s+.*id:\s*shard-.*shard-map\.yml"),
                    challenge("sh-host",    "Find every `host:` line.",
                              expect_command=r"grep\s+.*\bhost:.*shard-map\.yml"),
                    challenge("sh-range",   "Find every `range:` line.",
                              expect_command=r"grep\s+.*\brange:.*shard-map\.yml"),
                    challenge("sh-key",     "Find the `shard_key:` setting.",
                              expect_command=r"grep\s+.*shard_key.*shard-map\.yml"),
                ],
            ),
            lab(
                "router",
                "🚏 Lab 2 · Shard router",
                "## Goal\nGrep hash + mod routing.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("sr-cat",      "Print `router.py`.", expect_command=r"^cat\s+.*router\.py"),
                    challenge("sr-crc",      "Find the `zlib.crc32(` hash call.",
                              expect_command=r"grep\s+.*zlib\.crc32.*router\.py"),
                    challenge("sr-mod",      "Find the `% SHARD_COUNT` routing step.",
                              expect_command=r"grep\s+.*%\s*SHARD_COUNT.*router\.py"),
                    challenge("sr-scatter",  "Find the scatter-gather function.",
                              expect_command=r"grep\s+.*scatter-gather.*router\.py"),
                ],
            ),
            lab(
                "rebalance",
                "♻️ Lab 3 · Re-sharding strategies",
                "## Goal\nGrep strategies + add note.\n\n**Commands:** `cat`, `grep`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("re-cat",      "Print `rebalance.md`.", expect_command=r"^cat\s+.*rebalance\.md"),
                    challenge("re-consistent","Find the consistent-hashing note.",
                              expect_command=r"grep\s+.*consistent\s+hashing.*rebalance\.md"),
                    challenge("re-virtual",  "Find the virtual-nodes note.",
                              expect_command=r"grep\s+.*virtual\s+nodes.*rebalance\.md"),
                    challenge("re-cutover",  "Find the double-writing note.",
                              expect_command=r"grep\s+.*double-writing.*rebalance\.md"),
                    challenge("re-add-saga", "Append `- saga: compensating actions for cross-shard txns` to `rebalance.md`.",
                              expect_fs=file_content(scratch + "/rebalance.md", r"saga.*compensat")),
                ],
            ),
        ],
    )


TOPIC_GENERATORS = {
    "caching":      gen_caching,
    "kafka":        gen_kafka,
    "partitioning": gen_partitioning,
    "rabbitmq":     gen_rabbitmq,
    "sharding":     gen_sharding,
}

