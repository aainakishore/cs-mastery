#!/usr/bin/env python3
"""
upgrade_topics.py  —  2026-05-28

For every topic that the quality audit flags this script:
  1. Replaces the last 4-6 MCQ questions in MCQ-ONLY sets with advanced types
     (fillBlank, codeOutput, order, match, multi) that test application not recall.
  2. Adds or replaces thin/TODO project briefs and checklists.
  3. Expands thin guides (<5000 ch) with richer sections.
  4. Adds more flashcards to topics with < 8.

All changes are idempotent (will not double-patch if already upgraded).
"""

import json
from pathlib import Path

ROOT = Path('/Users/eptr6dj/IdeaProjects/master-cs/cs-mastery/src/content/topics')


# ─────────────────────────────────────────────────────────────────────────────
#  QUESTION UPGRADES  (replace last few MCQs with richer types)
# ─────────────────────────────────────────────────────────────────────────────
# Each entry: list of question dicts to APPEND (or replace last N mcqs with)
QUESTION_UPGRADES: dict[str, list[dict]] = {

    "ai/llm-ops.json": [
        {"id":"llmops-q21","type":"order","prompt":"Put these LLMOps pipeline stages in the correct order:",
         "items":["Ship to production","Define eval harness with test cases","Fine-tune or prompt-engineer the model","Monitor p99 latency and hallucination rate in prod","Baseline the model on the eval harness"],
         "correctOrder":[1,4,2,0,3],
         "explanation":"Define evals first so you have an objective; baseline to know where you start; iterate model; deploy; then monitor live.","tags":["cicd","evals"]},
        {"id":"llmops-q22","type":"fillBlank","prompt":"The metric that measures how many true nearest neighbours appear in the top-k ANN results is called ___.","accepted":["recall@k","recall at k","recall"],"explanation":"recall@k measures retrieval quality; target > 0.9 in production RAG systems.","tags":["ragas","statistics"]},
        {"id":"llmops-q23","type":"match","prompt":"Match each LLMOps concern to its tool or technique:",
         "left":["Token budget tracking","Output validation","Prompt regression testing","Cost per query monitoring"],
         "right":["Eval harness with golden dataset","LangSmith / OpenTelemetry cost spans","JSON schema enforcement","Context-window allocation strategy"],
         "pairs":[[0,3],[1,2],[2,0],[3,1]],"explanation":"Each concern has a specific mitigation: token budgets managed via allocation strategy, validation via schema, regression via evals, cost via tracing.","tags":["allocation","evals","statistics"]},
        {"id":"llmops-q24","type":"multi","prompt":"Which of these are valid LLMOps practices? (Select all that apply)",
         "choices":["Run evals before every model version change","Store raw PII in prompt logs for debugging","Use tail-based sampling to capture slow/error traces","Gate prod deployments on eval benchmark thresholds","Share one IAM role across all Lambda functions"],
         "answerIndexes":[0,2,3],"explanation":"Running evals, tail-sampling traces, and gating deployments are best practices. Storing PII in logs is a compliance violation; sharing IAM roles is a security risk.","tags":["compliance","cicd","evals"]},
        {"id":"llmops-q25","type":"codeOutput","prompt":"What does this OpenTelemetry span record?",
         "code":"with tracer.start_as_current_span('llm.call') as span:\n    span.set_attribute('llm.tokens.prompt', 512)\n    span.set_attribute('llm.tokens.completion', 128)\n    span.set_attribute('llm.cost_usd', 0.0032)","choices":["An HTTP request span","An LLM call span with token counts and cost","A database query span","A background task span"],"answerIndex":1,"explanation":"The span name 'llm.call' and attributes (prompt tokens, completion tokens, cost_usd) record a single LLM inference call for cost and usage tracking.","tags":["statistics","cicd"]},
    ],

    "ai/prompt-engineering-advanced.json": [
        {"id":"pea-q21","type":"order","prompt":"Order the steps of a ReAct (Reason + Act) agent loop:",
         "items":["Observe the tool output","Think about what action is needed","Return final answer to user","Execute the chosen tool"],
         "correctOrder":[1,3,0,2],"explanation":"ReAct: Thought → Action → Observation → repeat until the answer is ready.","tags":["techniques"]},
        {"id":"pea-q22","type":"fillBlank","prompt":"HyDE improves retrieval by generating a ___ answer first and using its embedding as the search vector.","accepted":["hypothetical","hypothetical document","synthetic"],"explanation":"HyDE (Hypothetical Document Embeddings) generates a plausible answer, embeds it, and uses that vector to retrieve real documents.","tags":["hyde","retrieval"]},
        {"id":"pea-q23","type":"match","prompt":"Match each advanced technique to its primary purpose:",
         "left":["Chain-of-thought","Self-consistency","Tree-of-thought","Few-shot prompting"],
         "right":["Majority-vote across N independent reasoning chains","Branch and evaluate multiple reasoning paths","Show example input-output pairs before the task","Step-by-step intermediate reasoning"],
         "pairs":[[0,3],[1,0],[2,1],[3,2]],"explanation":"CoT=step-by-step; self-consistency=majority vote; ToT=branching paths; few-shot=examples.","tags":["techniques","reliability"]},
        {"id":"pea-q24","type":"multi","prompt":"Which techniques specifically help with retrieval quality in RAG systems? (Select all that apply)",
         "choices":["HyDE","Self-consistency voting","Query expansion","Reranking retrieved chunks","Temperature=0 for determinism"],
         "answerIndexes":[0,2,3],"explanation":"HyDE, query expansion, and reranking all improve retrieval. Self-consistency and temperature affect generation quality, not retrieval.","tags":["hyde","retrieval"]},
        {"id":"pea-q25","type":"codeOutput","prompt":"What is the output structure of a self-consistency prompt strategy?",
         "code":"responses = [chain_of_thought(prompt) for _ in range(5)]\nfinal = majority_vote([extract_answer(r) for r in responses])","choices":["The longest response","The first response","The most common answer across 5 independent reasoning chains","A random response"],"answerIndex":2,"explanation":"Self-consistency samples N independent CoT chains and takes the majority-vote answer, which is more reliable than a single sample.","tags":["techniques","reliability"]},
    ],

    "aws/aws-mastery.json": [
        {"id":"awsm-q21","type":"order","prompt":"Order the steps to implement a multi-region active-active architecture on AWS:",
         "items":["Configure Route 53 latency-based routing","Deploy the app stack in two regions","Set up DynamoDB Global Tables for data sync","Test failover by removing one region's health check"],
         "correctOrder":[1,2,0,3],"explanation":"Deploy both stacks first, then sync data with Global Tables, route with R53 latency policy, and validate failover.","tags":["reliability","networking"]},
        {"id":"awsm-q22","type":"fillBlank","prompt":"To roll back a failed CloudFormation stack update automatically, the stack's ___ must be enabled.","accepted":["rollback","automatic rollback","rollback on failure","rollback triggers"],"explanation":"CloudFormation rollback (enabled by default) reverts the stack to its last stable state when CREATE or UPDATE fails.","tags":["rollback"]},
        {"id":"awsm-q23","type":"match","prompt":"Match each AWS service to its connectivity pattern:",
         "left":["VPC Peering","Transit Gateway","PrivateLink","Global Accelerator"],
         "right":["Expose a service privately without routing to the internet","Anycast routing to nearest AWS edge PoP","Hub-and-spoke for many VPCs","Direct point-to-point VPC link"],
         "pairs":[[0,3],[1,2],[2,0],[3,1]],"explanation":"Peering=direct link; TGW=hub-and-spoke; PrivateLink=private service exposure; GA=anycast edge routing.","tags":["networking","reliability"]},
        {"id":"awsm-q24","type":"multi","prompt":"Which services are part of an AWS event-driven architecture? (Select all that apply)",
         "choices":["EventBridge","Step Functions","S3 Glacier","SNS","IAM Roles"],
         "answerIndexes":[0,1,3],"explanation":"EventBridge (event bus), Step Functions (orchestration), and SNS (pub/sub) are core event-driven services. S3 Glacier is archival storage; IAM Roles are permissions.","tags":["networking","reliability"]},
        {"id":"awsm-q25","type":"codeOutput","prompt":"What does this Step Functions state machine excerpt define?",
         "code":"{\n  \"States\": {\n    \"ValidateOrder\": {\n      \"Type\": \"Task\",\n      \"Resource\": \"arn:aws:lambda:...:ValidateOrderFn\",\n      \"Next\": \"ProcessPayment\"\n    },\n    \"ProcessPayment\": {\n      \"Type\": \"Task\",\n      \"Resource\": \"arn:aws:lambda:...:PaymentFn\",\n      \"End\": true\n    }\n  }\n}","choices":["A parallel execution of two Lambdas","A sequential two-step workflow: validate then pay","A choice state that conditionally routes","An error-handling retry loop"],"answerIndex":1,"explanation":"ValidateOrder transitions to ProcessPayment via 'Next'; ProcessPayment sets 'End: true' — a sequential two-Lambda workflow.","tags":["rollback","networking"]},
    ],

    "aws/aws-sqs.json": [
        {"id":"sqs-q21","type":"order","prompt":"Order the steps for a reliable SQS consumer with DLQ:",
         "items":["Set maxReceiveCount on the source queue","Delete the message after successful processing","Receive message with long-poll (WaitTimeSeconds=20)","Move failed messages to DLQ after maxReceiveCount attempts"],
         "correctOrder":[0,2,1,3],"explanation":"Configure DLQ first, then long-poll to receive, process and delete on success; SQS auto-moves to DLQ after max retries.","tags":["configuration","idempotency"]},
        {"id":"sqs-q22","type":"fillBlank","prompt":"To prevent a consumer from processing the same SQS message twice, the handler must be ___.","accepted":["idempotent","idempotent handler","idempotency"],"explanation":"SQS is at-least-once; consumers must be idempotent because the same message can appear more than once.","tags":["idempotency"]},
        {"id":"sqs-q23","type":"match","prompt":"Match each SQS queue type to its main use case:",
         "left":["Standard queue","FIFO queue","DLQ (Dead Letter Queue)","Visibility timeout"],
         "right":["Inspect messages that failed processing N times","Hide a message from other consumers while it's being processed","Exactly-once ordered processing","Maximum throughput, at-least-once delivery"],
         "pairs":[[0,3],[1,2],[2,0],[3,1]],"explanation":"Standard=high-throughput; FIFO=ordered+dedup; DLQ=failed messages; visibility timeout=processing lease.","tags":["configuration","scaling"]},
        {"id":"sqs-q24","type":"multi","prompt":"Which CloudWatch metrics should you alarm on for SQS health? (Select all that apply)",
         "choices":["ApproximateNumberOfMessagesVisible","NumberOfMessagesSent","ApproximateAgeOfOldestMessage","CPUUtilization","DynamoDB ReadCapacityUnits"],
         "answerIndexes":[0,1,2],"explanation":"Queue depth, send rate, and oldest-message age all indicate SQS health. CPU and DynamoDB metrics are unrelated to SQS.","tags":["cloudwatch","monitoring"]},
        {"id":"sqs-q25","type":"codeOutput","prompt":"What behaviour does this SQS consumer configuration produce?",
         "code":"response = sqs.receive_message(\n    QueueUrl=QUEUE_URL,\n    MaxNumberOfMessages=10,\n    WaitTimeSeconds=20,\n    VisibilityTimeout=90\n)","choices":["Short-poll that returns immediately","Long-poll that waits up to 20s, hides messages for 90s","Deletes messages automatically after 20s","Sends batch of 10 messages to the queue"],"answerIndex":1,"explanation":"WaitTimeSeconds=20 enables long-polling; VisibilityTimeout=90 hides each received message for 90s while the consumer processes it.","tags":["configuration","decoupling"]},
    ],

    "cloud-devops/error-logging.json": [
        {"id":"errlog-q21","type":"order","prompt":"Order this incident response process:",
         "items":["Write post-mortem with root cause and action items","Alert fires on p99 latency spike","Grep logs for ERROR and correlate with deploy timeline","Roll back or hotfix the offending change"],
         "correctOrder":[1,2,3,0],"explanation":"Alert triggers investigation; log correlation identifies the cause; fix is applied; post-mortem documents the learning.","tags":["percentiles"]},
        {"id":"errlog-q22","type":"fillBlank","prompt":"The metric that captures the worst-case 1% of request latencies is called ___.","accepted":["p99","p99 latency","99th percentile"],"explanation":"p99 = the value below which 99% of observations fall; it represents a slow-tail user experience that averages hide.","tags":["percentiles"]},
        {"id":"errlog-q23","type":"match","prompt":"Match each log level to its correct use:",
         "left":["DEBUG","INFO","WARN","ERROR"],
         "right":["Expected but notable event that may need attention","Actionable problem that needs investigation","Verbose detail for developer troubleshooting","Normal operation event (request received, task completed)"],
         "pairs":[[0,2],[1,3],[2,0],[3,1]],"explanation":"DEBUG=developer detail; INFO=normal events; WARN=notable but not broken; ERROR=actionable failure.","tags":["percentiles"]},
        {"id":"errlog-q24","type":"multi","prompt":"Which fields are essential in every production log line? (Select all that apply)",
         "choices":["Timestamp","Severity level","Request/trace ID","Raw database passwords","User's full name"],
         "answerIndexes":[0,1,2],"explanation":"Timestamp, severity, and a correlation ID are the minimum for useful log analysis. Passwords and PII must never be logged.","tags":["percentiles"]},
        {"id":"errlog-q25","type":"codeOutput","prompt":"What does this Prometheus alert rule detect?",
         "code":"alert: HighErrorRate\nexpr: rate(http_requests_total{status=~\"5..\"}[5m]) /\n      rate(http_requests_total[5m]) > 0.05\nfor: 2m","choices":["More than 5 errors per second","5xx error rate above 5% sustained for 2 minutes","p99 latency above 500ms","Queue depth above 5 messages"],"answerIndex":1,"explanation":"The expression divides 5xx request rate by total request rate; the alert fires when that ratio exceeds 0.05 (5%) for 2 consecutive minutes.","tags":["percentiles"]},
    ],

    "cloud-devops/pycharm.json": [
        {"id":"pycharm-q21","type":"order","prompt":"Order these PyCharm debugging steps to find a NullPointerError:",
         "items":["Step-over to the next line","Set a breakpoint on the suspicious line","Inspect the variable value in the debugger panel","Run the program in Debug mode"],
         "correctOrder":[1,3,0,2],"explanation":"Set breakpoint → debug → step through → inspect values.","tags":["readability"]},
        {"id":"pycharm-q22","type":"fillBlank","prompt":"The PyCharm shortcut to run the current file is ___ (macOS).","accepted":["ctrl+r","control+r","⌃R","ctrl r"],"explanation":"Ctrl+R (macOS) or Shift+F10 (Windows/Linux) runs the currently selected run configuration.","tags":["readability"]},
        {"id":"pycharm-q23","type":"match","prompt":"Match each PyCharm action to its shortcut (macOS):",
         "left":["Reformat code","Find in files","Go to definition","Run tests"],
         "right":["Cmd+Shift+F","Cmd+B","Cmd+Alt+L","Ctrl+Shift+R"],
         "pairs":[[0,2],[1,0],[2,1],[3,3]],"explanation":"Cmd+Alt+L reformats; Cmd+Shift+F finds in files; Cmd+B goes to definition; Ctrl+Shift+R runs tests.","tags":["readability"]},
        {"id":"pycharm-q24","type":"multi","prompt":"Which PyCharm features directly improve code quality? (Select all that apply)",
         "choices":["Auto-format on save (Black integration)","Inline type-error squiggles","Git blame in the gutter","Random code colour themes","Automatic semicolons"],
         "answerIndexes":[0,1,2],"explanation":"Auto-format, type checking, and git blame all improve quality and developer awareness. Colour themes and auto-semicolons don't affect quality.","tags":["readability"]},
        {"id":"pycharm-q25","type":"codeOutput","prompt":"PyCharm shows a yellow squiggle under this line. What is the likely warning?",
         "code":"def greet(name):\n    return 'Hello ' + name\n\ngreet(42)","choices":["Syntax error: missing colon","Type warning: int passed where str expected","Import error: name not defined","Runtime error: addition failed"],"answerIndex":1,"explanation":"PyCharm's type checker infers `name` should be str from the `+` string concatenation; passing `42` (int) triggers a type warning.","tags":["readability"]},
    ],

    "foundations/relational-databases.json": [
        {"id":"rdb-q21","type":"order","prompt":"Order these normalisation steps from 1NF to 3NF:",
         "items":["Remove transitive dependencies (non-key → non-key)","Ensure atomic values in every column","Remove partial key dependencies in composite-key tables"],
         "correctOrder":[1,2,0],"explanation":"1NF = atomic values; 2NF = no partial key dependencies; 3NF = no transitive dependencies.","tags":["design"]},
        {"id":"rdb-q22","type":"fillBlank","prompt":"The SQL clause that filters rows AFTER grouping (unlike WHERE which filters before) is ___.","accepted":["having","HAVING","HAVING clause"],"explanation":"HAVING filters aggregated results; WHERE filters individual rows before aggregation.","tags":["basics"]},
        {"id":"rdb-q23","type":"match","prompt":"Match each SQL keyword to its function:",
         "left":["INNER JOIN","LEFT JOIN","GROUP BY","ORDER BY"],
         "right":["Sort result rows by one or more columns","Return only rows with matches in both tables","Collapse rows into groups for aggregation","Return all left rows, nulls for missing right rows"],
         "pairs":[[0,1],[1,3],[2,2],[3,0]],"explanation":"INNER JOIN=matching rows only; LEFT JOIN=all left + nulls; GROUP BY=aggregate groups; ORDER BY=sort.","tags":["basics","readability"]},
        {"id":"rdb-q24","type":"multi","prompt":"Which of these are symptoms of a missing index? (Select all that apply)",
         "choices":["Sequential scan (Seq Scan) in EXPLAIN output","Query time increases linearly with row count","Low CPU utilisation during query","High disk I/O during query","Rows Removed by Filter is very high in EXPLAIN"],
         "answerIndexes":[0,1,3,4],"explanation":"Missing indexes cause full table scans (Seq Scan), O(n) query time, high disk I/O, and filtering many rows. CPU is not the bottleneck in I/O-bound scans.","tags":["design","vacuum"]},
        {"id":"rdb-q25","type":"codeOutput","prompt":"What does RETURNING do in this query?",
         "code":"INSERT INTO orders (user_id, total)\nVALUES (42, 99.99)\nRETURNING id, created_at;","choices":["Updates the row after inserting","Deletes the inserted row","Returns the generated id and created_at without a separate SELECT","Rolls back the transaction"],"answerIndex":2,"explanation":"RETURNING (PostgreSQL/SQLite) returns columns from the inserted row in the same round-trip, useful for capturing auto-generated IDs.","tags":["returning","basics"]},
    ],

    "finance/fin-macroeconomics.json": [
        {"id":"macro-q21","type":"order","prompt":"Order these economic cycle phases from contraction to expansion:",
         "items":["Recovery (growth resumes, unemployment falls)","Peak (max output, inflation risk)","Recession (two quarters negative GDP growth)","Trough (lowest point, stimulus applied)"],
         "correctOrder":[2,3,0,1],"explanation":"Business cycle: expansion→peak→recession/contraction→trough→recovery→expansion.","tags":["fundamentals"]},
        {"id":"macro-q22","type":"fillBlank","prompt":"The interest rate at which central banks lend to commercial banks overnight is called the ___ rate.","accepted":["policy","overnight","federal funds","base","repo","benchmark"],"explanation":"The policy/repo/federal funds rate is the primary lever central banks use to control inflation and economic growth.","tags":["fundamentals"]},
        {"id":"macro-q23","type":"match","prompt":"Match each economic indicator to what it measures:",
         "left":["CPI","PMI","Yield curve","GDP"],
         "right":["Total market value of goods and services produced","Business activity and new orders survey","Price changes of a basket of consumer goods","Relationship between short and long-term bond yields"],
         "pairs":[[0,2],[1,1],[2,3],[3,0]],"explanation":"CPI=consumer prices; PMI=business activity; yield curve=rate structure; GDP=total output.","tags":["fundamentals","personal-finance"]},
        {"id":"macro-q24","type":"multi","prompt":"Which conditions typically signal an impending recession? (Select all that apply)",
         "choices":["Inverted yield curve","Rising unemployment claims","Falling PMI below 50","Central bank cutting rates aggressively","Strong GDP growth acceleration"],
         "answerIndexes":[0,1,2,3],"explanation":"Inverted yield curve, rising unemployment, PMI below 50 (contraction), and emergency rate cuts are all recession signals. Strong GDP growth is the opposite.","tags":["fundamentals","preparation"]},
        {"id":"macro-q25","type":"codeOutput","prompt":"A country has a 7% annual interest rate and starts with $1,000. Using the Rule of 72, approximately when does the money double?",
         "code":"# Rule of 72: doubling_years = 72 / rate\ndoubling_years = 72 / 7","choices":["~7 years","~10.3 years","~14 years","~5 years"],"answerIndex":1,"explanation":"72 / 7 ≈ 10.3 years. The Rule of 72 is a quick mental-math shortcut for compound-growth doubling time.","tags":["compound-learning","fundamentals"]},
    ],

    "networking/firewalls.json": [
        {"id":"fw-q21","type":"order","prompt":"Order these steps to harden a new Linux server with iptables:",
         "items":["Set default policy DROP for INPUT","Allow established/related connections","Allow port 22 (SSH) from trusted IPs","Allow port 443 (HTTPS) from 0.0.0.0/0"],
         "correctOrder":[0,1,2,3],"explanation":"Deny-all first, then allow established connections (prevents session breakage), then permit specific ports.","tags":["least-privilege"]},
        {"id":"fw-q22","type":"fillBlank","prompt":"A firewall rule that allows only explicitly listed IPs or ports, blocking everything else, follows the ___ principle.","accepted":["allowlist","whitelist","least privilege","default deny","deny by default"],"explanation":"The allowlist (whitelist) / default-deny principle is more secure than a blocklist because unknown traffic is blocked automatically.","tags":["least-privilege","whitelist"]},
        {"id":"fw-q23","type":"match","prompt":"Match each firewall type to its inspection capability:",
         "left":["Packet filter","Stateful firewall","NGFW","WAF"],
         "right":["Inspects HTTP payloads and blocks SQL injection","Tracks connection state to allow established sessions","Adds app-awareness, IDS/IPS, TLS inspection","Filters on IP/port without connection context"],
         "pairs":[[0,3],[1,1],[2,2],[3,0]],"explanation":"Packet filter=stateless IP/port; stateful=tracks sessions; NGFW=deep inspection; WAF=HTTP layer.","tags":["layer7","ngfw"]},
        {"id":"fw-q24","type":"multi","prompt":"Which rules should be in every server's firewall by default? (Select all that apply)",
         "choices":["Allow ICMP ping from trusted monitoring IPs","Block all inbound traffic by default","Allow established/related connections","Allow port 22 from 0.0.0.0/0 for easy SSH access","Log all denied packets"],
         "answerIndexes":[0,1,2,4],"explanation":"Permit monitoring pings, deny-all default, allow established sessions, and log denials are good practice. Opening SSH to the entire internet is a security risk.","tags":["least-privilege","bastion"]},
        {"id":"fw-q25","type":"codeOutput","prompt":"What does this iptables rule do?",
         "code":"iptables -A INPUT -m state --state ESTABLISHED,RELATED -j ACCEPT","choices":["Blocks all new inbound connections","Drops already established connections","Allows packets belonging to existing sessions","Allows all inbound traffic"],"answerIndex":2,"explanation":"The ESTABLISHED,RELATED match allows packets that are part of existing connections (e.g., responses to outbound requests) without opening new inbound ports.","tags":["least-privilege","layer7"]},
    ],

    "networking/ftp.json": [
        {"id":"ftp-q21","type":"order","prompt":"Order the FTP passive mode connection steps:",
         "items":["Server sends PASV response with IP:port","Client connects to the data port for transfer","Client sends PASV command","Client connects to control port 21 and authenticates"],
         "correctOrder":[3,2,0,1],"explanation":"FTP passive: auth on port 21 → PASV command → server gives data port → client connects for transfer.","tags":["comparison"]},
        {"id":"ftp-q22","type":"fillBlank","prompt":"The tool that synchronises only changed file blocks over SSH, avoiding full file retransfer, is called ___.","accepted":["rsync","rsync command"],"explanation":"rsync uses a rolling checksum algorithm to synchronise only changed blocks, far more efficient than FTP for large files.","tags":["rsync","delta"]},
        {"id":"ftp-q23","type":"match","prompt":"Match each file transfer protocol to its security model:",
         "left":["FTP","FTPS","SFTP","rsync over SSH"],
         "right":["Entire session encrypted inside an SSH tunnel","TLS wraps the control and data channels","SSH-native protocol, port 22","Plaintext credentials on port 21"],
         "pairs":[[0,3],[1,1],[2,0],[3,2]],"explanation":"FTP=plaintext; FTPS=TLS on FTP channels; SFTP=SSH-native; rsync-over-SSH=SSH tunnel.","tags":["comparison","aws"]},
        {"id":"ftp-q24","type":"multi","prompt":"Which are valid reasons to use rsync instead of FTP? (Select all that apply)",
         "choices":["rsync transfers only changed blocks (bandwidth savings)","rsync is encrypted over SSH by default","rsync preserves file permissions and timestamps","rsync requires a license fee","FTP is always faster for large files"],
         "answerIndexes":[0,1,2],"explanation":"rsync saves bandwidth via delta encoding, encrypts via SSH, and preserves metadata. It's free and usually faster than plain FTP for incremental syncs.","tags":["rsync","delta","comparison"]},
        {"id":"ftp-q25","type":"codeOutput","prompt":"What does this rsync command do?",
         "code":"rsync -avz --delete ./dist/ user@prod:/var/www/html/","choices":["Downloads files from prod to local dist/","Uploads dist/ to prod and deletes files on prod not in dist/","Backs up prod to a local archive","Compresses dist/ into a zip file"],"answerIndex":1,"explanation":"-a=archive (permissions, timestamps); -v=verbose; -z=compress; --delete removes files on destination that no longer exist in source. Direction is local→remote.","tags":["rsync","delta"]},
    ],

    "networking/load-balancing.json": [
        {"id":"lb-q21","type":"order","prompt":"Order the steps for a zero-downtime rolling deployment behind an LB:",
         "items":["Wait for in-flight requests to complete (drain)","Route 100% traffic to new instances","Remove old instances from rotation","Add new instances to the pool and verify health checks"],
         "correctOrder":[3,0,2,1],"explanation":"Add new → drain old (let in-flight requests finish) → remove old → all traffic on new.","tags":["canary","resilience"]},
        {"id":"lb-q22","type":"fillBlank","prompt":"The pattern that routes a small percentage of traffic to a new version for validation before full rollout is called ___ deployment.","accepted":["canary","canary deployment","canary release"],"explanation":"Canary deployment exposes the new version to a controlled slice of traffic; if error rates stay low the rollout proceeds.","tags":["canary"]},
        {"id":"lb-q23","type":"match","prompt":"Match each load-balancing algorithm to its behaviour:",
         "left":["Round-robin","Least connections","IP hash","Weighted round-robin"],
         "right":["Route to server with fewest active connections","Give more traffic to higher-capacity servers","Always sends the same client to the same server","Rotate requests evenly regardless of capacity"],
         "pairs":[[0,3],[1,0],[2,2],[3,1]],"explanation":"Round-robin=even rotation; least-connections=route to idle server; IP hash=session affinity; weighted=capacity-aware.","tags":["canary","resilience"]},
        {"id":"lb-q24","type":"multi","prompt":"Which are valid resilience improvements for a load balancer? (Select all that apply)",
         "choices":["Health checks that remove failed backends automatically","Circuit breaker to stop forwarding to degraded upstream","Sticky sessions for stateless services","Retry with exponential backoff and jitter","Single region deployment for simplicity"],
         "answerIndexes":[0,1,3],"explanation":"Health checks, circuit breaker, and retries with jitter improve resilience. Sticky sessions on stateless services add unnecessary state. Single-region is a reliability risk.","tags":["circuit-breaker","resilience","retry"]},
        {"id":"lb-q25","type":"codeOutput","prompt":"What does the nginx `backup` directive do in this upstream block?",
         "code":"upstream backend {\n    server 10.0.0.1:8080;\n    server 10.0.0.2:8080;\n    server 10.0.0.3:8080 backup;\n}","choices":["Sends 3x more traffic to 10.0.0.3","Removes 10.0.0.3 from rotation permanently","Uses 10.0.0.3 only when 10.0.0.1 and 10.0.0.2 are down","Mirrors all traffic to 10.0.0.3 for logging"],"answerIndex":2,"explanation":"nginx `backup` marks a server as a failover; it only receives traffic when all non-backup servers are unavailable or unhealthy.","tags":["resilience","retry"]},
    ],

    "networking/long-polling.json": [
        {"id":"lp-q21","type":"order","prompt":"Order the lifecycle of a single long-poll request:",
         "items":["Server holds the connection open waiting for an event","Client receives response and immediately reconnects","Client makes HTTP GET to /events","Server writes response + final chunk when event occurs"],
         "correctOrder":[2,0,3,1],"explanation":"Client connects → server holds → event arrives and server responds → client reconnects immediately.","tags":["implementation","scalability"]},
        {"id":"lp-q22","type":"fillBlank","prompt":"The nginx directive that prevents a 504 timeout on long-poll connections is ___.","accepted":["proxy_read_timeout","proxy_read_timeout directive"],"explanation":"`proxy_read_timeout` sets how long nginx waits for a response from the upstream; it must be longer than the server's hold timeout.","tags":["proxy","configuration"]},
        {"id":"lp-q23","type":"match","prompt":"Match each real-time technique to its best fit:",
         "left":["Long-polling","WebSockets","Server-Sent Events","Short-polling"],
         "right":["Simple server-to-client notifications over HTTP/2","Bidirectional real-time channel for chat/gaming","Simple but wasteful regardless of updates","Works through all firewalls, no persistent connection needed"],
         "pairs":[[0,3],[1,1],[2,0],[3,2]],"explanation":"Long-polling works everywhere; WebSockets=bidirectional; SSE=server-push HTTP/2; short-polling=simple but always hitting the server.","tags":["trade-offs","history"]},
        {"id":"lp-q24","type":"multi","prompt":"Which factors make long-polling harder to scale than WebSockets? (Select all that apply)",
         "choices":["Each response requires a new HTTP handshake","Stateful server memory per open connection","Proxy timeout configuration complexity","Browser DevTools doesn't support long-polling","It uses UDP instead of TCP"],
         "answerIndexes":[0,1,2],"explanation":"Re-connecting for each poll adds handshake overhead; servers still hold state per connection; proxies need tuned timeouts. Long-polling uses HTTP/TCP and is visible in DevTools.","tags":["scalability","c10k","proxy"]},
        {"id":"lp-q25","type":"codeOutput","prompt":"What problem does the sequence ID in this long-poll response fix?",
         "code":"# Server response payload\n{\"events\": [{\"id\": 42, \"data\": \"user_joined\"}], \"last_id\": 42}\n\n# Client reconnects with:\nGET /events?since_id=42","choices":["Reduces server memory usage","Prevents duplicate event delivery to the same client","Allows clients to detect and replay missed events on reconnect","Compresses the response payload"],"answerIndex":2,"explanation":"The client sends its last-seen event ID; the server replays events since that ID, so gaps caused by network drops are filled on reconnect.","tags":["reliability","implementation"]},
    ],

    "networking/proxies.json": [
        {"id":"prox-q21","type":"order","prompt":"Order the request flow through a reverse proxy to a backend service:",
         "items":["Backend processes request and responds","Reverse proxy forwards request to chosen backend","Client sends HTTPS request to proxy IP","Proxy terminates TLS, selects backend, adds X-Forwarded-For"],
         "correctOrder":[2,3,1,0],"explanation":"Client→proxy (TLS termination + header injection)→backend→backend responds→proxy returns to client.","tags":["architecture","comparison"]},
        {"id":"prox-q22","type":"fillBlank","prompt":"The HTTP header that a reverse proxy adds to forward the real client IP to the backend is called ___.","accepted":["x-forwarded-for","X-Forwarded-For","x forwarded for"],"explanation":"X-Forwarded-For contains the original client IP; backends must trust and read this header to log correct IP addresses.","tags":["headers","architecture"]},
        {"id":"prox-q23","type":"match","prompt":"Match each proxy pattern to its role:",
         "left":["Forward proxy","Reverse proxy","CONNECT tunnel","Service mesh sidecar"],
         "right":["Envoy/Istio proxy running alongside each microservice","Client uses it to route outbound requests anonymously","Opens raw TCP channel through a proxy for HTTPS","Sits in front of servers to protect and scale them"],
         "pairs":[[0,1],[1,3],[2,2],[3,0]],"explanation":"Forward=outbound client proxy; reverse=inbound server proxy; CONNECT=raw TCP tunnel; sidecar=per-service Envoy.","tags":["comparison","envoy","tunnel"]},
        {"id":"prox-q24","type":"multi","prompt":"Which capabilities does a reverse proxy typically provide? (Select all that apply)",
         "choices":["TLS termination","Load balancing across backends","Content caching","Source IP anonymisation for clients","Automatic database failover"],
         "answerIndexes":[0,1,2],"explanation":"TLS termination, load balancing, and caching are core reverse-proxy features. IP anonymisation is a forward-proxy feature; DB failover is handled by a DB proxy.","tags":["architecture","cdn","comparison"]},
        {"id":"prox-q25","type":"codeOutput","prompt":"What does this nginx directive enable for a WebSocket upstream?",
         "code":"location /ws/ {\n    proxy_pass http://backend;\n    proxy_http_version 1.1;\n    proxy_set_header Upgrade $http_upgrade;\n    proxy_set_header Connection 'upgrade';\n}","choices":["HTTP caching for the /ws/ path","Forceful HTTPS redirect","WebSocket protocol upgrade forwarding","mTLS mutual authentication"],"answerIndex":2,"explanation":"Setting Upgrade and Connection headers and using HTTP/1.1 tells nginx to forward the WebSocket upgrade handshake to the backend, enabling bidirectional streaming.","tags":["architecture","headers"]},
    ],

    "networking/qps-capacity.json": [
        {"id":"qps-q21","type":"order","prompt":"Order these steps to estimate server count for a new service:",
         "items":["Divide total QPS by one server's RPS capacity","Estimate DAU and average requests per user per day","Convert requests/day to QPS (÷ 86400)","Add 2x headroom for traffic spikes"],
         "correctOrder":[1,2,0,3],"explanation":"DAU × actions → requests/day → QPS → servers_needed → add headroom for spikes.","tags":["order","units"]},
        {"id":"qps-q22","type":"fillBlank","prompt":"Little's Law states that average queue length L equals arrival rate λ multiplied by average time in system ___.","accepted":["W","w","wait time","service time"],"explanation":"L = λW. Knowing any two of {L, λ, W} lets you calculate the third; crucial for capacity planning.","tags":["littles-law"]},
        {"id":"qps-q23","type":"match","prompt":"Match each latency order-of-magnitude to its source:",
         "left":["~1 ns","~100 µs","~1 ms","~10 ms"],
         "right":["Disk seek (HDD)","Network round-trip (same DC)","L1/L2 CPU cache read","SSD random read"],
         "pairs":[[0,2],[1,3],[2,1],[3,0]],"explanation":"L1/L2 cache ~1ns; SSD ~100µs; network RTT ~1ms; HDD seek ~10ms.","tags":["order","percentiles"]},
        {"id":"qps-q24","type":"multi","prompt":"Which fields are required in a load-test log for meaningful percentile analysis? (Select all that apply)",
         "choices":["Timestamp","Request duration (ms)","HTTP status code","User's email address","Server hostname"],
         "answerIndexes":[0,1,2],"explanation":"Timestamp, duration, and status code are the minimum for percentile latency and error-rate analysis. Email is PII (never log); hostname is optional metadata.","tags":["logs","percentiles"]},
        {"id":"qps-q25","type":"codeOutput","prompt":"A service has 10M DAU, each making 5 requests/day. What is the peak QPS estimate (assume 10× daily average at peak)?",
         "code":"# DAU=10_000_000, rpu=5\n# avg_qps = DAU * rpu / 86400\n# peak_qps = avg_qps * 10","choices":["~58 QPS","~578 QPS","~5780 QPS","~57800 QPS"],"answerIndex":2,"explanation":"avg QPS = 10M×5/86400 ≈ 578; peak at 10×= 5780 QPS. This is the minimum server capacity to plan for.","tags":["units","order","littles-law"]},
    ],

    "networking/rate-limiting.json": [
        {"id":"rl-q21","type":"order","prompt":"Order the steps that happen when a rate-limited API receives a burst of requests:",
         "items":["Excess requests receive HTTP 429 Too Many Requests","Requests fill the burst bucket","Request counter/token bucket is checked per client","Allowed requests are forwarded to the backend"],
         "correctOrder":[2,1,3,0],"explanation":"Check bucket → requests fill burst allowance → within-limit requests proceed → excess blocked with 429.","tags":["architecture","throttling"]},
        {"id":"rl-q22","type":"fillBlank","prompt":"The HTTP status code returned when a client is rate-limited is ___.","accepted":["429","429 Too Many Requests","HTTP 429"],"explanation":"RFC 6585 defines HTTP 429 Too Many Requests; servers should also return a Retry-After header indicating when to retry.","tags":["throttling","architecture"]},
        {"id":"rl-q23","type":"match","prompt":"Match each rate-limiting algorithm to its behaviour:",
         "left":["Token bucket","Fixed window counter","Sliding window log","Leaky bucket"],
         "right":["Smooths output to a fixed rate; excess queued or dropped","Allows bursts up to bucket capacity; refills at a steady rate","Resets counter at fixed interval; allows bursts at window edges","Stores per-request timestamps; no edge-burst issue"],
         "pairs":[[0,1],[1,2],[2,3],[3,0]],"explanation":"Token bucket=burstable; fixed window=simple but edge-burst; sliding-window log=precise; leaky bucket=smooth output.","tags":["architecture","commercial"]},
        {"id":"rl-q24","type":"multi","prompt":"Which are valid ways to implement distributed rate limiting? (Select all that apply)",
         "choices":["Redis INCR with TTL (sliding window counter)","Local in-process counter per instance","Lua script on Redis for atomic check-and-increment","API Gateway built-in rate limiting","Per-user file lock on a shared NFS mount"],
         "answerIndexes":[0,2,3],"explanation":"Redis INCR+TTL, atomic Lua scripts, and API Gateway are correct distributed approaches. In-process counters only work for single-server setups; file locks are impractical and slow.","tags":["architecture","commercial"]},
        {"id":"rl-q25","type":"codeOutput","prompt":"What does this nginx config enforce?",
         "code":"limit_req_zone $binary_remote_addr zone=api:10m rate=100r/m;\n\nlocation /api/ {\n    limit_req zone=api burst=20 nodelay;\n}","choices":["100 requests per second with burst of 20","100 requests per minute per IP; burst of 20 allowed without delay; excess → 429","20 requests per minute with no burst","Unlimited requests from the same IP"],"answerIndex":1,"explanation":"rate=100r/m = 100 requests/minute per IP; burst=20 allows up to 20 extras without queuing; nodelay rejects anything beyond that immediately with 429.","tags":["architecture","throttling"]},
    ],

    "networking/websockets.json": [
        {"id":"ws-q21","type":"order","prompt":"Order the WebSocket connection lifecycle:",
         "items":["Client and server exchange frames bidirectionally","Client sends HTTP Upgrade request","Server sends 101 Switching Protocols","Connection closed with a Close frame"],
         "correctOrder":[1,2,0,3],"explanation":"HTTP Upgrade request → 101 response → full-duplex framing → Close frame to terminate.","tags":["comparison","subprotocol"]},
        {"id":"ws-q22","type":"fillBlank","prompt":"The WebSocket extension that reduces bandwidth by compressing each message is called ___.","accepted":["permessage-deflate","per-message deflate","permessage deflate","websocket compression"],"explanation":"permessage-deflate is the RFC-7692 WebSocket compression extension; it uses DEFLATE per message, reducing text payloads by 60-90%.","tags":["compression","performance"]},
        {"id":"ws-q23","type":"match","prompt":"Match each WebSocket event handler to when it fires:",
         "left":["onopen","onmessage","onerror","onclose"],
         "right":["After the connection is closed (code+reason available)","When the handshake completes successfully","When a network or protocol error occurs","When a message frame arrives from the server"],
         "pairs":[[0,1],[1,3],[2,2],[3,0]],"explanation":"onopen=handshake done; onmessage=data received; onerror=failure; onclose=connection ended.","tags":["onopen","onmessage","onclose"]},
        {"id":"ws-q24","type":"multi","prompt":"Which are correct WebSocket behaviours? (Select all that apply)",
         "choices":["Messages are delivered in order within one connection","WebSocket uses HTTP/1.1 for the initial handshake","Both client AND server can push messages at any time","WebSocket requires a CDN for global performance","Each frame has only a 2-14 byte header overhead"],
         "answerIndexes":[0,1,2,4],"explanation":"Order is guaranteed per-connection; handshake is HTTP/1.1 Upgrade; both sides push freely; frame headers are tiny. CDN is not a WebSocket requirement (CDNs often block WS unless configured).","tags":["comparison","performance","subprotocol"]},
        {"id":"ws-q25","type":"codeOutput","prompt":"What does this nginx config block enable?",
         "code":"location /chat {\n    proxy_pass http://chat_backend;\n    proxy_http_version 1.1;\n    proxy_set_header Upgrade $http_upgrade;\n    proxy_set_header Connection 'upgrade';\n    proxy_read_timeout 86400;\n}","choices":["HTTP/2 push for /chat","WebSocket proxying with 24-hour connection timeout","Static file caching for /chat","mTLS between nginx and backend"],"answerIndex":1,"explanation":"HTTP/1.1 + Upgrade/Connection headers enable WebSocket proxying; proxy_read_timeout 86400 keeps idle connections open for 24 hours without dropping them.","tags":["deployment","comparison"]},
    ],

    "scaling/caching.json": [
        {"id":"cache-q21","type":"order","prompt":"Order these events in a cache-aside pattern on a cache miss:",
         "items":["Write fetched data to cache with TTL","Return data to the caller","Check cache — miss","Fetch data from the database"],
         "correctOrder":[2,3,0,1],"explanation":"Check cache (miss) → fetch DB → write to cache with TTL → return to caller.","tags":["basics","trade-offs"]},
        {"id":"cache-q22","type":"fillBlank","prompt":"The cache anti-pattern where many simultaneous cache misses hit the DB at the same time is called a cache ___.","accepted":["stampede","thundering herd","storm","dog-pile","dogpile"],"explanation":"Cache stampede / thundering herd: a popular key expires and hundreds of requests simultaneously fetch from the DB, causing a spike.","tags":["reliability","trade-offs"]},
        {"id":"cache-q23","type":"match","prompt":"Match each Redis data type to its use case:",
         "left":["String","Hash","Sorted Set","List"],
         "right":["Leaderboard with scores (rank with ZRANGE)","Session token storage","User profile fields (field-level get/set)","Message queue (LPUSH/RPOP)"],
         "pairs":[[0,1],[1,2],[2,0],[3,3]],"explanation":"String=simple values/tokens; Hash=object fields; Sorted Set=ranked leaderboards; List=queues.","tags":["comparison","sessions"]},
        {"id":"cache-q24","type":"multi","prompt":"Which strategies prevent a cache stampede? (Select all that apply)",
         "choices":["Jitter on TTL expiry (randomise expiry times)","Probabilistic early recompute (XFetch)","Mutex/lock acquired before DB fetch","Set TTL to 0 (never expire)","Use a CDN for all cache entries"],
         "answerIndexes":[0,1,2],"explanation":"TTL jitter, XFetch, and mutex locks all prevent stampede. TTL=0 prevents expiry but stales data; CDN is for static assets, not application caches.","tags":["reliability","trade-offs"]},
        {"id":"cache-q25","type":"codeOutput","prompt":"What caching pattern does this pseudocode implement?",
         "code":"value = cache.get(key)\nif value is None:\n    value = db.fetch(key)\n    cache.set(key, value, ttl=300)\nreturn value","choices":["Write-through","Write-behind (write-back)","Cache-aside (lazy loading)","Read-through with auto-populate"],"answerIndex":2,"explanation":"Cache-aside (lazy loading): the application checks cache, fetches from DB on miss, populates the cache. The cache is NOT automatically updated on writes.","tags":["basics","trade-offs"]},
    ],

    "scaling/embedded-databases.json": [
        {"id":"edb-q21","type":"order","prompt":"Order these steps to perform a safe SQLite schema migration:",
         "items":["Run the migration script and verify row counts","Backup the .db file","Write an ALTER TABLE or CREATE TABLE migration","Test the migration on a copy of production data"],
         "correctOrder":[1,2,3,0],"explanation":"Backup first, write the migration, test on a copy, then run in production.","tags":["basics","limits"]},
        {"id":"edb-q22","type":"fillBlank","prompt":"In SQLite, the pragma that enables foreign-key enforcement is ___.","accepted":["PRAGMA foreign_keys = ON","PRAGMA foreign_keys=ON","foreign_keys = ON","foreign_keys=ON"],"explanation":"SQLite disables foreign keys by default for backward compatibility; `PRAGMA foreign_keys = ON` must be run after every connection open.","tags":["security","limits"]},
        {"id":"edb-q23","type":"match","prompt":"Match each embedded DB to its design focus:",
         "left":["SQLite","LevelDB","BadgerDB","RocksDB"],
         "right":["High-performance LSM-tree key-value for Go services","Relational SQL in a single cross-platform file","Facebook-maintained high-throughput LSM key-value","Google's simple byte-array key-value store"],
         "pairs":[[0,1],[1,3],[2,0],[3,2]],"explanation":"SQLite=relational file DB; LevelDB=Google key-value; BadgerDB=Go key-value; RocksDB=Facebook high-perf fork of LevelDB.","tags":["architecture","basics"]},
        {"id":"edb-q24","type":"multi","prompt":"Which are genuine advantages of embedded databases over client-server databases? (Select all that apply)",
         "choices":["Zero network overhead (same process)","No connection pool management","Easy to deploy (single file or dependency)","Supports unlimited concurrent writers","Automatic horizontal sharding"],
         "answerIndexes":[0,1,2],"explanation":"Embedded DBs have no network, no connection pool, and simple deployment. They do NOT support multiple concurrent writers (SQLite single-writer WAL) or automatic sharding.","tags":["architecture","serverless","limits"]},
        {"id":"edb-q25","type":"codeOutput","prompt":"What does this SQLite pragma do?",
         "code":"PRAGMA journal_mode = WAL;","choices":["Disables crash recovery","Switches to Write-Ahead Logging enabling concurrent readers alongside a writer","Encrypts the database file","Enables foreign key enforcement"],"answerIndex":1,"explanation":"WAL (Write-Ahead Log) mode allows multiple readers and one writer simultaneously; the default journal mode blocks all readers during a write.","tags":["architecture","limits"]},
    ],

    "scaling/kafka.json": [
        {"id":"kafka-q21","type":"order","prompt":"Order the path of a Kafka message from production to consumption:",
         "items":["Consumer group reads from the partition's offset","Producer assigns a key and sends to a topic","Broker appends the message to the partition log","Broker replicates to follower replicas"],
         "correctOrder":[1,2,3,0],"explanation":"Producer→broker appends to partition→replicated to followers→consumer reads from its committed offset.","tags":["partitioning","comparison"]},
        {"id":"kafka-q22","type":"fillBlank","prompt":"The Kafka config that requires all in-sync replicas to acknowledge a write before it is confirmed is `acks=___.`","accepted":["all","-1","acks=all","acks=-1"],"explanation":"`acks=all` (or -1) means the leader waits for all in-sync replicas to write before acknowledging the producer; strongest durability guarantee.","tags":["comparison","integration"]},
        {"id":"kafka-q23","type":"match","prompt":"Match each Kafka concept to its role:",
         "left":["Partition","Consumer group","Offset","Retention policy"],
         "right":["How long messages are kept (time or size based)","Position in the partition log; consumers commit this","Unit of parallelism; ordered within itself","Logical set of consumers sharing partition work"],
         "pairs":[[0,2],[1,3],[2,1],[3,0]],"explanation":"Partition=parallel unit; consumer group=shared work; offset=position; retention=how long data lives.","tags":["partitioning","integration"]},
        {"id":"kafka-q24","type":"multi","prompt":"Which Kafka configurations improve fault tolerance? (Select all that apply)",
         "choices":["replication.factor=3","acks=all","min.insync.replicas=2","auto.offset.reset=latest","retention.ms=60000"],
         "answerIndexes":[0,1,2],"explanation":"Replication factor, acks=all, and min.insync.replicas together ensure messages survive broker failures. auto.offset.reset and retention affect behaviour, not fault tolerance.","tags":["comparison","partitioning"]},
        {"id":"kafka-q25","type":"codeOutput","prompt":"What does this Kafka producer config achieve?",
         "code":"props = {\n  'acks': 'all',\n  'enable.idempotence': True,\n  'max.in.flight.requests.per.connection': 5,\n  'compression.type': 'lz4'\n}","choices":["Fire-and-forget with compression","Exactly-once semantics with compression","At-most-once delivery","Consumer group configuration"],"answerIndex":1,"explanation":"acks=all + idempotence=true enables exactly-once producer semantics (Kafka's strongest guarantee). lz4 adds compression. max.in.flight=5 is safe with idempotence enabled.","tags":["comparison","integration"]},
    ],

    "scaling/partitioning.json": [
        {"id":"part-q21","type":"order","prompt":"Order these steps to add a new partition to an existing PostgreSQL range-partitioned table:",
         "items":["Redirect new writes to include the new range","Test queries against the new partition","Create the new partition with CREATE TABLE ... PARTITION OF ... FOR VALUES FROM ... TO ...","Verify the existing indexes are inherited"],
         "correctOrder":[2,3,1,0],"explanation":"Create partition → verify indexes → test → redirect new writes.","tags":["design","maintenance"]},
        {"id":"part-q22","type":"fillBlank","prompt":"A hot partition caused by many writes to the same key range is called a ___ partition.","accepted":["hot","hot partition","hot shard","skewed"],"explanation":"Hot/skewed partitions receive disproportionate traffic; choose partition keys with high cardinality and uniform distribution to avoid them.","tags":["design","basics"]},
        {"id":"part-q23","type":"match","prompt":"Match each partitioning strategy to its use case:",
         "left":["Range partitioning","Hash partitioning","List partitioning","Composite partitioning"],
         "right":["Route by discrete category (country='US')","Combine range + hash to control both hot-spots and range queries","Time-series data; archive old partitions by date","Even distribution; no range queries needed"],
         "pairs":[[0,2],[1,3],[2,0],[3,1]],"explanation":"Range=time/ordered; hash=even distribution; list=categorical; composite=hybrid.","tags":["design","categorical"]},
        {"id":"part-q24","type":"multi","prompt":"Which operations become more efficient with table partitioning? (Select all that apply)",
         "choices":["Partition pruning (skip irrelevant partitions in queries)","Cross-partition JOIN without scatter-gather","Parallel query execution across partitions","Dropping old data by dropping an entire partition","Single-row point lookups by non-partition-key"],
         "answerIndexes":[0,2,3],"explanation":"Partition pruning, parallel scans, and drop-partition-to-purge all improve with partitioning. Cross-partition JOINs still require scatter-gather; non-key lookups scan all partitions.","tags":["parallelism","maintenance","basics"]},
        {"id":"part-q25","type":"codeOutput","prompt":"What does this PostgreSQL DDL create?",
         "code":"CREATE TABLE events_2026 PARTITION OF events\n    FOR VALUES FROM ('2026-01-01') TO ('2027-01-01');","choices":["A full copy of the events table for 2026","A range partition of events storing rows where date is in 2026","A view of events filtered to 2026","An index on the events table for 2026 dates"],"answerIndex":1,"explanation":"PARTITION OF events FOR VALUES FROM / TO creates a child partition that stores rows within the specified range; rows outside the range are rejected at insert.","tags":["design","maintenance"]},
    ],

    "scaling/rabbitmq.json": [
        {"id":"rmq-q21","type":"order","prompt":"Order the steps for a RabbitMQ message flow with manual consumer acknowledgements:",
         "items":["Consumer sends basic_ack after successful processing","Consumer receives the message","Publisher sends message to exchange","Message routed to queue via binding key","Set basic_qos(prefetch_count=1) on the channel"],
         "correctOrder":[4,2,3,1,0],"explanation":"Set prefetch → publish → route to queue → consumer receives → ack after success.","tags":["acknowledgement","scaling"]},
        {"id":"rmq-q22","type":"fillBlank","prompt":"The RabbitMQ exchange type that broadcasts every message to all bound queues is called ___.","accepted":["fanout","fanout exchange"],"explanation":"A fanout exchange ignores routing keys and delivers a copy of every message to all bound queues — useful for broadcasting events to multiple services.","tags":["durability","persistence"]},
        {"id":"rmq-q23","type":"match","prompt":"Match each RabbitMQ concept to its purpose:",
         "left":["Durable queue","Persistent message","DLX (Dead Letter Exchange)","Prefetch count"],
         "right":["Limits messages in-flight per consumer to prevent overload","Receives messages that failed or expired","message written to disk before ack","Queue that survives broker restart"],
         "pairs":[[0,3],[1,2],[2,1],[3,0]],"explanation":"Durable=survives restart; persistent=on disk; DLX=failed messages; prefetch=consumer QoS limit.","tags":["durability","acknowledgement","expiry"]},
        {"id":"rmq-q24","type":"multi","prompt":"Which configurations ensure message durability in RabbitMQ? (Select all that apply)",
         "choices":["Declare the queue with durable=True","Set message delivery_mode=2 (persistent)","Enable publisher confirms","Use transient (in-memory) exchanges","Set prefetch_count=unlimited"],
         "answerIndexes":[0,1,2],"explanation":"Durable queue + persistent message + publisher confirms achieve end-to-end durability. Transient exchanges lose messages on restart; unlimited prefetch overloads consumers.","tags":["durability","persistence","acknowledgement"]},
        {"id":"rmq-q25","type":"codeOutput","prompt":"What happens when this consumer rejects a message with requeue=False?",
         "code":"channel.basic_nack(delivery_tag=method.delivery_tag, requeue=False)","choices":["Message is sent back to the original queue","Message is silently dropped","Message is moved to the Dead Letter Exchange if one is configured","Consumer disconnects from the broker"],"answerIndex":2,"explanation":"requeue=False with basic_nack moves the message to the Dead Letter Exchange (DLX) if configured; if no DLX exists the message is discarded.","tags":["acknowledgement","expiry"]},
    ],

    "scaling/sharding.json": [
        {"id":"shard-q21","type":"order","prompt":"Order the steps to add a new shard to an existing sharded database:",
         "items":["Update the shard map to include the new shard","Migrate ~1/n of existing data to the new shard","Verify data integrity on the new shard","Provision the new database instance"],
         "correctOrder":[3,0,1,2],"explanation":"Provision instance → update shard map → migrate data → verify integrity before redirecting traffic.","tags":["operations","basics"]},
        {"id":"shard-q22","type":"fillBlank","prompt":"The technique that maps both data keys and shards to a ring to minimise rebalancing work is called ___ hashing.","accepted":["consistent","consistent hashing"],"explanation":"Consistent hashing places keys and servers on a ring; adding/removing a server only rebalances ~1/n keys instead of all keys.","tags":["vnodes","comparison"]},
        {"id":"shard-q23","type":"match","prompt":"Match each sharding challenge to its mitigation:",
         "left":["Cross-shard JOIN","Hot shard","Shard rebalancing","Distributed transactions"],
         "right":["Two-phase commit (2PC) or Saga pattern","Virtual nodes (vnodes) for smoother redistribution","Scatter-gather at the application layer","Composite shard keys with high cardinality"],
         "pairs":[[0,2],[1,3],[2,1],[3,0]],"explanation":"Cross-shard JOINs need scatter-gather; hot shards need better key design; rebalancing uses vnodes; distributed txns need 2PC or Saga.","tags":["operations","vnodes","postgresql"]},
        {"id":"shard-q24","type":"multi","prompt":"Which are valid shard key design principles? (Select all that apply)",
         "choices":["High cardinality (many distinct values)","Even write distribution across shards","Avoid monotonically increasing keys (e.g. auto-increment IDs)","Always shard by user country for geo-locality","Shard key should rarely change after writing"],
         "answerIndexes":[0,1,2,4],"explanation":"Good shard keys: high cardinality, even distribution, non-monotonic, stable. Country-only sharding often creates hot shards (e.g. US gets most traffic).","tags":["basics","mysql","postgresql"]},
        {"id":"shard-q25","type":"codeOutput","prompt":"Given shard_count=4, what shard does user_id=1001 map to with this hash strategy?",
         "code":"shard_id = user_id % shard_count\n# user_id=1001, shard_count=4","choices":["Shard 0","Shard 1","Shard 2","Shard 3"],"answerIndex":1,"explanation":"1001 % 4 = 1 → Shard 1. Modulo hashing is simple but requires all data re-hashing on shard count changes; consistent hashing avoids this.","tags":["basics","mysql","comparison"]},
    ],

    "system-design/data-structures-advanced.json": [
        {"id":"dsa-adv-q21","type":"order","prompt":"Order the Bloom filter workflow for a 'username taken?' check:",
         "items":["If all bits set → probably taken (possible false positive)","Set k bits for the username with k hash functions","For lookup: compute k hashes and check those bits","On registration: add username to the Bloom filter"],
         "correctOrder":[3,1,2,0],"explanation":"Add: hash k positions and set them. Lookup: check k positions — if all set, likely present (possible FP); if any unset, definitely absent.","tags":["implementation","comparison"]},
        {"id":"dsa-adv-q22","type":"fillBlank","prompt":"The data structure that estimates distinct element count using O(log log n) memory with ~0.81% error is called ___.","accepted":["HyperLogLog","hyperloglog","hll"],"explanation":"HyperLogLog uses ~12 KB of memory to estimate cardinality of billions of elements with ~0.81% standard error — far more memory-efficient than exact counting.","tags":["comparison","complexity"]},
        {"id":"dsa-adv-q23","type":"match","prompt":"Match each advanced data structure to its primary use case:",
         "left":["Bloom filter","Skip list","LSM tree","B+ tree"],
         "right":["Write-optimised sorted key-value store (RocksDB, Cassandra)","Probabilistic membership test with no false negatives","Read-optimised balanced tree used in relational DB indexes","Sorted linked list with express lanes for O(log n) search"],
         "pairs":[[0,1],[1,3],[2,0],[3,2]],"explanation":"Bloom=membership; skip list=sorted express lanes; LSM=write-optimised; B+=read-optimised DB indexes.","tags":["comparison","complexity","implementation"]},
        {"id":"dsa-adv-q24","type":"multi","prompt":"Which statements about Bloom filters are correct? (Select all that apply)",
         "choices":["Can produce false positives (says 'present' when absent)","Never produces false negatives (if says 'absent', definitely absent)","Supports deletion of individual elements","Uses O(m) space where m is the bit array size","Suitable for cache pre-warming and spam detection"],
         "answerIndexes":[0,1,3,4],"explanation":"Bloom filters can have false positives but not false negatives. Standard Bloom filters do NOT support deletion (use Counting Bloom filter for that).","tags":["implementation","comparison","space-complexity"]},
        {"id":"dsa-adv-q25","type":"codeOutput","prompt":"What is the space-time trade-off in this Bloom filter configuration?",
         "code":"# m=10_000_000 bits (1.25 MB), k=7 hash functions\n# Expected false positive rate for n=1_000_000 items:\n# FPR ≈ (1 - e^(-k*n/m))^k ≈ 0.0083 (0.83%)","choices":["O(n) space, O(1) time, exact membership","O(m) space (fixed), O(k) time per query, 0.83% false-positive rate","O(n²) space, O(log n) time","O(1) space, O(n) time"],"answerIndex":1,"explanation":"Bloom filter uses a fixed m-bit array (space set upfront, not per-element), O(k) query time (k hash evaluations), and accepts a small false-positive rate in exchange for massive space savings.","tags":["complexity","space","space-complexity"]},
    ],

    "system-design/database-internals.json": [
        {"id":"dbi-q21","type":"order","prompt":"Order the path of a write in a WAL-based database:",
         "items":["Checkpoint flushes dirty pages to data file","Write the change to the WAL (sequential disk write)","Apply the change to the in-memory buffer pool","Client commits the transaction"],
         "correctOrder":[3,1,2,0],"explanation":"COMMIT → WAL write (durable) → buffer pool update (fast) → checkpoint (background flush to data file).","tags":["checkpoint","storage"]},
        {"id":"dbi-q22","type":"fillBlank","prompt":"The PostgreSQL config parameter that controls the shared page cache size (recommended to be 25% of RAM) is ___.","accepted":["shared_buffers","shared_buffers parameter"],"explanation":"`shared_buffers` is the PostgreSQL shared memory area used to cache data pages; increasing it reduces disk I/O for hot data.","tags":["shared-buffers","monitoring"]},
        {"id":"dbi-q23","type":"match","prompt":"Match each index type to its best use case:",
         "left":["B-tree index","GIN index","BRIN index","Partial index"],
         "right":["Monotonically increasing time-series (e.g. timestamps, IDs)","Full-text search and JSONB operators","General-purpose equality, range, and order-by queries","Index only a subset of rows (e.g. WHERE status='active')"],
         "pairs":[[0,2],[1,1],[2,0],[3,3]],"explanation":"B-tree=general; GIN=inverted index for arrays/JSONB/FTS; BRIN=range summary for ordered data; Partial=filtered subset.","tags":["covering","include","innodb"]},
        {"id":"dbi-q24","type":"multi","prompt":"Which PostgreSQL settings directly affect write durability? (Select all that apply)",
         "choices":["synchronous_commit","fsync","wal_level","shared_buffers","work_mem"],
         "answerIndexes":[0,1,2],"explanation":"synchronous_commit controls whether WAL is flushed before ACK; fsync forces OS page cache to disk; wal_level affects what WAL records contain. shared_buffers and work_mem are memory settings, not durability settings.","tags":["checkpoint","storage","monitoring"]},
        {"id":"dbi-q25","type":"codeOutput","prompt":"What does this EXPLAIN output tell you?",
         "code":"Seq Scan on orders  (cost=0.00..18340.00 rows=1000000)\n  Filter: (status = 'pending')\n  Rows Removed by Filter: 999500","choices":["The query used an index on status","The query scanned all 1M rows and discarded 999,500","The query ran in 18ms","The table has only 500 pending rows accessible via index"],"answerIndex":1,"explanation":"Seq Scan means a full table scan (no index used); Rows Removed by Filter=999,500 means 99.95% of rows were discarded — a clear signal that an index on `status` would help.","tags":["monitoring","comparison","checkpoint"]},
    ],
}


# ─────────────────────────────────────────────────────────────────────────────
#  PROJECT UPGRADES  (full project for topics with TODO or 0-item checklists)
# ─────────────────────────────────────────────────────────────────────────────
PROJECT_UPGRADES: dict[str, dict] = {

    "networking/firewalls.json": {
        "brief": "## Project: Design a Firewall Ruleset for a 3-Tier Web App\n\nYou are the security engineer for an e-commerce app with three tiers: public web (nginx), app server (Node.js), and database (PostgreSQL). Design the complete firewall ruleset.\n\n**Your task:** Write the rules (as pseudocode, iptables, or a structured policy doc) that enforce:\n- Zone separation between tiers\n- Least-privilege inbound/outbound rules\n- Protection against common attacks\n\nJustify every rule in 1-2 sentences.",
        "checklist": [
            {"id":"proj-fw-1","text":"Defined three network zones (public/DMZ, app, DB) with correct allowed traffic between zones","weight":15},
            {"id":"proj-fw-2","text":"Web tier: only ports 80/443 open inbound from internet; all other ports blocked by default","weight":15},
            {"id":"proj-fw-3","text":"App tier: only accepts traffic from web tier on app port (e.g. 3000); no direct internet access","weight":20},
            {"id":"proj-fw-4","text":"DB tier: only accepts connections from app-tier IP range on port 5432; no internet access","weight":20},
            {"id":"proj-fw-5","text":"Justified why SSH (port 22) access uses a bastion host instead of being open to the internet","weight":15},
            {"id":"proj-fw-6","text":"Identified at least one Layer 7 threat (SQLi/XSS) and described how a WAF or NGFW rule addresses it","weight":15},
        ],
        "hints": [
            "Think zones, not just ports: traffic should only flow in one direction between tiers.",
            "SSH direct internet access is always a risk — use bastion/jump host or VPN.",
            "A WAF sits in front of the web tier and blocks HTTP-level attacks before they reach your code.",
        ]
    },

    "networking/ftp.json": {
        "brief": "## Project: Migrate an FTP-based Deployment Pipeline to rsync + SSH\n\nYour team's legacy deployment pipeline uses plain FTP to upload build artifacts to a production server. You've been asked to migrate it to a secure, efficient alternative.\n\n**Your task:** Design the migration plan. No code required — think through the decisions.\n\nConsider: security gaps in the current setup, the replacement technology, the migration steps, and how you'd verify the migration was successful.",
        "checklist": [
            {"id":"proj-ftp-1","text":"Identified the specific security flaws in plain FTP (plaintext credentials, unencrypted data)","weight":20},
            {"id":"proj-ftp-2","text":"Chose rsync over SSH (or SFTP) and justified why over FTPS","weight":20},
            {"id":"proj-ftp-3","text":"Described the SSH key setup steps for passwordless rsync in CI/CD","weight":20},
            {"id":"proj-ftp-4","text":"Explained how --delete flag and --dry-run would be used safely in the migration","weight":20},
            {"id":"proj-ftp-5","text":"Defined a verification step to confirm the migrated files match the originals (checksum or rsync dry-run diff)","weight":20},
        ],
        "hints": [
            "Start with why FTP is unacceptable in 2026 — this sets the tone for every decision.",
            "rsync --dry-run shows what WOULD change without changing anything. Use it before every real sync.",
            "For CI/CD, the key insight is: store the private key as a CI secret; add the public key to the server's authorized_keys.",
        ]
    },

    "networking/rate-limiting.json": {
        "brief": "## Project: Design a Rate-Limiting System for a Public API\n\nYour startup's REST API is being hit by scrapers and abusive clients, causing service degradation for legitimate users. Design a production-grade rate-limiting strategy.\n\n**Your task:** Specify the full rate-limiting architecture. Consider: where to enforce limits, which algorithm to use, how to handle distributed deployments, and how to communicate limits to clients.",
        "checklist": [
            {"id":"proj-rl-1","text":"Chose enforcement location (API gateway, reverse proxy, application layer) and justified the tradeoff","weight":15},
            {"id":"proj-rl-2","text":"Selected an algorithm (token bucket, sliding window, etc.) and explained why it fits the use case","weight":20},
            {"id":"proj-rl-3","text":"Designed distributed counter storage (Redis) to share limits across multiple instances","weight":20},
            {"id":"proj-rl-4","text":"Defined client-facing response: HTTP 429 + Retry-After header + meaningful error body","weight":15},
            {"id":"proj-rl-5","text":"Identified at least two limit tiers (e.g. free tier vs paid tier vs internal services)","weight":15},
            {"id":"proj-rl-6","text":"Described monitoring: what metrics to alert on and how to detect abuse vs legitimate traffic spikes","weight":15},
        ],
        "hints": [
            "The right place to enforce depends on your stack: API Gateway for managed infra, Redis+Lua for custom control.",
            "Token bucket allows bursts (good for APIs); leaky bucket enforces steady output (good for background jobs).",
            "Always include Retry-After in the 429 response — clients that respect it automatically implement backoff.",
        ]
    },

    "networking/websockets.json": {
        "brief": "## Project: Design a Real-time Collaboration Feature\n\nYou're adding a real-time collaborative editing feature (like Google Docs) to a web app. Multiple users can edit the same document simultaneously.\n\n**Your task:** Design the WebSocket layer for this feature. Describe the message protocol, server architecture, conflict resolution approach, and how you'd handle reconnection.",
        "checklist": [
            {"id":"proj-ws-1","text":"Defined the WebSocket message types as a typed protocol (connect, operation, ack, cursor, reconnect)","weight":20},
            {"id":"proj-ws-2","text":"Described how the server broadcasts an edit from User A to all other connected users on the same document","weight":20},
            {"id":"proj-ws-3","text":"Explained the reconnection strategy with sequence IDs to replay missed operations","weight":20},
            {"id":"proj-ws-4","text":"Addressed conflict resolution (Operational Transform or CRDT) at a conceptual level","weight":20},
            {"id":"proj-ws-5","text":"Described how sticky sessions or a pub/sub layer (Redis) would be used when multiple WebSocket servers are running","weight":20},
        ],
        "hints": [
            "Think about the message envelope first: {type, docId, userId, operation, seq}.",
            "With multiple backend processes, a single user's messages may hit different servers — a Redis pub/sub channel per document syncs them.",
            "Reconnection + sequence ID is simpler than full OT for most cases: client sends last-seen seq, server replays delta.",
        ]
    },

    "scaling/caching.json": {
        "brief": "## Project: Design a Production Caching Strategy for an E-Commerce Platform\n\nYour e-commerce platform serves 5M DAU. The DB is overwhelmed during product-page spikes and flash sales. Design the complete caching layer.\n\n**Your task:** Design the caching architecture for product pages, sessions, and inventory counts. For each cached object specify: what is cached, TTL, invalidation strategy, and what happens on a cache miss.",
        "checklist": [
            {"id":"proj-cache-1","text":"Chose Redis and justified it over Memcached for this use case","weight":10},
            {"id":"proj-cache-2","text":"Defined cache-aside strategy for product pages with appropriate TTL and event-based invalidation on update","weight":20},
            {"id":"proj-cache-3","text":"Designed session caching with TTL equal to session timeout and instructions for cross-instance sharing","weight":15},
            {"id":"proj-cache-4","text":"Addressed cache stampede risk for the flash-sale scenario and chose a mitigation (jitter, mutex, XFetch)","weight":20},
            {"id":"proj-cache-5","text":"Described what happens on a total cache failure (Redis down) — does the app degrade gracefully?","weight":20},
            {"id":"proj-cache-6","text":"Identified at least one anti-pattern to avoid (e.g. caching non-deterministic prices for too long)","weight":15},
        ],
        "hints": [
            "Flash sales = many simultaneous cache misses on the same hot key. Jitter on TTL and probabilistic refresh are your friends.",
            "Cache for reads, invalidate on writes. Product updates trigger cache.delete(key) immediately.",
            "Design for the cache being unavailable: the app should fall back to the DB with reduced throughput, not crash.",
        ]
    },

    "cloud-devops/docker.json": {
        "brief": "## Project: Production Docker Architecture for a Microservices App\n\nYou're containerising a three-service application: a React frontend (nginx), a Node.js API, and a PostgreSQL database for local development and production.\n\n**Your task:** Design the Docker and docker-compose architecture. For each service specify the Dockerfile approach, networking, environment handling, and health checks.",
        "checklist": [
            {"id":"proj-docker-1","text":"Designed a multi-stage Dockerfile for the Node.js API: build stage installs deps + compiles, production stage copies only the dist","weight":20},
            {"id":"proj-docker-2","text":"Added HEALTHCHECK to the API service and explained what it checks and how docker-compose uses it","weight":15},
            {"id":"proj-docker-3","text":"Used named volumes for Postgres data and explained why a bind mount would be wrong in production","weight":15},
            {"id":"proj-docker-4","text":"Passed secrets (DB_PASSWORD, API_KEY) via environment variables from a .env file, not hardcoded","weight":15},
            {"id":"proj-docker-5","text":"Pinned all image tags to immutable SHA digests (or specific versions) and explained why 'latest' is risky","weight":20},
            {"id":"proj-docker-6","text":"Described a container restart policy and what signals (SIGTERM → graceful, SIGKILL → force) mean for the app","weight":15},
        ],
        "hints": [
            "Multi-stage Dockerfiles keep production images small — the final stage only needs the runtime, not the build tools.",
            "HEALTHCHECK lets docker-compose and Kubernetes know when a container is actually ready, not just running.",
            "Never hardcode secrets in Dockerfiles or docker-compose.yml — they end up in image layers and git history.",
        ]
    },
}


# ─────────────────────────────────────────────────────────────────────────────
#  GUIDE EXPANSIONS for thin topics (<5000 chars after enrichment)
# ─────────────────────────────────────────────────────────────────────────────
GUIDE_EXPANSIONS: dict[str, str] = {

    "angular/angular-signals.json": """

---

## Signals in Depth — How They Work

Angular Signals are synchronous reactive primitives. Unlike RxJS observables, which are lazy and asynchronous, signals execute synchronously and Angular's change detector can precisely track which components depend on which signals.

```typescript
// Signal creation
const count = signal(0);                        // WritableSignal<number>
const doubled = computed(() => count() * 2);    // Signal<number> (derived)

// Reading always uses ()
console.log(count());    // 0
console.log(doubled());  // 0

// Writing
count.set(5);
count.update(v => v + 1);  // 6

// Effect: runs when any read signal changes
effect(() => {
  console.log(`count is now ${count()}`);    // re-runs on every count change
});
```

**Why signals beat zone.js for performance:**

```
Traditional zone.js:      Signals:
Any async event           Only components that READ the changed signal
      ↓                             ↓
Check ALL components      Those specific components re-render
(even if nothing changed)
```

## Converting Observables to Signals

The `toSignal()` function subscribes to an Observable and exposes its latest value as a Signal:

```typescript
import { toSignal } from '@angular/core/rxjs-interop';

// In a component:
readonly user$ = this.userService.currentUser$; // Observable<User>
readonly user = toSignal(this.user$);           // Signal<User | undefined>

// Template: {{ user()?.name }}  — no async pipe needed
```

## Signal-based Component Pattern

```typescript
@Component({
  template: `
    @if (products().length > 0) {
      @for (p of products(); track p.id) {
        <div>{{ p.name }} — {{ p.price | currency }}</div>
      }
    } @else {
      <p>Loading...</p>
    }
  `
})
export class ProductListComponent {
  // inject the store service that exposes a signal
  private store = inject(ProductStore);
  readonly products = this.store.products; // Signal<Product[]>

  readonly totalValue = computed(() =>
    this.products().reduce((sum, p) => sum + p.price, 0)
  );
}
```

## Signal vs Observable: When to Use Which

| Scenario | Use Signal | Use Observable |
|---|---|---|
| Synchronous UI state (counters, toggles, form state) | ✅ | ❌ |
| HTTP requests, WebSocket streams, time-based events | ❌ | ✅ |
| Derived / computed values from other state | ✅ (computed) | ✅ (switchMap) |
| Global store shared across components | ✅ (service holding signals) | ✅ (BehaviorSubject) |

""",

    "angular/angular-forms.json": """

---

## Reactive Forms Deep Dive

Reactive forms give you full programmatic control over your form model.

```typescript
// form.component.ts
import { FormBuilder, Validators, AbstractControl } from '@angular/forms';

@Component({...})
export class RegistrationForm {
  private fb = inject(FormBuilder);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    age: [null as number | null, [Validators.min(18), Validators.max(120)]],
  });

  // Programmatic access
  get emailCtrl(): AbstractControl { return this.form.get('email')!; }

  submit() {
    if (this.form.invalid) return;  // guard
    const { email, password, age } = this.form.getRawValue();
    // send to service
  }

  prefill(user: User) {
    this.form.patchValue({ email: user.email, age: user.age });
  }

  reset() {
    this.form.reset();  // clears values AND marks as pristine/untouched
  }
}
```

```html
<!-- template -->
<form [formGroup]="form" (ngSubmit)="submit()">
  <input formControlName="email" type="email">
  <div *ngIf="emailCtrl.invalid && emailCtrl.touched">
    {{ emailCtrl.errors?.['required'] ? 'Required' : 'Invalid email' }}
  </div>

  <input formControlName="password" type="password">

  <button type="submit" [disabled]="form.invalid">Register</button>
</form>
```

## Template-driven Forms

Template-driven forms use directives in the template to sync with a model object:

```typescript
@Component({
  template: `
    <form #f="ngForm" (ngSubmit)="submit(f)">
      <input name="username" [(ngModel)]="model.username" required>
      <span *ngIf="f.submitted && !model.username">Required</span>
      <button type="submit">Submit</button>
    </form>
  `
})
export class SimpleForm {
  model = { username: '' };
  submit(form: NgForm) {
    if (form.valid) console.log(this.model);
  }
}
```

## Reactive vs Template-Driven: When to Choose

| Criteria | Reactive | Template-driven |
|---|---|---|
| Complex validation logic | ✅ (in TS, testable) | ❌ (scattered in template) |
| Programmatic value changes | ✅ (patchValue/setValue) | ❌ (awkward) |
| Simple forms (login, search) | Overkill | ✅ |
| Unit testability | ✅ | ❌ |

""",

    "angular/angular-routing.json": """

---

## Router Deep Dive

Angular Router maps URL paths to components and manages the browser history API.

```typescript
// app.routes.ts
export const routes: Routes = [
  { path: '', component: HomeComponent },
  {
    path: 'products',
    component: ProductsComponent,
    children: [
      { path: ':id', component: ProductDetailComponent }
    ]
  },
  // Lazy-loaded feature module
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.routes').then(m => m.ADMIN_ROUTES),
    canActivate: [AuthGuard]
  },
  { path: '**', redirectTo: '' }  // wildcard fallback
];
```

## Guards

```typescript
// auth.guard.ts
export const AuthGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isLoggedIn()) return true;
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

// CanDeactivate: prevent leaving with unsaved changes
export const UnsavedGuard: CanDeactivateFn<EditComponent> = (component) => {
  return component.hasUnsavedChanges()
    ? confirm('You have unsaved changes. Leave anyway?')
    : true;
};
```

## Router Link and Navigation

```html
<!-- Declarative -->
<a routerLink="/products/42" routerLinkActive="active">Product 42</a>
<a [routerLink]="['/products', product.id]">Dynamic link</a>
```

```typescript
// Programmatic
const router = inject(Router);
router.navigate(['/products', id], { queryParams: { tab: 'details' } });
router.navigate(['..'], { relativeTo: route });  // go up one level
```

## Reading Route Params

```typescript
// Snapshot (static — use when component is not reused)
const id = route.snapshot.paramMap.get('id');

// Observable (reactive — use when the same component handles param changes)
route.paramMap.pipe(
  map(p => p.get('id')),
  switchMap(id => this.productService.getById(id!))
).subscribe(product => this.product = product);
```

""",

    "angular/angular-standalone.json": """

---

## Standalone Architecture Deep Dive

Standalone components eliminate `NgModule` entirely. Everything is imported explicitly at the component level.

```typescript
// standalone component
@Component({
  standalone: true,
  selector: 'app-profile',
  imports: [
    CommonModule,          // *ngIf, *ngFor
    RouterModule,          // routerLink
    ReactiveFormsModule,   // formGroup
    AvatarComponent,       // another standalone component
  ],
  template: `...`
})
export class ProfileComponent { }
```

## Bootstrapping a Standalone App

```typescript
// main.ts — no AppModule
bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes, withPreloading(PreloadAllModules)),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideAnimations(),
    { provide: ErrorHandler, useClass: GlobalErrorHandler }
  ]
});
```

## Migrating from NgModule to Standalone

Angular provides a schematic:
```bash
ng generate @angular/core:standalone
```
It converts all components in a module to standalone, removes the module, and updates all imports automatically.

## Lazy Loading with Standalone Routes

```typescript
export const FEATURE_ROUTES: Routes = [
  {
    path: '',
    component: FeatureShellComponent,
    children: [
      { path: 'list', loadComponent: () => import('./list.component').then(m => m.ListComponent) },
      { path: ':id', loadComponent: () => import('./detail.component').then(m => m.DetailComponent) }
    ]
  }
];
```

**Benefit:** each route's component is code-split automatically — the browser only downloads it when the user navigates there.

## Testing Standalone Components

```typescript
TestBed.configureTestingModule({
  imports: [ProfileComponent],  // import the component itself, not a module
  providers: [
    { provide: UserService, useValue: mockUserService }
  ]
});
```

Standalone components are simpler to test because only their declared `imports` are in scope — no module-wide transitive imports.

""",

    "dsa-java/dsa-java-sorting.json": """

# DSA in Java: Sorting Algorithms

## What Is Sorting?

Sorting arranges elements of a dataset into a specific order. It is the foundation for binary search, database indexes, and efficient statistical computations.

**Why it matters:** Many algorithms that would be O(n²) on unsorted data become O(n log n) after a single sort. Choosing the right algorithm depends on input size, memory constraints, and stability requirements.

---

## Core Sorting Algorithms

### 1. Merge Sort — O(n log n), Stable

Divide the array in half, recursively sort both halves, merge them back in order.

```java
void mergeSort(int[] a, int lo, int hi) {
    if (hi - lo < 2) return;               // base case: 0 or 1 element
    int mid = (lo + hi) / 2;
    mergeSort(a, lo, mid);                 // sort left half
    mergeSort(a, mid, hi);                 // sort right half
    merge(a, lo, mid, hi);                 // merge both halves
}

void merge(int[] a, int lo, int mid, int hi) {
    int[] tmp = Arrays.copyOfRange(a, lo, hi);
    int i = 0, j = mid - lo, k = lo;
    while (i < mid - lo && j < hi - lo)
        a[k++] = tmp[i] <= tmp[j] ? tmp[i++] : tmp[j++];
    while (i < mid - lo) a[k++] = tmp[i++];
    while (j < hi - lo)  a[k++] = tmp[j++];
}
```

**Stable:** equal elements preserve their original order. **Trade-off:** requires O(n) auxiliary space.

---

### 2. Quick Sort — O(n log n) average, O(n²) worst

Pick a pivot, partition so everything < pivot is left, > pivot is right, recurse.

```java
void quickSort(int[] a, int lo, int hi) {
    if (lo >= hi) return;
    int pi = partition(a, lo, hi);   // pivot is now in its final position
    quickSort(a, lo, pi - 1);
    quickSort(a, pi + 1, hi);
}

int partition(int[] a, int lo, int hi) {
    int pivot = a[hi], i = lo - 1;
    for (int j = lo; j < hi; j++)
        if (a[j] <= pivot) swap(a, ++i, j);
    swap(a, i + 1, hi);
    return i + 1;
}
```

**Randomised pivot** eliminates worst-case O(n²) in practice. Quick sort is typically faster than merge sort due to cache locality despite the same asymptotic class.

---

### 3. Insertion Sort — O(n²) worst, O(n) best (nearly sorted)

Builds the sorted array one element at a time by inserting each element into its correct position.

```java
void insertionSort(int[] a) {
    for (int i = 1; i < a.length; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) a[j + 1] = a[j--];
        a[j + 1] = key;
    }
}
```

**Best for:** nearly sorted arrays or small n (< 20). Also used as the base case for hybrid algorithms like TimSort.

---

### 4. Heap Sort — O(n log n), In-place, Not stable

Build a max-heap, then repeatedly extract the maximum to the end.

```java
void heapSort(int[] a) {
    int n = a.length;
    // Build max-heap
    for (int i = n / 2 - 1; i >= 0; i--) heapify(a, n, i);
    // Extract elements
    for (int i = n - 1; i > 0; i--) {
        swap(a, 0, i);          // move max to end
        heapify(a, i, 0);       // restore heap property
    }
}

void heapify(int[] a, int n, int i) {
    int largest = i, l = 2*i+1, r = 2*i+2;
    if (l < n && a[l] > a[largest]) largest = l;
    if (r < n && a[r] > a[largest]) largest = r;
    if (largest != i) { swap(a, i, largest); heapify(a, n, largest); }
}
```

---

### 5. Java's Built-in Sort

Always prefer Java's built-in sort for production code:

```java
Arrays.sort(arr);                          // primitives — dual-pivot quick sort
Arrays.sort(objs, Comparator.naturalOrder()); // objects — TimSort (stable)
List<String> list = ...;
Collections.sort(list, String::compareTo);    // also TimSort
```

---

## Comparison Table

| Algorithm | Best | Average | Worst | Space | Stable |
|---|---|---|---|---|---|
| Merge Sort | O(n log n) | O(n log n) | O(n log n) | O(n) | ✅ Yes |
| Quick Sort | O(n log n) | O(n log n) | O(n²) | O(log n) | ❌ No |
| Insertion Sort | O(n) | O(n²) | O(n²) | O(1) | ✅ Yes |
| Heap Sort | O(n log n) | O(n log n) | O(n log n) | O(1) | ❌ No |
| TimSort (Java) | O(n) | O(n log n) | O(n log n) | O(n) | ✅ Yes |

---

## When to Use Which

- **General use** → `Arrays.sort()` (TimSort, already optimal)
- **Need stable + guaranteed O(n log n)** → Merge Sort
- **In-place, space constrained** → Heap Sort
- **Nearly sorted data** → Insertion Sort or TimSort
- **Interview** → Quick Sort (shows knowledge of partitioning)

""",
}


# ─────────────────────────────────────────────────────────────────────────────
#  HELPERS
# ─────────────────────────────────────────────────────────────────────────────

def replace_last_n_mcqs(questions: list[dict], replacements: list[dict], n: int = 5) -> list[dict]:
    """Replace the last n pure-MCQ questions with richer variants."""
    adv = {'codeOutput', 'order', 'match', 'multi', 'fillBlank'}
    # Find indices of trailing MCQs
    mcq_indices = [i for i, q in enumerate(questions) if q.get('type') == 'mcq']
    replace_idxs = set(mcq_indices[-n:]) if len(mcq_indices) >= n else set(mcq_indices)
    new_qs = [q for i, q in enumerate(questions) if i not in replace_idxs]
    new_qs.extend(replacements)
    return new_qs


def patch_topic(fp: Path, question_upgrades, project_upgrade, guide_expansion) -> bool:
    data = json.loads(fp.read_text(encoding='utf-8'))
    changed = False

    # 1. Questions
    if question_upgrades:
        qs = data.get('questions', []) or []
        adv = {'codeOutput', 'order', 'match', 'multi', 'fillBlank'}
        existing_ids = {q.get('id') for q in qs}
        new_q_ids = {q['id'] for q in question_upgrades}
        if not new_q_ids.issubset(existing_ids):
            # Replace last 5 MCQs with the richer questions
            data['questions'] = replace_last_n_mcqs(qs, question_upgrades, n=5)
            changed = True

    # 2. Project
    if project_upgrade:
        proj = data.get('project') or {}
        brief = proj.get('brief', '')
        checklist = proj.get('checklist') or []
        if len(checklist) < 5 or brief.startswith('TODO') or not brief.strip():
            data['project'] = {
                **proj,
                'brief': project_upgrade['brief'],
                'checklist': project_upgrade['checklist'],
                'hints': project_upgrade.get('hints', proj.get('hints', [])),
            }
            changed = True

    # 3. Guide expansion
    if guide_expansion:
        guide = data.get('guide', '')
        if len(guide) < 7000 and guide_expansion.strip()[:40] not in guide:
            data['guide'] = guide + guide_expansion
            changed = True

    if changed:
        fp.write_text(json.dumps(data, ensure_ascii=True, indent=2) + '\n', encoding='utf-8')
    return changed


def main() -> None:
    total = patched = 0
    # Collect all files that need work
    all_keys = set(QUESTION_UPGRADES) | set(PROJECT_UPGRADES) | set(GUIDE_EXPANSIONS)
    for rel in sorted(all_keys):
        fp = ROOT / rel
        if not fp.exists():
            print(f'  MISSING: {rel}')
            continue
        total += 1
        changed = patch_topic(
            fp,
            QUESTION_UPGRADES.get(rel),
            PROJECT_UPGRADES.get(rel),
            GUIDE_EXPANSIONS.get(rel),
        )
        status = 'PATCHED' if changed else 'SKIP'
        print(f'  {status}: {rel}')
        if changed:
            patched += 1

    print(f'\nDone: {patched}/{total} topics upgraded.')


if __name__ == '__main__':
    main()


