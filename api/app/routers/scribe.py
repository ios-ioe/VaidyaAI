from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.config import settings
from app.models.consultation import (
    GenerateNotesRequest,
    GenerateNotesResponse,
    LabelSpeakersRequest,
    LabelSpeakersResponse,
    TranscribeResponse,
)
from app.services.llm_service import LlmError, generate_case_note, label_speakers
from app.services.stt_service import SttError, transcribe

# main.py mounts this with prefix="/api" -> /api/scribe/...
router = APIRouter(prefix="/scribe", tags=["scribe"])


@router.post("/transcribe", response_model=TranscribeResponse)
async def transcribe_audio(
    file: UploadFile = File(...),
    language: str | None = Form(None),  # "en" | "ne" | "hi" | "auto"/None
):
    data = await file.read()
    if not data:
        raise HTTPException(400, "The audio file is empty.")
    if len(data) > settings.max_audio_mb * 1024 * 1024:
        raise HTTPException(413, f"Audio is larger than {settings.max_audio_mb} MB. Record in shorter parts.")

    lang = None if language in (None, "", "auto") else language
    try:
        text = await transcribe(data, file.filename or "audio.webm", lang)
    except SttError as e:
        raise HTTPException(502, str(e))

    if not text.strip():
        raise HTTPException(422, "No speech detected in the recording.")
    return TranscribeResponse(transcript=text.strip(), language=lang or "auto", provider=settings.stt_provider)


@router.post("/label-speakers", response_model=LabelSpeakersResponse)
async def label_speakers_endpoint(req: LabelSpeakersRequest):
    try:
        turns = await label_speakers(req.transcript)
    except LlmError as e:
        raise HTTPException(502, str(e))
    return LabelSpeakersResponse(turns=turns, model=settings.mistral_model)


@router.post("/generate-notes", response_model=GenerateNotesResponse)
async def generate_notes(req: GenerateNotesRequest):
    try:
        note = await generate_case_note(req.transcript, req.patient_context)
    except LlmError as e:
        raise HTTPException(502, str(e))
    return GenerateNotesResponse(note=note, model=settings.mistral_model)
