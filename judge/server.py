"""Local-only Java practice judge. Requires Docker and a pre-pulled JDK image."""
import json
import os
import selectors
import subprocess
import tempfile
import time
import uuid
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from production_cases import CASES as PRODUCTION_CASES, production_harness
from interview_cases import CASES as INTERVIEW_CASES

IMAGE = "eclipse-temurin:21-jdk"
MAX_SOURCE = 32768
MAX_BODY = 200000
MAX_OUTPUT = 8192
CASE_TIMEOUT = 8
ORIGINS = {"https://aainakishore.github.io", "http://localhost:5173", "http://127.0.0.1:5173"}

# Each expression is fixed server-side Java code, never derived from user input.
# First case is public; remaining cases are additional checks (not secret in a public repo).
CASES = {
    217: [
        ("example", "new Solution().containsDuplicate(new int[]{4,2,7,1,7})", "true"),
        ("unique", "new Solution().containsDuplicate(new int[]{1,2,3,4})", "false"),
        ("singleton", "new Solution().containsDuplicate(new int[]{0})", "false"),
        ("negative duplicate", "new Solution().containsDuplicate(new int[]{-8,0,-8})", "true"),
    ],
    1: [
        ("example", "pair(new Solution().twoSum(new int[]{2,7,11,15},9))", "[0, 1]"),
        ("same value", "pair(new Solution().twoSum(new int[]{3,3},6))", "[0, 1]"),
        ("negative", "pair(new Solution().twoSum(new int[]{-3,4,3,90},0))", "[0, 2]"),
        ("nonadjacent", "pair(new Solution().twoSum(new int[]{1,4,2,8},9))", "[0, 3]"),
    ],
    242: [
        ("example", 'new Solution().isAnagram("anagram","nagaram")', "true"),
        ("different", 'new Solution().isAnagram("rat","car")', "false"),
        ("frequency", 'new Solution().isAnagram("aab","abb")', "false"),
        ("length", 'new Solution().isAnagram("a","aa")', "false"),
    ],
    125: [
        ("example", 'new Solution().isPalindrome("A man, a plan, a canal: Panama")', "true"),
        ("not palindrome", 'new Solution().isPalindrome("race a car")', "false"),
        ("punctuation", 'new Solution().isPalindrome(" ")', "true"),
        ("digits", 'new Solution().isPalindrome("0P")', "false"),
    ],
    283: [
        ("example", "move(new int[]{0,1,0,3,12})", "[1, 3, 12, 0, 0]"),
        ("all zeros", "move(new int[]{0,0})", "[0, 0]"),
        ("unchanged", "move(new int[]{-1,2,3})", "[-1, 2, 3]"),
        ("stability", "move(new int[]{0,-2,0,1,-3})", "[-2, 1, -3, 0, 0]"),
    ],
    704: [
        ("example", "new Solution().search(new int[]{-1,0,3,5,9,12},9)", "4"),
        ("missing", "new Solution().search(new int[]{-1,0,3,5,9,12},2)", "-1"),
        ("first", "new Solution().search(new int[]{1,3,7},1)", "0"),
        ("singleton", "new Solution().search(new int[]{5},5)", "0"),
    ],
    20: [
        ("example", 'new Solution().isValid("([{}])")', "true"),
        ("crossed", 'new Solution().isValid("([)]")', "false"),
        ("early close", 'new Solution().isValid("]")', "false"),
        ("unclosed", 'new Solution().isValid("(()")', "false"),
        ("separate pairs", 'new Solution().isValid("()[]{}")', "true"),
    ],
    206: [
        ("example", "list(new Solution().reverseList(nodes(1,2,3)))", "[3, 2, 1]"),
        ("empty", "list(new Solution().reverseList(null))", "[]"),
        ("singleton", "list(new Solution().reverseList(nodes(7)))", "[7]"),
        ("repeated", "list(new Solution().reverseList(nodes(1,1,2,3)))", "[3, 2, 1, 1]"),
    ],
}

CASES.update(PRODUCTION_CASES)
CASES.update(INTERVIEW_CASES)

def harness(problem, expression):
    if problem in PRODUCTION_CASES or problem in INTERVIEW_CASES:
        return production_harness(expression)
    helpers = ""
    if problem == 1:
        helpers = "static String pair(int[] a) { java.util.Arrays.sort(a); return java.util.Arrays.toString(a); }"
    if problem == 283:
        helpers = "static String move(int[] a) { new Solution().moveZeroes(a); return java.util.Arrays.toString(a); }"
    if problem == 206:
        helpers = """
        static ListNode nodes(int... a) {
            ListNode head=null, tail=null;
            for(int v:a) { ListNode n=new ListNode(v); if(head==null) head=n; else tail.next=n; tail=n; }
            return head;
        }
        static String list(ListNode n) {
            java.util.ArrayList<Integer> a=new java.util.ArrayList<>();
            while(n!=null) { if(a.size()>=100) throw new IllegalStateException("Cycle or oversized list"); a.add(n.val); n=n.next; }
            return a.toString();
        }"""
    node = """class ListNode { int val; ListNode next;
      ListNode() {} ListNode(int v) { val=v; } ListNode(int v,ListNode n) { val=v; next=n; } }
    """ if problem == 206 else ""
    return node + "public class JudgeMain { " + helpers + " public static void main(String[] args) { System.out.println(" + expression + "); } }"

def limited_process(command, timeout=CASE_TIMEOUT):
    """Bound pipe output and wall time; caller removes the named container."""
    proc = subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL)
    output = bytearray()
    deadline = time.monotonic() + timeout
    try:
        with selectors.DefaultSelector() as sel:
            sel.register(proc.stdout, selectors.EVENT_READ)
            while True:
                left = deadline - time.monotonic()
                if left <= 0 or not sel.select(max(0, left)):
                    return "timeout", ""
                data = os.read(proc.stdout.fileno(), 4096)
                if not data:
                    break
                output.extend(data)
                if len(output) > MAX_OUTPUT:
                    return "output_limit", ""
        try:
            code = proc.wait(timeout=max(0.01, deadline - time.monotonic()))
        except subprocess.TimeoutExpired:
            return "timeout", ""
        out = output.decode("utf-8", errors="replace").strip()
        if code == 0:
            return "ok", out
        if code == 21:
            return "compile_error", out
        if code in (125, 126, 127):
            return "runner_error", out
        return "runtime_error", out
    finally:
        if proc.poll() is None:
            proc.kill()
        proc.wait()
        proc.stdout.close()

def run_case(problem, source, expression):
    name = "csm-judge-" + uuid.uuid4().hex
    with tempfile.TemporaryDirectory(prefix="csm-judge-") as tmp:
        root = Path(tmp)
        root.chmod(0o755)
        (root / "Solution.java").write_text(source, encoding="utf-8")
        (root / "JudgeMain.java").write_text(harness(problem, expression), encoding="utf-8")
        command = [
            "docker", "run", "--rm", "--pull=never", "--name", name,
            "--network=none", "--read-only", "--tmpfs", "/tmp:rw,nosuid,nodev,size=64m",
            "--memory=256m", "--memory-swap=256m", "--cpus=1", "--pids-limit=64",
            "--cap-drop=ALL", "--security-opt=no-new-privileges", "--user=65534:65534",
            "--log-driver=none", "--mount", "type=bind,source=" + str(root) + ",target=/src,readonly",
            IMAGE, "sh", "-c",
            "mkdir /tmp/classes && (javac -J-Xmx96m -J-XX:ActiveProcessorCount=1 -proc:none -d /tmp/classes /src/Solution.java /src/JudgeMain.java || exit 21) && exec java -Xmx64m -XX:ActiveProcessorCount=1 -cp /tmp/classes JudgeMain",
        ]
        try:
            return limited_process(command)
        except OSError:
            return "runner_error", "Docker unavailable. Start Docker and pull the JDK image."
        finally:
            try:
                subprocess.run(["docker", "rm", "-f", name], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=3, check=False)
            except (OSError, subprocess.TimeoutExpired):
                pass

def evaluate(problem, source, execute=run_case):
    results = []
    for index, (label, expression, expected) in enumerate(CASES[problem]):
        status, output = execute(problem, source, expression)
        if status == "ok":
            status = "passed" if output == expected else "wrong_answer"
        item = {"label": label, "status": status}
        if index == 0 and status in ("passed", "wrong_answer"):
            item.update(expected=expected, actual=output)
        if status in ("compile_error", "runner_error", "runtime_error"):
            item["detail"] = output[:2048]
        results.append(item)
        if status not in ("passed", "wrong_answer"):
            break
    passed = sum(r["status"] == "passed" for r in results)
    return {"problemId": problem, "passed": passed, "total": len(CASES[problem]), "cases": results,
            "status": "passed" if passed == len(CASES[problem]) else next(r["status"] for r in results if r["status"] != "passed")}

class Handler(BaseHTTPRequestHandler):
    def setup(self):
        super().setup()
        self.connection.settimeout(5)

    def allowed(self):
        return self.headers.get("Origin") in ORIGINS and self.headers.get("Host") in {"127.0.0.1:8765", "localhost:8765"}

    def reply(self, status, payload=None):
        data = json.dumps(payload).encode() if payload is not None else b""
        self.send_response(status)
        if self.allowed():
            self.send_header("Access-Control-Allow-Origin", self.headers["Origin"])
            self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        if data:
            self.wfile.write(data)

    def do_OPTIONS(self):
        self.reply(204 if self.allowed() and self.path == "/judge" else 403)

    def do_POST(self):
        if not self.allowed() or self.path != "/judge":
            self.reply(403, {"error": "Origin or endpoint not allowed"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= MAX_BODY or self.headers.get_content_type() != "application/json":
                raise ValueError()
            payload = json.loads(self.rfile.read(length))
            problem, source = payload["problemId"], payload["source"]
            if type(problem) is not int or problem not in CASES or not isinstance(source, str) or not source.strip() or len(source.encode()) > MAX_SOURCE:
                raise ValueError()
        except (ValueError, TypeError, KeyError, OSError):
            self.reply(400, {"error": "Invalid problem or Java source (max 32 KiB)"})
            return
        self.reply(200, evaluate(problem, source))

if __name__ == "__main__":
    print("CS Mastery judge on http://127.0.0.1:8765 (Ctrl+C to stop)", flush=True)
    with HTTPServer(("127.0.0.1", 8765), Handler) as server:
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
