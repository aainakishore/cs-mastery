# Local Java judge

Start Docker Desktop on your Mac. From the repository root:

```sh
docker pull eclipse-temurin:21-jdk
python3 judge/server.py
```

Keep the terminal running while studying. Open the daily problem and choose **Insert method stub**, implement the method, then **Run Java tests**. Stop the judge with Ctrl+C. If GitHub Pages cannot reach localhost due to browser permissions or mixed-content/local-network policies, use a local frontend:

```sh
npm ci --legacy-peer-deps
npm run dev -- --host localhost --port 5173 --strictPort
```

Open http://localhost:5173/cs-mastery/. iPhone has no local Docker runtime; use external LeetCode for daily DSA or record an engineering draft and run it on your Mac later. Drafts are device-local, not automatically synchronized. Do not expose this server to your LAN or the public internet.

The eight daily Java problems, six production component assignments and four interview DSA problems have fixed server-side tests, including edge cases. Additional cases are not displayed in full in the UI; they are **not secret** because this repository is public. No external service receives code. Compilation and execution occur in fresh containers per case with network disabled, read-only root filesystem, restricted capabilities, non-root user, limited memory/CPU/PIDs, output and wall-time limits. Docker isolation is defense in depth, not a hardened multi-tenant security boundary. Only run your own trusted practice code. Docker/JDK startup time counts toward the limit; the JDK image is a mutable tag, not digest pinned.

The loopback server validates origin and host, but it is not an authentication system. The allowed GitHub Pages origin includes other pages on the same account. Do not leave it running unnecessarily. Tests compare observable output; they do not prove complexity, independence, or resistance to deliberately adversarial submissions. Legacy source-pattern labs no longer execute arbitrary browser JS or grant new completion credit; Python execution and a migration of those labs are future work.

Run backend unit tests with `cd judge && python3 -m unittest test_server.py`; Docker integration tests with `python3 -m unittest test_docker.py`. PR validation runs frontend unit tests, build, backend tests and Docker smoke tests. Required branch protection must be configured separately.
