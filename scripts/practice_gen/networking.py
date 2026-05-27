"""Domain-specific practice generators for the `networking/` folder.

9 topics; each lab uses the unix-simulator (grep / sed / cat / find on
seeded config files: nginx.conf, haproxy.cfg, iptables rules, proxy
configs) plus FS content predicates.
"""
from __future__ import annotations
from . import cwd, file_content, challenge, lab, practice


# ---------------------------------------------------------------------------
# firewalls
# ---------------------------------------------------------------------------
def gen_firewalls() -> dict:
    scratch = "/home/student/firewall-lab"
    files = {
        "iptables.rules": (
            "# default policies\n"
            "*filter\n"
            ":INPUT DROP [0:0]\n"
            ":FORWARD DROP [0:0]\n"
            ":OUTPUT ACCEPT [0:0]\n"
            "# allow loopback\n"
            "-A INPUT -i lo -j ACCEPT\n"
            "# allow ssh from admin subnet\n"
            "-A INPUT -p tcp --dport 22 -s 10.0.0.0/24 -j ACCEPT\n"
            "# allow http / https\n"
            "-A INPUT -p tcp --dport 80  -j ACCEPT\n"
            "-A INPUT -p tcp --dport 443 -j ACCEPT\n"
            "# block telnet entirely\n"
            "-A INPUT -p tcp --dport 23 -j DROP\n"
            "COMMIT\n"
        ),
        "nftables.conf": (
            "table inet filter {\n"
            "    chain input { type filter hook input priority 0; policy drop;\n"
            "        tcp dport { 80, 443 } accept;\n"
            "        tcp dport 22 ip saddr 10.0.0.0/24 accept;\n"
            "    }\n"
            "}\n"
        ),
        "audit.log":   "Jan 15 10:02 DROP IN=eth0 SRC=1.2.3.4 DPT=23\nJan 15 10:03 ACCEPT IN=eth0 SRC=10.0.0.5 DPT=22\n",
        "README.md":   "# Firewall drills\nTODO: add a UDP rule.\n",
    }
    return practice(
        intro=(
            "Firewalls control which packets cross the kernel boundary.  "
            "Inspect a small `iptables.rules` file and its modern `nftables` "
            "equivalent, find the DROP / ACCEPT defaults, and read the audit "
            "log."
        ),
        labs=[
            lab(
                "inspect-rules",
                "🔥 Lab 1 · Inspect the firewall rules",
                "## Goal\nRead the rule files and pick out defaults.\n\n**Commands:** `ls`, `cat`, `head`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("fw-cd",      f"Move into the firewall lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("fw-cat",     "Print `iptables.rules`.", expect_command=r"^cat\s+.*iptables\.rules"),
                    challenge("fw-grep-drop","Find every `DROP` line (`grep`).",
                              expect_command=r"grep\s+.*\bDROP\b.*iptables\.rules"),
                    challenge("fw-grep-accept","Find every `ACCEPT` line.",
                              expect_command=r"grep\s+.*\bACCEPT\b.*iptables\.rules"),
                    challenge("fw-grep-default","Find the default `INPUT` policy.",
                              expect_command=r"grep\s+.*:INPUT.*iptables\.rules"),
                    challenge("fw-count-rules","COUNT every `-A INPUT` rule (`grep -c`).",
                              expect_command=r"grep\s+-c\s+.*-A\s+INPUT.*iptables\.rules"),
                ],
            ),
            lab(
                "audit-and-extend",
                "🛡 Lab 2 · Audit & extend",
                "## Goal\nRead the audit log and add a UDP rule.\n\n**Commands:** `cat`, `grep`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ae-audit",   "Find the dropped telnet (DPT=23) entry in `audit.log`.",
                              expect_command=r"grep\s+.*DPT=23.*audit\.log"),
                    challenge("ae-add-udp", "Append `-A INPUT -p udp --dport 53 -j ACCEPT` to `iptables.rules`.",
                              expect_fs=file_content(scratch + "/iptables.rules", r"-A\s+INPUT\s+-p\s+udp\s+--dport\s+53\s+-j\s+ACCEPT")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# load-balancing
# ---------------------------------------------------------------------------
def gen_load_balancing() -> dict:
    scratch = "/home/student/lb-lab"
    files = {
        "nginx.conf": (
            "upstream api_backend {\n"
            "    least_conn;\n"
            "    server 10.0.0.1:8080 weight=3;\n"
            "    server 10.0.0.2:8080 weight=2;\n"
            "    server 10.0.0.3:8080 backup;\n"
            "}\n"
            "server {\n"
            "    listen 80;\n"
            "    location / {\n"
            "        proxy_pass http://api_backend;\n"
            "        proxy_next_upstream error timeout http_500;\n"
            "    }\n"
            "}\n"
        ),
        "haproxy.cfg": (
            "frontend http_in\n"
            "    bind *:80\n"
            "    default_backend api\n"
            "backend api\n"
            "    balance roundrobin\n"
            "    option httpchk GET /health\n"
            "    server api1 10.0.0.1:8080 check\n"
            "    server api2 10.0.0.2:8080 check\n"
            "    server api3 10.0.0.3:8080 check backup\n"
        ),
        "README.md": "# Load balancer drills\nTODO: switch to sticky sessions.\n",
    }
    return practice(
        intro=(
            "Load balancers spread traffic across many upstreams using algorithms "
            "like round-robin or least-connections.  Inspect an `nginx.conf` "
            "upstream block and an `haproxy.cfg` backend, then add a third "
            "backend server."
        ),
        labs=[
            lab(
                "find-upstreams",
                "⚖️ Lab 1 · Find upstream blocks",
                "## Goal\nGrep `upstream`, `server`, `weight`, `backup`.\n\n**Commands:** `grep`, `grep -n`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("lb-cd",       f"Move into the load-balancing lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("lb-upstream", "Find the `upstream` block name in `nginx.conf`.",
                              expect_command=r"grep\s+.*\bupstream\b.*nginx\.conf"),
                    challenge("lb-servers",  "Find every `server 10.0.0` line in `nginx.conf`.",
                              expect_command=r"grep\s+.*server\s+10\.0\.0.*nginx\.conf"),
                    challenge("lb-weight",   "Find every `weight=` annotation.",
                              expect_command=r"grep\s+.*weight=.*nginx\.conf"),
                    challenge("lb-backup",   "Find the `backup` marker in `nginx.conf`.",
                              expect_command=r"grep\s+.*\bbackup\b.*nginx\.conf"),
                    challenge("lb-algo",     "Find the load-balancing algorithm (`least_conn` / `balance`).",
                              expect_command=r"grep\s+-E\s+.*(least_conn|balance).*\.(conf|cfg)"),
                ],
            ),
            lab(
                "add-server",
                "➕ Lab 2 · Add a 4th backend server",
                "## Goal\nAppend a new `server 10.0.0.4:8080 weight=1` to the upstream.\n\n**Commands:** `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("as-add", "Append `server 10.0.0.4:8080 weight=1;` to `nginx.conf`.",
                              expect_fs=file_content(scratch + "/nginx.conf", r"server\s+10\.0\.0\.4:8080\s+weight=1\s*;?")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# proxies
# ---------------------------------------------------------------------------
def gen_proxies() -> dict:
    scratch = "/home/student/proxy-lab"
    files = {
        "reverse.conf": (
            "# Reverse proxy (client -> proxy -> internal backends)\n"
            "server {\n"
            "    listen 443 ssl;\n"
            "    server_name api.example.com;\n"
            "    location / {\n"
            "        proxy_pass http://backend:8080;\n"
            "        proxy_set_header X-Forwarded-For $remote_addr;\n"
            "        proxy_set_header X-Real-IP $remote_addr;\n"
            "    }\n"
            "}\n"
        ),
        "forward.conf": (
            "# Forward proxy (corporate users -> proxy -> internet)\n"
            "http_access allow internal_users\n"
            "http_port 3128\n"
            "acl internal_users src 10.0.0.0/8\n"
        ),
        "README.md": "# Forward vs reverse\nTODO: add caching.\n",
    }
    return practice(
        intro=(
            "Forward proxies sit in front of clients; reverse proxies sit in "
            "front of servers.  Inspect both kinds and find the `X-Forwarded-*` "
            "headers and the corporate ACL."
        ),
        labs=[
            lab(
                "find-proxy-config",
                "🔁 Lab 1 · Forward vs reverse",
                "## Goal\nGrep both configs and pick out the directional clues.\n\n**Commands:** `grep`, `grep -r`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("p-cd",        f"Move into the proxy lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("p-proxypass","Find every `proxy_pass` directive.",
                              expect_command=r"grep\s+.*proxy_pass.*reverse\.conf"),
                    challenge("p-xff",      "Find the `X-Forwarded-For` header.",
                              expect_command=r"grep\s+.*X-Forwarded-For.*reverse\.conf"),
                    challenge("p-acl",      "Find the corporate ACL in `forward.conf`.",
                              expect_command=r"grep\s+.*\bacl\b.*forward\.conf"),
                    challenge("p-port",     "Find the `http_port` of the forward proxy.",
                              expect_command=r"grep\s+.*http_port.*forward\.conf"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# rate-limiting
# ---------------------------------------------------------------------------
def gen_rate_limiting() -> dict:
    scratch = "/home/student/ratelimit-lab"
    files = {
        "nginx.conf": (
            "# token-bucket: 10 req/s per IP, burst 20\n"
            "limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;\n"
            "server {\n"
            "    listen 80;\n"
            "    location /api/ {\n"
            "        limit_req zone=api burst=20 nodelay;\n"
            "        proxy_pass http://backend;\n"
            "    }\n"
            "}\n"
        ),
        "redis-bucket.py": (
            "# Sliding-window via Redis (pseudocode)\n"
            "def allowed(client_ip, redis, limit=100, window=60):\n"
            "    key = f\"rl:{client_ip}\"\n"
            "    redis.incr(key)\n"
            "    redis.expire(key, window)\n"
            "    return int(redis.get(key)) <= limit\n"
        ),
        "access.log": (
            "10.0.0.1 200 /api/users\n"
            "10.0.0.1 200 /api/users\n"
            "10.0.0.1 429 /api/users   # rate limited\n"
            "10.0.0.2 200 /api/users\n"
        ),
    }
    return practice(
        intro=(
            "Rate limiting protects services from abuse and runaway clients.  "
            "Inspect an nginx token-bucket config and a Redis-backed sliding "
            "window, then find 429s in the access log."
        ),
        labs=[
            lab(
                "find-rate-config",
                "🚦 Lab 1 · Find the rate-limit config",
                "## Goal\nGrep `limit_req`, rate, burst, 429.\n\n**Commands:** `grep`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("rl-cd",         f"Move into the rate-limit lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("rl-zone",       "Find the `limit_req_zone` declaration.",
                              expect_command=r"grep\s+.*limit_req_zone.*nginx\.conf"),
                    challenge("rl-rate",       "Find the `rate=` value.",
                              expect_command=r"grep\s+.*rate=.*nginx\.conf"),
                    challenge("rl-burst",      "Find the `burst=` value.",
                              expect_command=r"grep\s+.*burst=.*nginx\.conf"),
                    challenge("rl-429",        "Find every `429` (rate-limited) line in `access.log`.",
                              expect_command=r"grep\s+.*\b429\b.*access\.log"),
                    challenge("rl-redis",      "Find the `redis.incr` call in `redis-bucket.py`.",
                              expect_command=r"grep\s+.*redis\.incr.*redis-bucket\.py"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# rpc
# ---------------------------------------------------------------------------
def gen_rpc() -> dict:
    scratch = "/home/student/rpc-lab"
    files = {
        "users.proto": (
            "syntax = \"proto3\";\n"
            "package demo;\n\n"
            "service Users {\n"
            "    rpc Get (GetReq) returns (User);\n"
            "    rpc List (ListReq) returns (stream User);\n"
            "    rpc Create (User) returns (User);\n"
            "}\n\n"
            "message GetReq { string id = 1; }\n"
            "message ListReq { int32 page_size = 1; }\n"
            "message User { string id = 1; string name = 2; string email = 3; }\n"
        ),
        "client.py": (
            "import grpc\n"
            "from users_pb2 import GetReq\nfrom users_pb2_grpc import UsersStub\n\n"
            "channel = grpc.insecure_channel('localhost:50051')\n"
            "stub = UsersStub(channel)\n"
            "resp = stub.Get(GetReq(id='42'))\nprint(resp)\n"
        ),
        "README.md": "# gRPC drills\nTODO: add Auth interceptor.\n",
    }
    return practice(
        intro=(
            "RPC (and gRPC specifically) lets a client call a method on a "
            "remote service as if it were local.  Inspect a `.proto` schema "
            "with unary and streaming RPCs, and a tiny Python client."
        ),
        labs=[
            lab(
                "inspect-proto",
                "📞 Lab 1 · Inspect the gRPC proto",
                "## Goal\nGrep services, RPC methods, message types.\n\n**Commands:** `cat`, `grep`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("rp-cd",        f"Move into the RPC lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("rp-cat",       "Print `users.proto`.", expect_command=r"^cat\s+.*users\.proto"),
                    challenge("rp-service",   "Find the `service` declaration.",
                              expect_command=r"grep\s+.*\bservice\b.*users\.proto"),
                    challenge("rp-rpc",       "Find every `rpc ` declaration.",
                              expect_command=r"grep\s+.*\brpc\s+.*users\.proto"),
                    challenge("rp-stream",    "Find every `stream` keyword (server-stream RPCs).",
                              expect_command=r"grep\s+.*\bstream\b.*users\.proto"),
                    challenge("rp-message",   "Find every `message` block.",
                              expect_command=r"grep\s+.*\bmessage\b.*users\.proto"),
                    challenge("rp-channel",   "Find the `grpc.insecure_channel` call in `client.py`.",
                              expect_command=r"grep\s+.*insecure_channel.*client\.py"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# websockets
# ---------------------------------------------------------------------------
def gen_websockets() -> dict:
    scratch = "/home/student/ws-lab"
    files = {
        "server.py": (
            "import asyncio, websockets\n\n"
            "async def echo(ws):\n"
            "    async for msg in ws:\n"
            "        await ws.send(f'echo: {msg}')\n\n"
            "async def main():\n"
            "    async with websockets.serve(echo, 'localhost', 8765):\n"
            "        await asyncio.Future()\n\n"
            "if __name__ == '__main__':\n"
            "    asyncio.run(main())\n"
        ),
        "client.html": (
            "<script>\n"
            "const ws = new WebSocket('ws://localhost:8765')\n"
            "ws.onopen = () => ws.send('hi')\n"
            "ws.onmessage = e => console.log(e.data)\n"
            "ws.onclose = () => console.log('closed')\n"
            "</script>\n"
        ),
        "README.md": "# WebSockets drills\nTODO: heartbeat ping.\n",
    }
    return practice(
        intro=(
            "WebSockets give you a persistent, full-duplex TCP channel after a "
            "one-time HTTP upgrade.  Inspect a Python echo server and a "
            "JavaScript client, then find the four lifecycle handlers."
        ),
        labs=[
            lab(
                "find-ws-lifecycle",
                "🔌 Lab 1 · Find the WebSocket lifecycle",
                "## Goal\nGrep `onopen`/`onmessage`/`onclose`/`send`.\n\n**Commands:** `grep`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ws-cd",       f"Move into the WebSocket lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("ws-onopen",   "Find the `onopen` handler in `client.html`.",
                              expect_command=r"grep\s+.*ws\.onopen.*client\.html"),
                    challenge("ws-onmessage","Find the `onmessage` handler.",
                              expect_command=r"grep\s+.*ws\.onmessage.*client\.html"),
                    challenge("ws-onclose",  "Find the `onclose` handler.",
                              expect_command=r"grep\s+.*ws\.onclose.*client\.html"),
                    challenge("ws-send",     "Find every `.send(` call (client + server).",
                              expect_command=r"grep\s+-r\s+.*\.send\("),
                    challenge("ws-serve",    "Find the `websockets.serve(` call.",
                              expect_command=r"grep\s+.*websockets\.serve.*server\.py"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# long-polling
# ---------------------------------------------------------------------------
def gen_long_polling() -> dict:
    scratch = "/home/student/poll-lab"
    files = {
        "short_poll.js": (
            "// Short polling: every 2 seconds\n"
            "setInterval(async () => {\n"
            "    const r = await fetch('/messages?since=' + lastSeen)\n"
            "    const msgs = await r.json()\n"
            "    if (msgs.length) render(msgs)\n"
            "}, 2000)\n"
        ),
        "long_poll.js": (
            "// Long polling: server holds the request until data is ready (or 30s)\n"
            "async function poll() {\n"
            "    try {\n"
            "        const r = await fetch('/messages/wait?since=' + lastSeen, { signal: AbortSignal.timeout(30_000) })\n"
            "        const msgs = await r.json()\n"
            "        if (msgs.length) render(msgs)\n"
            "    } finally {\n"
            "        poll()   // immediately reconnect\n"
            "    }\n"
            "}\npoll()\n"
        ),
        "README.md": "# Polling drills\nTODO: compare bandwidth.\n",
    }
    return practice(
        intro=(
            "Short polling burns bandwidth by asking every N seconds; long "
            "polling holds the connection until the server has data.  Inspect "
            "both implementations side by side."
        ),
        labs=[
            lab(
                "compare-polling",
                "🔄 Lab 1 · Compare short vs long polling",
                "## Goal\nGrep both client files and identify the differences.\n\n**Commands:** `grep`, `grep -r`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("pl-cd",        f"Move into the polling lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("pl-interval", "Find the `setInterval(` in short polling.",
                              expect_command=r"grep\s+.*setInterval.*short_poll\.js"),
                    challenge("pl-wait",     "Find the `/messages/wait` endpoint in long polling.",
                              expect_command=r"grep\s+.*messages/wait.*long_poll\.js"),
                    challenge("pl-timeout",  "Find the 30s `AbortSignal.timeout(30_000)`.",
                              expect_command=r"grep\s+.*AbortSignal\.timeout.*long_poll\.js"),
                    challenge("pl-recurse",  "Find the recursive `poll()` reconnect call.",
                              expect_command=r"grep\s+.*\bpoll\(\).*long_poll\.js"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# qps-capacity
# ---------------------------------------------------------------------------
def gen_qps_capacity() -> dict:
    scratch = "/home/student/qps-lab"
    files = {
        "load.txt": (
            "## Capacity worksheet\n"
            "peak_rps      = 5000\n"
            "avg_latency_ms = 80\n"
            "cpu_per_req_ms = 12\n"
            "cores_per_box  = 4\n"
            "headroom       = 0.4   # keep 40% free\n"
        ),
        "bench.log": (
            "rps=1000 p50=20  p95=40  p99=80   ok\n"
            "rps=2000 p50=25  p95=55  p99=120  ok\n"
            "rps=4000 p50=40  p95=90  p99=180  ok\n"
            "rps=6000 p50=80  p95=250 p99=900  WARN\n"
            "rps=8000 p50=180 p95=900 p99=5000 ERROR\n"
        ),
        "README.md": "# Capacity drills\nTODO: derive box count.\n",
    }
    return practice(
        intro=(
            "QPS capacity planning means turning measured latency numbers into "
            "an answer for `how many boxes do I need?`  Inspect a load.txt "
            "worksheet and a bench.log."
        ),
        labs=[
            lab(
                "find-capacity",
                "📈 Lab 1 · Read the capacity numbers",
                "## Goal\nGrep peak RPS, latency percentiles, errors.\n\n**Commands:** `cat`, `grep`, `wc`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("qp-cd",      f"Move into the QPS lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("qp-cat",     "Print `load.txt`.", expect_command=r"^cat\s+.*load\.txt"),
                    challenge("qp-peak",    "Find the `peak_rps` line.",
                              expect_command=r"grep\s+.*peak_rps.*load\.txt"),
                    challenge("qp-p99",     "Find every `p99=` measurement in `bench.log`.",
                              expect_command=r"grep\s+.*p99=.*bench\.log"),
                    challenge("qp-errors",  "Find every WARN / ERROR row.",
                              expect_command=r"grep\s+-E\s+.*(WARN|ERROR).*bench\.log"),
                    challenge("qp-count-ok","COUNT successful (`ok`) rows.",
                              expect_command=r"grep\s+-c\s+\bok\b.*bench\.log"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# ftp
# ---------------------------------------------------------------------------
def gen_ftp() -> dict:
    scratch = "/home/student/ftp-lab"
    files = {
        "session.log": (
            "USER alice\n"
            "331 Password required\n"
            "PASS ****\n"
            "230 User logged in\n"
            "PASV\n"
            "227 Entering Passive Mode (10,0,0,5,250,123)\n"
            "RETR report.pdf\n"
            "150 Opening BINARY data connection\n"
            "226 Transfer complete\n"
            "QUIT\n"
        ),
        "vsftpd.conf": (
            "listen=YES\nlocal_enable=YES\nwrite_enable=YES\nchroot_local_user=YES\n"
            "ssl_enable=YES\npasv_min_port=40000\npasv_max_port=40100\n"
        ),
        "README.md": "# FTP drills\nTODO: switch to SFTP.\n",
    }
    return practice(
        intro=(
            "FTP separates a control channel (port 21) from data channels and "
            "supports both active and passive modes.  Inspect a real session "
            "log and a `vsftpd.conf`."
        ),
        labs=[
            lab(
                "trace-session",
                "📡 Lab 1 · Trace an FTP session",
                "## Goal\nFollow USER → PASS → PASV → RETR → QUIT.\n\n**Commands:** `cat`, `grep`, `head`, `tail`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ft-cd",       f"Move into the FTP lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("ft-cat",      "Print `session.log`.", expect_command=r"^cat\s+.*session\.log"),
                    challenge("ft-user",     "Find the `USER` command.",
                              expect_command=r"grep\s+.*\bUSER\b.*session\.log"),
                    challenge("ft-pasv",     "Find the `PASV` mode handshake.",
                              expect_command=r"grep\s+.*\bPASV\b.*session\.log"),
                    challenge("ft-retr",     "Find the `RETR` transfer line.",
                              expect_command=r"grep\s+.*\bRETR\b.*session\.log"),
                    challenge("ft-ssl-conf", "Confirm `ssl_enable=YES` is set in `vsftpd.conf`.",
                              expect_command=r"grep\s+.*ssl_enable=YES.*vsftpd\.conf"),
                    challenge("ft-pasv-range","Find the `pasv_min_port` and `pasv_max_port` range.",
                              expect_command=r"grep\s+-E\s+.*pasv_(min|max)_port.*vsftpd\.conf"),
                ],
            ),
        ],
    )


TOPIC_GENERATORS = {
    "firewalls":      gen_firewalls,
    "load-balancing": gen_load_balancing,
    "proxies":        gen_proxies,
    "rate-limiting":  gen_rate_limiting,
    "rpc":            gen_rpc,
    "websockets":     gen_websockets,
    "long-polling":   gen_long_polling,
    "qps-capacity":   gen_qps_capacity,
    "ftp":            gen_ftp,
}

