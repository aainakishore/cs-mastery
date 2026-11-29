import unittest
from server import CASES, evaluate, harness, limited_process
import sys

class JudgeTests(unittest.TestCase):
    def test_bank(self):
        self.assertEqual(set(CASES), {217,1,242,125,283,704,20,206})
        for pid, cases in CASES.items():
            for _, expr, _ in cases:
                self.assertIn(expr, harness(pid, expr))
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
