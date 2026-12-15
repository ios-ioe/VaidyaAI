import { apiFetch, postJson } from '@/lib/apiClient'
import type {
  CaseNote,
  GenerateNotesResponse,
  LabelSpeakersResponse,
  LanguageCode,
  SpeakerTurn,
  TranscribeResponse,
} from '@/types/scribe'

export function transcribeAudio(audio: Blob, filename: string, language: LanguageCode) {
  const form = new FormData()
  form.append('file', audio, filename)
  form.append('language', language)
  return apiFetch<TranscribeResponse>('/api/scribe/transcribe', { method: 'POST', body: form })
}

export async function labelSpeakers(transcript: string): Promise<SpeakerTurn[]> {
  const res = await postJson<LabelSpeakersResponse>('/api/scribe/label-speakers', { transcript })
  return res.turns
}

export async function generateNotes(transcript: string, patientContext?: string): Promise<CaseNote> {
  const res = await postJson<GenerateNotesResponse>('/api/scribe/generate-notes', {
    transcript,
    patient_context: patientContext || null,
  })
  return res.note
}
