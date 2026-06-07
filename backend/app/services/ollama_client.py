from __future__ import annotations

from collections.abc import Generator
from typing import Any

import ollama

from app.core.config import Settings, get_settings


class OllamaClient:
    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()
        try:
            self.client = ollama.Client(host=self.settings.ollama_base_url)
        except Exception:
            self.client = None

    def chat(self, messages: list[dict[str, str]]) -> str:
        response = self._chat(messages, stream=False)
        return self._extract_content(response).strip()

    def stream_chat(self, messages: list[dict[str, str]]) -> Generator[str, None, None]:
        response = self._chat(messages, stream=True)
        for chunk in response:
            content = self._extract_content(chunk)
            if content:
                yield content

    def _chat(self, messages: list[dict[str, str]], *, stream: bool) -> Any:
        options = {"temperature": self.settings.llm_temperature}
        if self.client is not None:
            return self.client.chat(
                model=self.settings.llm_model,
                messages=messages,
                stream=stream,
                options=options,
            )

        return ollama.chat(
            model=self.settings.llm_model,
            messages=messages,
            stream=stream,
            options=options,
        )

    @staticmethod
    def _extract_content(response: Any) -> str:
        if isinstance(response, dict):
            message = response.get("message", {})
            if isinstance(message, dict):
                return str(message.get("content") or "")
            return str(message or "")

        message = getattr(response, "message", None)
        if isinstance(message, dict):
            return str(message.get("content") or "")
        if message is not None:
            return str(getattr(message, "content", "") or "")

        return str(response or "")

