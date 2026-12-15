"""Mistral-powered steps (OpenAI-compatible API): speaker labeling and case notes."""
import re
from collections import Counter
from typing import Callable, TypeVar

from openai import AsyncOpenAI
from pydantic import BaseModel

from app.config import settings
from app.models.consultation import CaseNote, SpeakerTurn
from app.prompts.scribe import (
    SCRIBE_SYSTEM_PROMPT,
    SPEAKER_SYSTEM_PROMPT,
    build_speaker_message,
    build_user_message,
)

T = TypeVar("T")


class LlmError(Exception):
    pass


def _strip_fences(text: str) -> str:
    text = text.strip()
    text = re.sub(r"^```(?:json)?\s*", "", text)
    return re.sub(r"\s*```$", "", text)


def _client() -> AsyncOpenAI:
    if not settings.mistral_api_key:
        raise LlmError("MISTRAL_API_KEY is not set on the server.")
    return AsyncOpenAI(base_url="https://api.mistral.ai/v1", api_key=settings.mistral_api_key)


async def _chat_json(messages: list[dict], validate: Callable[[str], T]) -> T:
    """Ask the model for JSON, validate it, and retry once if it is not acceptable.
    `validate` raises ValueError (pydantic's ValidationError is one) to reject."""
    client = _client()
    last_error: Exception | None = None
    for _ in range(2):
        try:
            resp = await client.chat.completions.create(
                model=settings.mistral_model,
                messages=messages,
                temperature=0.1,
                response_format={"type": "json_object"},
            )
        except Exception as e:
            raise LlmError(f"Language model service error: {e}") from e

        raw = resp.choices[0].message.content or ""
        try:
            return validate(_strip_fences(raw))
        except ValueError as e:
            last_error = e
            messages = messages + [
                {"role": "assistant", "content": raw},
                {"role": "user", "content": f"That response was not acceptable: {e}. Return corrected JSON only."},
            ]
    raise LlmError(f"Model returned an invalid response twice: {last_error}")


# ---------- case note ----------
async def generate_case_note(transcript: str, patient_context: str | None = None) -> CaseNote:
    messages = [
        {"role": "system", "content": SCRIBE_SYSTEM_PROMPT},
        {"role": "user", "content": build_user_message(transcript, patient_context)},
    ]
    return await _chat_json(messages, CaseNote.model_validate_json)


# ---------- speaker labeling ----------
class _Turns(BaseModel):
    turns: list[SpeakerTurn]


def _words(text: str) -> list[str]:
    return re.findall(r"\w+", text.lower())


def words_preserved(original: str, turns: list[SpeakerTurn], threshold: float = 0.97) -> bool:
    """Safety check: labeling may only insert speaker changes. If the model dropped,
    added or rewrote words, reject the result instead of showing altered clinical text."""
    a = _words(original)
    b = _words(" ".join(t.text for t in turns))
    if not a or not b:
        return False
    overlap = sum((Counter(a) & Counter(b)).values())
    return 2 * overlap / (len(a) + len(b)) >= threshold


async def label_speakers(transcript: str) -> list[SpeakerTurn]:
    messages = [
        {"role": "system", "content": SPEAKER_SYSTEM_PROMPT},
        {"role": "user", "content": build_speaker_message(transcript)},
    ]

    def validate(raw: str) -> list[SpeakerTurn]:
        turns = [t for t in _Turns.model_validate_json(raw).turns if t.text.strip()]
        if not turns:
            raise ValueError("no turns were returned")
        if not words_preserved(transcript, turns):
            raise ValueError("the wording was changed or text was dropped; keep every word exactly as written")
        return turns

    return await _chat_json(messages, validate)
