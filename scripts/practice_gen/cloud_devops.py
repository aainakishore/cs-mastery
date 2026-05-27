"""Domain-specific practice generators for the `cloud-devops/` folder.

7 topics: docker, kubernetes, cicd-pipelines, cloud-fundamentals,
error-logging, pycharm, serverless-patterns.
"""
from __future__ import annotations
from . import cwd, file_content, challenge, lab, practice


# ---------------------------------------------------------------------------
# docker
# ---------------------------------------------------------------------------
def gen_docker() -> dict:
    scratch = "/home/student/docker-lab"
    files = {
        "Dockerfile": (
            "# Multi-stage Dockerfile for a Node app\n"
            "FROM node:20-alpine AS build\n"
            "WORKDIR /app\n"
            "COPY package*.json ./\n"
            "RUN npm ci\n"
            "COPY . .\n"
            "RUN npm run build\n\n"
            "FROM node:20-alpine AS runtime\n"
            "WORKDIR /app\n"
            "COPY --from=build /app/dist ./dist\n"
            "COPY package*.json ./\n"
            "RUN npm ci --omit=dev\n"
            "EXPOSE 8080\n"
            "USER node\n"
            "HEALTHCHECK --interval=30s CMD wget -qO- http://localhost:8080/health || exit 1\n"
            "CMD [\"node\", \"dist/server.js\"]\n"
        ),
        "docker-compose.yml": (
            "version: '3'\n"
            "services:\n"
            "  api:\n"
            "    build: .\n"
            "    ports: ['8080:8080']\n"
            "    environment:\n"
            "      DB_URL: postgres://db:5432/app\n"
            "    depends_on: [db]\n"
            "  db:\n"
            "    image: postgres:16\n"
            "    volumes: ['pgdata:/var/lib/postgresql/data']\n"
            "volumes:\n"
            "  pgdata:\n"
        ),
        ".dockerignore": "node_modules\n.git\n.env\n*.log\n",
    }
    return practice(
        intro=(
            "Docker packages your app and its dependencies into a portable "
            "image.  Inspect a real multi-stage `Dockerfile`, a "
            "`docker-compose.yml` that wires an API to Postgres, and a "
            "`.dockerignore`."
        ),
        labs=[
            lab(
                "inspect-dockerfile",
                "🐳 Lab 1 · Inspect the Dockerfile",
                "## Goal\nGrep `FROM`, `WORKDIR`, `RUN`, `CMD`, `HEALTHCHECK`.\n\n**Commands:** `cat`, `grep`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("dk-cd",       f"Move into the Docker lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("dk-cat",      "Print the `Dockerfile`.", expect_command=r"^cat\s+.*Dockerfile"),
                    challenge("dk-from",     "Find every `FROM` line (`grep`).",
                              expect_command=r"grep\s+.*\bFROM\b.*Dockerfile"),
                    challenge("dk-count-from","COUNT `FROM` lines (multi-stage = >1).",
                              expect_command=r"grep\s+-c\s+\bFROM\b.*Dockerfile"),
                    challenge("dk-stage",    "Find every `AS` build-stage label.",
                              expect_command=r"grep\s+.*\bAS\s+\w+.*Dockerfile"),
                    challenge("dk-cmd",      "Find the final `CMD` instruction.",
                              expect_command=r"grep\s+.*\bCMD\b.*Dockerfile"),
                    challenge("dk-health",   "Find the `HEALTHCHECK` directive.",
                              expect_command=r"grep\s+.*HEALTHCHECK.*Dockerfile"),
                ],
            ),
            lab(
                "compose-services",
                "🧩 Lab 2 · Inspect docker-compose",
                "## Goal\nGrep services, volumes, depends_on.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("co-cat",     "Print `docker-compose.yml`.", expect_command=r"^cat\s+.*docker-compose\.yml"),
                    challenge("co-services","Find the `services:` block.",
                              expect_command=r"grep\s+.*\bservices:.*docker-compose\.yml"),
                    challenge("co-deps",    "Find the `depends_on:` line.",
                              expect_command=r"grep\s+.*depends_on.*docker-compose\.yml"),
                    challenge("co-volume",  "Find the `pgdata` volume mount.",
                              expect_command=r"grep\s+.*pgdata.*docker-compose\.yml"),
                ],
            ),
            lab(
                "add-redis",
                "➕ Lab 3 · Add a redis service",
                "## Goal\nAppend a Redis service block to `docker-compose.yml`.\n\n**Commands:** `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ad-redis","Append a `redis:` service using `image: redis:7` to `docker-compose.yml`.",
                              expect_fs=file_content(scratch + "/docker-compose.yml", r"redis:[^\n]*\n\s+image:\s+redis", flags="s")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# kubernetes
# ---------------------------------------------------------------------------
def gen_kubernetes() -> dict:
    scratch = "/home/student/k8s-lab"
    files = {
        "deployment.yml": (
            "apiVersion: apps/v1\n"
            "kind: Deployment\n"
            "metadata:\n  name: api\n"
            "spec:\n  replicas: 3\n"
            "  selector:\n    matchLabels: { app: api }\n"
            "  template:\n"
            "    metadata:\n      labels: { app: api }\n"
            "    spec:\n"
            "      containers:\n"
            "      - name: api\n"
            "        image: example/api:1.0\n"
            "        ports: [{ containerPort: 8080 }]\n"
            "        resources:\n"
            "          requests: { cpu: '100m', memory: '128Mi' }\n"
            "          limits:   { cpu: '500m', memory: '512Mi' }\n"
            "        readinessProbe:\n"
            "          httpGet: { path: /health, port: 8080 }\n"
        ),
        "service.yml": (
            "apiVersion: v1\nkind: Service\n"
            "metadata: { name: api }\n"
            "spec:\n"
            "  selector: { app: api }\n"
            "  ports: [{ port: 80, targetPort: 8080 }]\n"
            "  type: ClusterIP\n"
        ),
        "configmap.yml": (
            "apiVersion: v1\nkind: ConfigMap\n"
            "metadata: { name: api-config }\n"
            "data:\n  LOG_LEVEL: info\n  FEATURE_FLAG: 'true'\n"
        ),
    }
    return practice(
        intro=(
            "Kubernetes resources are YAML manifests: `Deployment`, `Service`, "
            "`ConfigMap`.  Inspect three real manifests; find replicas, "
            "labels, requests/limits, and probes."
        ),
        labs=[
            lab(
                "inspect-manifests",
                "☸️ Lab 1 · Inspect K8s manifests",
                "## Goal\nGrep `kind:`, `replicas:`, labels, resources.\n\n**Commands:** `cat`, `grep`, `grep -r`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("k-cd",       f"Move into the K8s lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("k-kind",     "Find every `kind:` declaration (recursive).",
                              expect_command=r"grep\s+-r\s+.*\bkind:"),
                    challenge("k-replicas", "Find the `replicas:` line.",
                              expect_command=r"grep\s+.*replicas:.*deployment\.yml"),
                    challenge("k-resources","Find the `resources:` block in deployment.",
                              expect_command=r"grep\s+.*resources:.*deployment\.yml"),
                    challenge("k-probe",    "Find the `readinessProbe` definition.",
                              expect_command=r"grep\s+.*readinessProbe.*deployment\.yml"),
                    challenge("k-svc-type", "Find the `ClusterIP` service type.",
                              expect_command=r"grep\s+.*ClusterIP.*service\.yml"),
                ],
            ),
            lab(
                "scale-up",
                "📈 Lab 2 · Scale up the deployment",
                "## Goal\nUse `sed` to set replicas from 3 to 5.\n\n**Commands:** `sed`, `cat`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("su-sed","Use `sed` to change `replicas: 3` to `replicas: 5` in `deployment.yml`.",
                              expect_command=r"sed\s+(-i[^\s]*\s+)?(-e\s+)?[\"']?s/replicas:\s*3/replicas:\s*5"),
                    challenge("su-add","Confirm `replicas: 5` is present after a manual append.",
                              expect_fs=file_content(scratch + "/deployment.yml", r"replicas:\s*5", flags="s")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# cicd-pipelines
# ---------------------------------------------------------------------------
def gen_cicd_pipelines() -> dict:
    scratch = "/home/student/cicd-lab"
    files = {
        ".github/workflows/ci.yml": (
            "name: CI\n"
            "on: [push, pull_request]\n"
            "jobs:\n"
            "  build:\n"
            "    runs-on: ubuntu-latest\n"
            "    steps:\n"
            "      - uses: actions/checkout@v4\n"
            "      - uses: actions/setup-node@v4\n"
            "        with: { node-version: 20 }\n"
            "      - run: npm ci\n"
            "      - run: npm test\n"
            "      - run: npm run build\n"
            "  deploy:\n"
            "    needs: build\n"
            "    if: github.ref == 'refs/heads/main'\n"
            "    runs-on: ubuntu-latest\n"
            "    steps:\n"
            "      - run: ./deploy.sh\n"
            "        env: { TOKEN: ${{ secrets.DEPLOY_TOKEN }} }\n"
        ),
        "gitlab-ci.yml": (
            "stages: [build, test, deploy]\n"
            "build:\n  stage: build\n  script: npm ci && npm run build\n"
            "test:\n  stage: test\n  script: npm test\n"
            "deploy:\n  stage: deploy\n  only: [main]\n  script: ./deploy.sh\n"
        ),
    }
    return practice(
        intro=(
            "CI/CD pipelines run tests and ship code on every push.  Inspect "
            "a GitHub Actions workflow and a GitLab CI config; find the "
            "stages, secrets, and branch guards."
        ),
        labs=[
            lab(
                "inspect-workflow",
                "🚦 Lab 1 · Inspect the GitHub workflow",
                "## Goal\nGrep `on:`, `jobs:`, `runs-on`, `secrets`.\n\n**Commands:** `cat`, `grep`, `grep -r`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ci-cd",       f"Move into the CI/CD lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("ci-cat",      "Print the workflow file.",
                              expect_command=r"^cat\s+.*ci\.yml"),
                    challenge("ci-on",       "Find the `on:` triggers.",
                              expect_command=r"grep\s+.*\bon:.*ci\.yml"),
                    challenge("ci-jobs",     "Find every job definition (`jobs:` plus the names).",
                              expect_command=r"grep\s+-E\s+.*(jobs:|\s+build:|\s+deploy:).*ci\.yml"),
                    challenge("ci-secrets",  "Find the `secrets.DEPLOY_TOKEN` reference.",
                              expect_command=r"grep\s+.*secrets\.DEPLOY_TOKEN.*ci\.yml"),
                    challenge("ci-needs",    "Find the `needs:` dependency.",
                              expect_command=r"grep\s+.*\bneeds:.*ci\.yml"),
                    challenge("ci-stages",   "Find the GitLab `stages:` list.",
                              expect_command=r"grep\s+.*stages:.*gitlab-ci\.yml"),
                ],
            ),
            lab(
                "add-lint-step",
                "➕ Lab 2 · Add a lint step",
                "## Goal\nAppend a `npm run lint` step in the build job.\n\n**Commands:** `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("al-lint","Append a `      - run: npm run lint` line to `.github/workflows/ci.yml`.",
                              expect_fs=file_content(scratch + "/.github/workflows/ci.yml", r"-\s*run:\s*npm\s+run\s+lint")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# cloud-fundamentals
# ---------------------------------------------------------------------------
def gen_cloud_fundamentals() -> dict:
    scratch = "/home/student/cloud-lab"
    files = {
        "regions.txt": (
            "us-east-1     N. Virginia       (default for many services)\n"
            "us-west-2     Oregon\n"
            "eu-west-1     Ireland\n"
            "ap-south-1    Mumbai\n"
            "# multi-AZ deployments use letters: us-east-1a, us-east-1b, us-east-1c\n"
        ),
        "shared-responsibility.md": (
            "# Shared responsibility model\n"
            "- Cloud provider: physical hardware, networking, hypervisor.\n"
            "- Customer: OS patching, app code, IAM policies, data encryption.\n"
            "TODO: review for each service.\n"
        ),
        "pricing.csv": (
            "service,price_per_unit,unit\n"
            "ec2_t3_micro,0.0104,hour\n"
            "s3_standard,0.023,gb-month\n"
            "lambda,0.00001667,gb-second\n"
            "dynamodb_ondemand,1.25,million-reads\n"
        ),
    }
    return practice(
        intro=(
            "Cloud fundamentals: regions, availability zones, the shared "
            "responsibility model, and pricing units.  Inspect three reference "
            "files."
        ),
        labs=[
            lab(
                "inspect-cloud-refs",
                "☁️ Lab 1 · Inspect cloud references",
                "## Goal\nGrep regions, AZs, and pricing.\n\n**Commands:** `cat`, `grep`, `wc`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("cf-cd",       f"Move into the cloud lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("cf-cat",      "Print `regions.txt`.", expect_command=r"^cat\s+.*regions\.txt"),
                    challenge("cf-grep-us",  "Find every `us-` region.",
                              expect_command=r"grep\s+.*\bus-.*regions\.txt"),
                    challenge("cf-grep-az",  "Find the AZ note (`a, us-east-1b, us-east-1c`).",
                              expect_command=r"grep\s+.*multi-AZ.*regions\.txt"),
                    challenge("cf-price-s3", "Find S3 pricing in `pricing.csv`.",
                              expect_command=r"grep\s+.*\bs3_standard\b.*pricing\.csv"),
                    challenge("cf-cust",     "Find the customer-owned line in shared-responsibility.",
                              expect_command=r"grep\s+.*\bCustomer:.*shared-responsibility\.md"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# error-logging
# ---------------------------------------------------------------------------
def gen_error_logging() -> dict:
    scratch = "/home/student/obs-lab"
    files = {
        "app.log": (
            "2026-01-15T10:00:01 INFO  app started pid=4521\n"
            "2026-01-15T10:00:05 INFO  request=GET /users 200 12ms\n"
            "2026-01-15T10:00:07 WARN  slow query=/users took=520ms\n"
            "2026-01-15T10:00:09 ERROR db connection refused: connection refused\n"
            "2026-01-15T10:00:10 ERROR retry 1/3 failed\n"
            "2026-01-15T10:00:12 ERROR retry 2/3 failed\n"
            "2026-01-15T10:00:14 INFO  db connection restored\n"
        ),
        "logger.py": (
            "import logging\n"
            "logging.basicConfig(format='%(asctime)s %(levelname)s %(message)s', level=logging.INFO)\n"
            "log = logging.getLogger('app')\n"
            "log.info('startup ok')\n"
            "log.warning('disk 80%')\n"
            "log.error('oops')\n"
        ),
        "alerts.yml": (
            "- name: HighErrorRate\n"
            "  expr: rate(http_errors_total[5m]) > 5\n"
            "  severity: page\n"
            "- name: SlowRequests\n"
            "  expr: histogram_quantile(0.95, http_latency_ms) > 500\n"
            "  severity: ticket\n"
        ),
    }
    return practice(
        intro=(
            "Production-grade logging uses leveled messages (INFO/WARN/ERROR), "
            "structured fields, and alert rules.  Inspect a real `app.log`, the "
            "Python logger config, and Prometheus-style alerts."
        ),
        labs=[
            lab(
                "find-errors",
                "🚨 Lab 1 · Find errors & warnings",
                "## Goal\nGrep ERROR/WARN/INFO levels.\n\n**Commands:** `grep`, `grep -c`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("el-cd",       f"Move into the observability lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("el-errors",   "Find every ERROR line in `app.log`.",
                              expect_command=r"grep\s+.*\bERROR\b.*app\.log"),
                    challenge("el-warn",     "Find every WARN line.",
                              expect_command=r"grep\s+.*\bWARN\b.*app\.log"),
                    challenge("el-count",    "COUNT ERROR lines (`grep -c`).",
                              expect_command=r"grep\s+-c\s+\bERROR\b.*app\.log"),
                    challenge("el-retries",  "Find every `retry` attempt.",
                              expect_command=r"grep\s+.*\bretry\b.*app\.log"),
                    challenge("el-alert",    "Find the `HighErrorRate` alert in `alerts.yml`.",
                              expect_command=r"grep\s+.*HighErrorRate.*alerts\.yml"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# pycharm
# ---------------------------------------------------------------------------
def gen_pycharm() -> dict:
    scratch = "/home/student/py-project"
    files = {
        "app.py": (
            "def add(a, b):\n    return a + b\n\n"
            "def main():\n    print(add(2, 3))\n\n"
            "if __name__ == '__main__':\n    main()\n"
            "# TODO: refactor with type hints\n"
        ),
        ".idea/runConfigurations/main.xml": (
            "<configuration name='main' type='PythonConfigurationType'>\n"
            "  <option name='SCRIPT_NAME' value='$PROJECT_DIR$/app.py' />\n"
            "  <option name='PARAMETERS' value='' />\n"
            "  <module name='py-project' />\n"
            "</configuration>\n"
        ),
        ".pycharm-shortcuts.md": (
            "# Useful PyCharm shortcuts (mac)\n"
            "- ⌘O      Find class\n"
            "- ⌘⇧F    Find in files\n"
            "- ⌥↩     Quick-fix / show intentions\n"
            "- ⌘⇧A    Find action\n"
            "- ⌃R      Run current config\n"
            "TODO: print this and pin to monitor\n"
        ),
    }
    return practice(
        intro=(
            "PyCharm projects keep run configurations in `.idea/` XML files.  "
            "Inspect a tiny project layout and find shortcuts, run configs, and "
            "TODO markers."
        ),
        labs=[
            lab(
                "find-project-files",
                "🧰 Lab 1 · Find PyCharm project files",
                "## Goal\nGrep run configs, shortcuts, TODOs.\n\n**Commands:** `find`, `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("pc-cd",       f"Move into the PyCharm project at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("pc-find-idea","Find every file under `.idea/`.",
                              expect_command=r"find\s+.*\.idea"),
                    challenge("pc-config",   "Find the `<configuration` opening tag.",
                              expect_command=r"grep\s+-r\s+.*<configuration"),
                    challenge("pc-script",   "Find the `SCRIPT_NAME` option (`grep -r`).",
                              expect_command=r"grep\s+-r\s+.*SCRIPT_NAME"),
                    challenge("pc-todo",     "Find every TODO across the project (`grep -r TODO`).",
                              expect_command=r"grep\s+-r\s+TODO"),
                    challenge("pc-shortcuts","Find every shortcut starting with `⌘` (case-insensitive).",
                              expect_command=r"grep\s+.*⌘.*\.pycharm-shortcuts\.md"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# serverless-patterns
# ---------------------------------------------------------------------------
def gen_serverless_patterns() -> dict:
    scratch = "/home/student/sls-lab"
    files = {
        "serverless.yml": (
            "service: image-resizer\n"
            "provider:\n  name: aws\n  runtime: python3.11\n  region: us-east-1\n"
            "functions:\n"
            "  resize:\n"
            "    handler: handler.resize\n"
            "    timeout: 30\n"
            "    memorySize: 512\n"
            "    events:\n"
            "      - s3:\n"
            "          bucket: uploads\n"
            "          event: s3:ObjectCreated:*\n"
            "  thumbnail:\n"
            "    handler: handler.thumbnail\n"
            "    events:\n"
            "      - httpApi: 'POST /thumb'\n"
        ),
        "handler.py": (
            "import json\n\n"
            "def resize(event, context):\n"
            "    for record in event.get('Records', []):\n"
            "        bucket = record['s3']['bucket']['name']\n"
            "        key    = record['s3']['object']['key']\n"
            "        print(f'resizing s3://{bucket}/{key}')\n"
            "    return {'statusCode': 200}\n\n"
            "def thumbnail(event, context):\n"
            "    body = json.loads(event.get('body', '{}'))\n"
            "    return {'statusCode': 200, 'body': json.dumps({'thumb': body.get('url')})}\n"
        ),
    }
    return practice(
        intro=(
            "Serverless apps are functions wired to triggers (HTTP, S3, queues). "
            "Inspect a real `serverless.yml` with an S3-triggered resize "
            "Lambda and an HTTP-triggered thumbnail Lambda."
        ),
        labs=[
            lab(
                "inspect-functions",
                "λ Lab 1 · Inspect the function definitions",
                "## Goal\nGrep functions, events, handlers.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("sl-cd",       f"Move into the serverless lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("sl-cat",      "Print `serverless.yml`.", expect_command=r"^cat\s+.*serverless\.yml"),
                    challenge("sl-functions","Find the `functions:` section.",
                              expect_command=r"grep\s+.*\bfunctions:.*serverless\.yml"),
                    challenge("sl-handler",  "Find every `handler:` line.",
                              expect_command=r"grep\s+.*handler:.*serverless\.yml"),
                    challenge("sl-events",   "Find every `events:` block.",
                              expect_command=r"grep\s+.*events:.*serverless\.yml"),
                    challenge("sl-s3",       "Find the `s3:` trigger.",
                              expect_command=r"grep\s+.*\bs3:.*serverless\.yml"),
                    challenge("sl-http",     "Find the `httpApi:` trigger.",
                              expect_command=r"grep\s+.*httpApi:.*serverless\.yml"),
                    challenge("sl-handler-py","Find the Python `def resize(` handler in `handler.py`.",
                              expect_command=r"grep\s+.*def\s+resize.*handler\.py"),
                ],
            ),
        ],
    )


TOPIC_GENERATORS = {
    "docker":              gen_docker,
    "kubernetes":          gen_kubernetes,
    "cicd-pipelines":      gen_cicd_pipelines,
    "cloud-fundamentals":  gen_cloud_fundamentals,
    "error-logging":       gen_error_logging,
    "pycharm":             gen_pycharm,
    "serverless-patterns": gen_serverless_patterns,
}

