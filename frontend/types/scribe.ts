export interface CaseNote {
  chief_complaints: string[]
  history_of_present_illness: string | null
  past_history: string | null
  ahara: string | null
  vihara: string | null
  nidra: string | null
  agni: string | null
  mala_mutra: string | null
  examination: string | null
  probable_dosha_involvement: string[]
  red_flags: string[]
  plan_discussed: string | null
  unclear_items: string[]
}

export type Speaker = 'doctor' | 'patient' | 'unknown'

export interface SpeakerTurn {
  speaker: Speaker
  text: string
}

export interface TranscribeResponse {
  transcript: string
  language: string
  provider: string
}

export interface LabelSpeakersResponse {
  turns: SpeakerTurn[]
  model: string
}

export interface GenerateNotesResponse {
  note: CaseNote
  model: string
}

export type LanguageCode = 'auto' | 'en' | 'ne' | 'hi'
