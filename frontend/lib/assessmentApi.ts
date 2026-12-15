import { postJson } from '@/lib/apiClient'
import type { PrakritiRequest, PrakritiResponse } from '@/types/assessment'
import type { LanguageCode, SpeakerTurn } from '@/types/scribe'

export const MIN_ASSESSMENT_CHARS = 50 // backend rejects shorter transcripts

export function assessPrakriti(req: PrakritiRequest) {
  return postJson<PrakritiResponse>('/api/assessment/prakriti', req)
}

/** Scribe language codes -> the names the assessment API expects. */
export function toAssessmentLanguage(code: LanguageCode): NonNullable<PrakritiRequest['language']> {
  if (code === 'ne') return 'nepali'
  if (code === 'hi') return 'hindi'
  return 'english' // "en" and "auto"
}

/** The assessment prompts use "D:" / "P:" dialogue lines ("U:" when the speaker is unknown). */
export function turnsToAssessmentText(turns: SpeakerTurn[]): string {
  const tag = { doctor: 'D', patient: 'P', unknown: 'U' } as const
  return turns.map((t) => `${tag[t.speaker]}: ${t.text.trim()}`).join('\n')
}
