from typing import Literal

from pydantic import BaseModel, Field

Speaker = Literal["doctor", "patient", "unknown"]


class TranscribeResponse(BaseModel):
    transcript: str
    language: str
    provider: str


class SpeakerTurn(BaseModel):
    speaker: Speaker = "unknown"
    text: str


class LabelSpeakersRequest(BaseModel):
    transcript: str = Field(min_length=20, max_length=60000)


class LabelSpeakersResponse(BaseModel):
    turns: list[SpeakerTurn]
    model: str


class GenerateNotesRequest(BaseModel):
    transcript: str = Field(min_length=20, max_length=60000)
    patient_context: str | None = Field(
        default=None, description="Optional known info: age, sex, known conditions."
    )


class CaseNote(BaseModel):
    """Structured Ayurvedic case note. Every field is optional on purpose:
    the scribe must leave a field empty rather than invent content."""

    chief_complaints: list[str] = []
    history_of_present_illness: str | None = None
    past_history: str | None = None
    ahara: str | None = None  # diet
    vihara: str | None = None  # lifestyle / activity
    nidra: str | None = None  # sleep
    agni: str | None = None  # appetite / digestion
    mala_mutra: str | None = None  # bowel / urine
    examination: str | None = None  # nadi, jihva, etc. only if stated
    probable_dosha_involvement: list[str] = []
    red_flags: list[str] = []
    plan_discussed: str | None = None
    unclear_items: list[str] = []  # things the AI was unsure about -> doctor reviews


class GenerateNotesResponse(BaseModel):
    note: CaseNote
    model: str
