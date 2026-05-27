"""Domain-specific practice generators for the `security/` folder."""
from __future__ import annotations
from . import cwd, file_content, challenge, lab, practice


def gen_security_fundamentals() -> dict:
    scratch = "/home/student/sec-lab"
    files = {
        "auth.log": (
            "2026-01-15 10:00:01 sshd[1234]: Accepted password for alice from 10.0.0.5\n"
            "2026-01-15 10:00:11 sshd[1235]: Failed password for root from 1.2.3.4\n"
            "2026-01-15 10:00:13 sshd[1236]: Failed password for root from 1.2.3.4\n"
            "2026-01-15 10:00:15 sshd[1237]: Failed password for root from 1.2.3.4\n"
            "2026-01-15 10:00:17 sshd[1238]: Failed password for root from 1.2.3.4\n"
            "2026-01-15 10:00:19 sshd[1239]: Failed password for root from 1.2.3.4\n"
            "2026-01-15 10:00:21 sshd[1240]: Failed password for admin from 5.6.7.8\n"
            "2026-01-15 10:00:25 sshd[1241]: Accepted publickey for alice from 10.0.0.5\n"
        ),
        "owasp-top10.md": (
            "# OWASP Top 10 (2021)\n"
            "1. Broken Access Control\n"
            "2. Cryptographic Failures\n"
            "3. Injection (SQL, command, LDAP)\n"
            "4. Insecure Design\n"
            "5. Security Misconfiguration\n"
            "6. Vulnerable & Outdated Components\n"
            "7. Identification & Authentication Failures\n"
            "8. Software & Data Integrity Failures\n"
            "9. Security Logging & Monitoring Failures\n"
            "10. Server-Side Request Forgery (SSRF)\n"
        ),
        "policy.yml": (
            "iam_policy:\n"
            "  password_min_length: 12\n"
            "  password_require_symbols: true\n"
            "  mfa_required: true\n"
            "  session_max_minutes: 60\n"
            "  failed_login_lockout: 5\n"
            "secrets:\n"
            "  rotation_days: 90\n"
            "  store: aws_secrets_manager\n"
            "encryption:\n"
            "  at_rest: AES-256-GCM\n"
            "  in_transit: TLS 1.3\n"
        ),
        "vuln-scan.txt": (
            "CRITICAL CVE-2024-12345 openssl 1.1.1 -> upgrade to 3.0.13\n"
            "HIGH     CVE-2024-22222 nginx   1.18  -> upgrade to 1.24\n"
            "MEDIUM   CVE-2024-33333 postgres 14   -> patch to 14.10\n"
            "LOW      CVE-2024-44444 redis    6    -> upgrade to 7\n"
        ),
    }
    return practice(
        intro=(
            "Security fundamentals: auth log auditing, OWASP Top 10, IAM "
            "policies, vulnerability scanning.  Inspect four real-shaped "
            "artifacts."
        ),
        labs=[
            lab(
                "auth-audit",
                "🔍 Lab 1 · Auth log audit",
                "## Goal\nDetect brute-force attacks.\n\n**Commands:** `cat`, `grep`, `grep -c`, `awk`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("au-cd",       f"Move into the security lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("au-cat",      "Print `auth.log`.", expect_command=r"^cat\s+.*auth\.log"),
                    challenge("au-failed",   "Find every `Failed password` line.",
                              expect_command=r"grep\s+.*Failed\s+password.*auth\.log"),
                    challenge("au-count",    "COUNT failed-password attempts.",
                              expect_command=r"grep\s+-c\s+.*Failed\s+password.*auth\.log"),
                    challenge("au-root",     "Find every failed `root` login.",
                              expect_command=r"grep\s+.*\bfor\s+root\b.*auth\.log"),
                    challenge("au-ip",       "Find the attacker IP `1.2.3.4`.",
                              expect_command=r"grep\s+.*1\.2\.3\.4.*auth\.log"),
                    challenge("au-success",  "Find every `Accepted` login.",
                              expect_command=r"grep\s+.*\bAccepted\b.*auth\.log"),
                    challenge("au-pubkey",   "Find the `publickey` accepted entry.",
                              expect_command=r"grep\s+.*publickey.*auth\.log"),
                ],
            ),
            lab(
                "owasp",
                "📋 Lab 2 · OWASP Top 10",
                "## Goal\nGrep top vulns.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ow-cat",      "Print `owasp-top10.md`.", expect_command=r"^cat\s+.*owasp-top10\.md"),
                    challenge("ow-inject",  "Find the Injection entry.",
                              expect_command=r"grep\s+.*\bInjection\b.*owasp-top10\.md"),
                    challenge("ow-ssrf",    "Find the SSRF entry.",
                              expect_command=r"grep\s+.*\bSSRF\b.*owasp-top10\.md"),
                    challenge("ow-access",  "Find the Broken Access Control entry.",
                              expect_command=r"grep\s+.*Access\s+Control.*owasp-top10\.md"),
                    challenge("ow-crypto",  "Find the Cryptographic entry.",
                              expect_command=r"grep\s+.*Cryptographic.*owasp-top10\.md"),
                ],
            ),
            lab(
                "policy",
                "🛡 Lab 3 · IAM policy hardening",
                "## Goal\nGrep + tighten policy.\n\n**Commands:** `cat`, `grep`, `sed`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("pl-cat",      "Print `policy.yml`.", expect_command=r"^cat\s+.*policy\.yml"),
                    challenge("pl-mfa",     "Find the `mfa_required:` setting.",
                              expect_command=r"grep\s+.*mfa_required.*policy\.yml"),
                    challenge("pl-rotation","Find the `rotation_days:` setting.",
                              expect_command=r"grep\s+.*rotation_days.*policy\.yml"),
                    challenge("pl-tls",     "Find the `in_transit:` TLS setting.",
                              expect_command=r"grep\s+.*in_transit.*policy\.yml"),
                    challenge("pl-aes",     "Find the AES encryption setting.",
                              expect_command=r"grep\s+.*AES.*policy\.yml"),
                    challenge("pl-tighten", "Use `sed` to lower `session_max_minutes` from 60 to 30 in `policy.yml`.",
                              expect_command=r"sed\s+(-i[^\s]*\s+)?(-e\s+)?[\"']?s/session_max_minutes:\s*60/session_max_minutes:\s*30"),
                ],
            ),
            lab(
                "vuln-scan",
                "🐛 Lab 4 · Vulnerability scan",
                "## Goal\nGrep CVEs by severity.\n\n**Commands:** `cat`, `grep`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("vs-cat",      "Print `vuln-scan.txt`.", expect_command=r"^cat\s+.*vuln-scan\.txt"),
                    challenge("vs-critical", "Find every CRITICAL CVE.",
                              expect_command=r"grep\s+.*CRITICAL.*vuln-scan\.txt"),
                    challenge("vs-high",     "Find every HIGH CVE.",
                              expect_command=r"grep\s+.*\bHIGH\b.*vuln-scan\.txt"),
                    challenge("vs-cves",     "Find every `CVE-` identifier.",
                              expect_command=r"grep\s+.*CVE-.*vuln-scan\.txt"),
                    challenge("vs-count",    "COUNT all vulns.",
                              expect_command=r"grep\s+-c\s+CVE.*vuln-scan\.txt"),
                ],
            ),
        ],
    )


TOPIC_GENERATORS = {
    "security-fundamentals": gen_security_fundamentals,
}

