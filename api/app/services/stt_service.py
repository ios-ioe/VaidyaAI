"""Speech-to-text. Provider is chosen with STT_PROVIDER (groq | local)."""
import asyncio
import os
import tempfile

from openai import AsyncOpenAI

from app.config import settings

# Hint so Whisper spells Ayurvedic vocabulary correctly.
VOCAB_PROMPT = (
    "Ayurvedic consultation. Terms: Vata, Pitta, Kapha, Prakriti, Vikriti, Agni, Ama, "
    "Nadi, Jihva, Panchakarma, Triphala, Ashwagandha, Guduchi, Churna, Kwatha."
)


class SttError(Exception):
    pass


async def _groq(data: bytes, filename: str, language: str | None) -> str:
    if not settings.groq_api_key:
        raise SttError("GROQ_API_KEY is not set on the server.")
    client = AsyncOpenAI(
        base_url="https://api.groq.com/openai/v1", api_key=settings.groq_api_key
    )
    kwargs = {"model": settings.whisper_model, "file": (filename, data), "prompt": VOCAB_PROMPT}
    if language:
        kwargs["language"] = language
    try:
        result = await client.audio.transcriptions.create(**kwargs)
    except Exception as e:  # rate limit, bad audio, network...
        raise SttError(f"Transcription service error: {e}") from e
    return result.text


_local_model = None


def _local_sync(data: bytes, filename: str, language: str | None) -> str:
    global _local_model
    try:
        from faster_whisper import WhisperModel
    except ImportError as e:
        raise SttError("Install faster-whisper to use STT_PROVIDER=local.") from e
    if _local_model is None:
        _local_model = WhisperModel(settings.local_whisper_size, device="cpu", compute_type="int8")
    suffix = os.path.splitext(filename)[1] or ".webm"
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as f:
        f.write(data)
        path = f.name
    try:
        segments, _ = _local_model.transcribe(path, language=language, initial_prompt=VOCAB_PROMPT)
        return " ".join(s.text.strip() for s in segments)
    finally:
        os.unlink(path)


async def transcribe(data: bytes, filename: str, language: str | None) -> str:
    if settings.stt_provider == "local":
        return await asyncio.to_thread(_local_sync, data, filename, language)
    return await _groq(data, filename, language)