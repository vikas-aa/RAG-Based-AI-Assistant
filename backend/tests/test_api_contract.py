from __future__ import annotations

import unittest

from fastapi.testclient import TestClient

from main import app


class ApiContractTests(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(app)

    def test_health_endpoint(self) -> None:
        response = self.client.get("/api/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ok")

    def test_creator_question_does_not_call_llm(self) -> None:
        response = self.client.post("/api/chat", json={"message": "Who created you?"})

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["response"], "My creator is VIKAS GUPTA.")
        self.assertEqual(payload["sources"], [])

    def test_blank_chat_message_is_rejected(self) -> None:
        response = self.client.post("/api/chat", json={"message": "   "})

        self.assertEqual(response.status_code, 422)


if __name__ == "__main__":
    unittest.main()
