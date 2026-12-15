import type { PrakritiResponse } from '@/types/assessment'

// Stop-gap until consultations are saved in the database: keep the latest result
// for this browser tab so /assessment can show it. sessionStorage is cleared when
// the tab closes, so patient data does not stay on the device.
const KEY = 'vaidya:lastAssessment'

export interface StoredAssessment {
  result: PrakritiResponse
  patientName?: string
  savedAt: string
}

export function saveLastAssessment(value: StoredAssessment): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(value))
  } catch {
    /* storage can be unavailable (private mode); the result is still shown in place */
  }
}

export function loadLastAssessment(): StoredAssessment | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as StoredAssessment) : null
  } catch {
    return null
  }
}
