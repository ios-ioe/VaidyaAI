// Mirrors api/app/models/dosha.py

export interface PrakritiBlock {
  vata: number
  pitta: number
  kapha: number
  dominant: string
  secondary: string
  type: string
}

export interface VikritiBlock {
  vata: number
  pitta: number
  kapha: number
  imbalance: string
}

export interface RetrievedChunk {
  text: string
  source: string
  relevance: number
}

export interface PrakritiRequest {
  transcript: string // min 50 characters
  patient_id: string
  session_id?: string
  language?: 'english' | 'hindi' | 'nepali' | 'sanskrit'
  prior_prakriti?: PrakritiBlock
}

export interface PrakritiResponse {
  prakriti: PrakritiBlock
  vikriti: VikritiBlock
  confidence: number // 0 to 1
  reasoning: string
  citations: RetrievedChunk[]
  session_id: string | null
  patient_id: string
  extracted_keywords: string[]
}
