import unittest
from server import CASES, evaluate, harness, limited_process
from production_cases import CASES as PRODUCTION_CASES
import sys
import json
from pathlib import Path

class JudgeTests(unittest.TestCase):
    def test_bank(self):
        self.assertEqual(set(CASES), {217,1,242,125,283,704,20,206} | set(PRODUCTION_CASES))
        for pid, cases in CASES.items():
            for _, expr, _ in cases:
                self.assertIn(expr, harness(pid, expr))
    def test_production_bank(self):
        self.assertEqual(set(PRODUCTION_CASES), set(range(10001,10007)))
        for pid,cases in PRODUCTION_CASES.items():
            self.assertEqual(len(cases),4)
            self.assertEqual(len({c[0] for c in cases}),4)
            self.assertIn('static Object run()',harness(pid,cases[0][1]))
    def test_frontend_backend_contract(self):
        path=Path(__file__).resolve().parent.parent / 'src/lib/engineeringBank.ts'
        text=path.read_text(encoding='utf-8')
        bank=json.loads(text.split('export const ENGINEERING_LABS = ',1)[1].split(' as const',1)[0])
        self.assertEqual(set(PRODUCTION_CASES),{lab['id'] for lab in bank})
        for lab in bank:
            cases=PRODUCTION_CASES[lab['id']]
            self.assertEqual(lab['caseNames'],[c[0] for c in cases])
            self.assertEqual(lab['example'],cases[0][1])
            self.assertEqual(lab['expected'],cases[0][2])
    def test_wrong_answer(self):
        result = evaluate(217, "ignored", lambda *_: ("ok", "false"))
        self.assertEqual(result["passed"], 2)
        self.assertEqual(result["status"], "wrong_answer")
        self.assertNotIn("expected", result["cases"][1])
    def test_compile_error(self):
        result = evaluate(217, "ignored", lambda *_: ("compile_error", "invalid"))
        self.assertEqual(result["status"], "compile_error")
        self.assertEqual(len(result["cases"]), 1)
    def test_limits(self):
        self.assertEqual(limited_process([sys.executable, "-c", "while True: pass"], .2)[0], "timeout")
        self.assertEqual(limited_process([sys.executable, "-c", "print('x'*100000)"])[0], "output_limit")

if __name__ == "__main__":
    unittest.main()
