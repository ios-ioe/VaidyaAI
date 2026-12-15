import asyncio
from types import SimpleNamespace

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.models.consultation import CaseNote, SpeakerTurn
from app.routers import scribe
from app.services import llm_service

app = FastAPI()
app.include_router(scribe.router, prefix="/api")
client = TestClient(app)

TRANSCRIPT = "How is your digestion now? It is better but I feel bloated after dinner."


# ---------- endpoints ----------
def test_transcribe_ok(monkeypatch):
    async def fake(data, name, lang):
        return "  patient has headache for three days  "
    monkeypatch.setattr(scribe, "transcribe", fake)
    r = client.post("/api/scribe/transcribe", files={"file": ("a.webm", b"123", "audio/webm")}, data={"language": "auto"})
    assert r.status_code == 200
    assert r.json()["transcript"] == "patient has headache for three days"


def test_transcribe_empty_file():
    r = client.post("/api/scribe/transcribe", files={"file": ("a.webm", b"", "audio/webm")})
    assert r.status_code == 400


def test_label_speakers_endpoint(monkeypatch):
    async def fake(t):
        return [SpeakerTurn(speaker="doctor", text="How is your digestion now?"),
                SpeakerTurn(speaker="patient", text="It is better but I feel bloated after dinner.")]
    monkeypatch.setattr(scribe, "label_speakers", fake)
    r = client.post("/api/scribe/label-speakers", json={"transcript": TRANSCRIPT})
    assert r.status_code == 200
    assert [t["speaker"] for t in r.json()["turns"]] == ["doctor", "patient"]


def test_label_speakers_llm_error(monkeypatch):
    async def fake(t):
        raise llm_service.LlmError("boom")
    monkeypatch.setattr(scribe, "label_speakers", fake)
    r = client.post("/api/scribe/label-speakers", json={"transcript": TRANSCRIPT})
    assert r.status_code == 502


def test_generate_notes(monkeypatch):
    async def fake(t, c=None):
        return CaseNote(chief_complaints=["headache"], red_flags=[])
    monkeypatch.setattr(scribe, "generate_case_note", fake)
    r = client.post("/api/scribe/generate-notes", json={"transcript": "Patient reports headache for three days."})
    assert r.status_code == 200
    assert r.json()["note"]["chief_complaints"] == ["headache"]


def test_generate_notes_too_short():
    r = client.post("/api/scribe/generate-notes", json={"transcript": "hi"})
    assert r.status_code == 422


# ---------- safety check ----------
def turns(*pairs):
    return [SpeakerTurn(speaker=s, text=t) for s, t in pairs]


def test_words_preserved_accepts_pure_split():
    t = turns(("doctor", "How is your digestion now?"), ("patient", "It is better but I feel bloated after dinner."))
    assert llm_service.words_preserved(TRANSCRIPT, t)


def test_words_preserved_rejects_dropped_text():
    t = turns(("doctor", "How is your digestion now?"), ("patient", "It is better."))
    assert not llm_service.words_preserved(TRANSCRIPT, t)


def test_words_preserved_rejects_invented_text():
    t = turns(("doctor", "How is your digestion now?"),
              ("patient", "It is better but I feel bloated after dinner and I also have chest pain and fever."))
    assert not llm_service.words_preserved(TRANSCRIPT, t)


# ---------- retry logic with a fake model client ----------
def fake_client(replies):
    calls = {"n": 0}

    async def create(**kwargs):
        r = replies[min(calls["n"], len(replies) - 1)]
        calls["n"] += 1
        return SimpleNamespace(choices=[SimpleNamespace(message=SimpleNamespace(content=r))])

    client_obj = SimpleNamespace(chat=SimpleNamespace(completions=SimpleNamespace(create=create)))
    return client_obj, calls


GOOD = ('{"turns":[{"speaker":"doctor","text":"How is your digestion now?"},'
        '{"speaker":"patient","text":"It is better but I feel bloated after dinner."}]}')
ALTERED = '{"turns":[{"speaker":"doctor","text":"Any pain?"}]}'


def test_label_speakers_retries_then_succeeds(monkeypatch):
    fake, calls = fake_client([ALTERED, GOOD])
    monkeypatch.setattr(llm_service, "_client", lambda: fake)
    result = asyncio.run(llm_service.label_speakers(TRANSCRIPT))
    assert calls["n"] == 2 and [t.speaker for t in result] == ["doctor", "patient"]


def test_label_speakers_gives_up_after_two_bad_replies(monkeypatch):
    fake, calls = fake_client([ALTERED, "not json"])
    monkeypatch.setattr(llm_service, "_client", lambda: fake)
    try:
        asyncio.run(llm_service.label_speakers(TRANSCRIPT))
        assert False, "should have raised"
    except llm_service.LlmError:
        pass
    assert calls["n"] == 2
