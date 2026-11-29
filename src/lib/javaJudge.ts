import { INTERVIEW_STARTERS } from './interviewBank'
import { ENGINEERING_STARTERS } from './engineeringBank'
export type CaseStatus = 'passed' | 'wrong_answer' | 'compile_error' | 'runtime_error' | 'timeout' | 'output_limit' | 'runner_error'
export interface JudgeCase {
  label: string
  status: CaseStatus
  expected?: string
  actual?: string
  detail?: string
}
export interface JudgeResult {
  problemId: number
  passed: number
  total: number
  status: CaseStatus
  cases: JudgeCase[]
}
export const JAVA_STARTERS: Record<number, string> = {
  ...ENGINEERING_STARTERS,
  ...INTERVIEW_STARTERS,
  217: 'import java.util.*;\nclass Solution {\n    public boolean containsDuplicate(int[] nums) {\n        // TODO\n        return false;\n    }\n}',
  1: 'import java.util.*;\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // TODO\n        return new int[0];\n    }\n}',
  242: 'import java.util.*;\nclass Solution {\n    public boolean isAnagram(String s, String t) {\n        // TODO\n        return false;\n    }\n}',
  125: 'class Solution {\n    public boolean isPalindrome(String s) {\n        // TODO\n        return false;\n    }\n}',
  283: 'class Solution {\n    public void moveZeroes(int[] nums) {\n        // TODO\n    }\n}',
  704: 'class Solution {\n    public int search(int[] nums, int target) {\n        // TODO\n        return -1;\n    }\n}',
  20: 'import java.util.*;\nclass Solution {\n    public boolean isValid(String s) {\n        // TODO\n        return false;\n    }\n}',
  206: 'class Solution {\n    // ListNode is provided by the judge.\n    public ListNode reverseList(ListNode head) {\n        // TODO\n        return head;\n    }\n}',
}
const statuses = new Set(['passed','wrong_answer','compile_error','runtime_error','timeout','output_limit','runner_error'])
export function isJudgeResult(value: unknown, problemId: number): value is JudgeResult {
  if (!value || typeof value !== 'object') return false
  const r = value as JudgeResult
  return r.problemId === problemId && Number.isInteger(r.total) && r.total > 0 &&
    Number.isInteger(r.passed) && r.passed >= 0 && r.passed <= r.total &&
    statuses.has(r.status) && Array.isArray(r.cases) && r.cases.length <= r.total &&
    r.cases.every(c => c && typeof c.label === 'string' && statuses.has(c.status)) &&
    r.passed === r.cases.filter(c => c.status === 'passed').length &&
    (r.status === 'passed' ? r.passed === r.total : r.passed < r.total)
}
export async function runJava(problemId: number, source: string, signal?: AbortSignal): Promise<JudgeResult> {
  const response = await fetch('http://127.0.0.1:8765/judge', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ problemId, source }), credentials: 'omit', cache: 'no-store',
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(65000)]) : AbortSignal.timeout(65000),
  })
  if (!response.ok) throw new Error('Local judge returned HTTP ' + response.status)
  const data: unknown = await response.json()
  if (!isJudgeResult(data, problemId)) throw new Error('Invalid response from local judge')
  return data
}
