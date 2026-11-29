"""Integration tests; run only with Docker available and image pre-pulled."""
import unittest
from server import evaluate

class DockerTests(unittest.TestCase):
    def test_correct_java(self):
        r = evaluate(217, "class Solution { public boolean containsDuplicate(int[] a) { java.util.Set<Integer> s = new java.util.HashSet<>(); for(int x:a) if(!s.add(x)) return true; return false; } }")
        self.assertEqual(r["status"], "passed", r)
    def test_incorrect_java(self):
        r = evaluate(217, "class Solution { public boolean containsDuplicate(int[] a) { return false; } }")
        self.assertEqual(r["status"], "wrong_answer", r)
    def test_compile_error(self):
        self.assertEqual(evaluate(217, "class Solution { broken }")["status"], "compile_error")
    def test_infinite_loop(self):
        self.assertEqual(evaluate(217, "class Solution { public boolean containsDuplicate(int[] a) { while(true) {} } }")["status"], "timeout")

if __name__ == "__main__":
    unittest.main()
