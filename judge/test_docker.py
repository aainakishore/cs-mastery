"""Integration tests; run only with Docker available and image pre-pulled."""
import unittest
from server import evaluate
from production_reference import REFERENCE
from interview_reference import REFERENCE as INTERVIEW_REFERENCE

class DockerTests(unittest.TestCase):
    def test_interview_reference_implementations(self):
        for pid,source in INTERVIEW_REFERENCE.items():
            with self.subTest(problem=pid):
                result=evaluate(pid,source)
                self.assertEqual(result['status'],'passed',result)
    def test_production_reference_implementations(self):
        for pid,source in REFERENCE.items():
            with self.subTest(problem=pid):
                r=evaluate(pid,source)
                self.assertEqual(r['status'],'passed',r)
    def test_production_rejects_wrong_implementation(self):
        r=evaluate(10004,'class Solution { Solution(int s){} boolean reserve(int q){return true;} int remaining(){return 0;} }')
        self.assertEqual(r['status'],'wrong_answer',r)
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
