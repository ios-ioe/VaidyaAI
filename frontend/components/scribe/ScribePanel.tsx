'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/Button'
import { Card, CardContent, CardHeader } from '@/components/Card'
import { Body, Heading, Label } from '@/components/Typography'
import { useRecorder } from '@/hooks/useRecorder'
import {
  MIN_ASSESSMENT_CHARS,
  assessPrakriti,
  toAssessmentLanguage,
  turnsToAssessmentText,
} from '@/lib/assessmentApi'
import { saveLastAssessment } from '@/lib/assessmentStore'
import { generateNotes, labelSpeakers, transcribeAudio } from '@/lib/scribeApi'
import type { PrakritiResponse } from '@/types/assessment'
import type { CaseNote, LanguageCode, SpeakerTurn } from '@/types/scribe'
import { NoteEditor } from './NoteEditor'
import { Recorder } from './Recorder'
import { TranscriptEditor, TranscriptHeading, turnsToLabeledText } from './TranscriptEditor'

interface Props {
  /** Optional: known patient info (age, sex, conditions) that helps the note. */
  patientContext?: string
  /** Sent to the assessment API. Replace the default once patients come from the database. */
  patientId?: string
  patientName?: string
}

type Busy = 'transcribe' | 'label' | 'notes' | 'assess' | null

export function ScribePanel({ patientContext, patientId = 'demo-patient', patientName }: Props) {
  const rec = useRecorder()
  const [language, setLanguage] = useState<LanguageCode>('auto')
  const [transcript, setTranscript] = useState('')
  const [turns, setTurns] = useState<SpeakerTurn[] | null>(null)
  const [note, setNote] = useState<CaseNote | null>(null)
  const [assessment, setAssessment] = useState<PrakritiResponse | null>(null)
  const [busy, setBusy] = useState<Busy>(null)
  const [error, setError] = useState<string | null>(null)
  const [labelError, setLabelError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  // Text for the case note: labeled lines when we have speakers.
  const textForNote = turns ? turnsToLabeledText(turns) : transcript
  const textForAssessment = turns ? turnsToAssessmentText(turns) : transcript
  const hasTranscript = transcript.length > 0 || (turns !== null && turns.length > 0)

  async function runLabeling(text: string) {
    setBusy('label')
    setLabelError(null)
    try {
      setTurns(await labelSpeakers(text))
    } catch (e) {
      setTurns(null)
      setLabelError(
        `Speakers could not be labeled automatically (${e instanceof Error ? e.message : 'unknown error'}). You can edit the plain transcript, or try Label speakers again.`
      )
    } finally {
      setBusy(null)
    }
  }

  async function handleTranscribe() {
    if (!rec.audio) return
    setBusy('transcribe')
    setError(null)
    setNote(null)
    setAssessment(null)
    setSaved(false)
    setTurns(null)
    let text: string
    try {
      text = (await transcribeAudio(rec.audio.blob, rec.audio.filename, language)).transcript
      setTranscript(text)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Transcription failed.')
      setBusy(null)
      return
    }
    await runLabeling(text) // resets busy itself
  }

  async function handleGenerate() {
    setBusy('notes')
    setError(null)
    setSaved(false)
    try {
      setNote(await generateNotes(textForNote, patientContext))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create the case note.')
    } finally {
      setBusy(null)
    }
  }

  async function handleAssess() {
    setBusy('assess')
    setError(null)
    try {
      const result = await assessPrakriti({
        transcript: textForAssessment,
        patient_id: patientId,
        language: toAssessmentLanguage(language),
      })
      saveLastAssessment({ result, patientName, savedAt: new Date().toISOString() })
      setAssessment(result)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not run the Prakriti assessment.')
    } finally {
      setBusy(null)
    }
  }

  function handleSave() {
    // TODO(team): persist transcript + note to the backend / Supabase once the
    // consultations table and endpoint exist.
    setSaved(true)
  }

  const busyText =
    busy === 'label'
      ? 'Labeling speakers…'
      : busy === 'notes'
        ? 'Creating note…'
        : busy === 'assess'
          ? 'Running assessment…'
          : 'Transcribing…'

  return (
    <Card className="flex-1 flex flex-col overflow-hidden">
      <CardHeader className="bg-parchment border-b border-border">
        <Heading level={3} className="text-maroon">AI Scribe</Heading>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto space-y-6">
        <Recorder
          rec={rec}
          language={language}
          busy={busy !== null}
          busyText={busyText}
          onLanguage={setLanguage}
          onTranscribe={handleTranscribe}
        />

        {error && (
          <p role="alert" className="rounded-md bg-risk/10 px-3 py-2 text-sm text-risk">{error}</p>
        )}

        {hasTranscript && (
          <div className="space-y-3 border-t border-border pt-4">
            <TranscriptHeading />
            {labelError && (
              <p role="status" className="rounded-md border border-gold bg-gold/10 px-3 py-2 text-sm text-ink">
                {labelError}
              </p>
            )}
            <TranscriptEditor
              turns={turns}
              transcript={transcript}
              busy={busy !== null}
              onTurns={setTurns}
              onTranscript={setTranscript}
              onRelabel={() => runLabeling(transcript)}
            />
            <div className="flex flex-wrap gap-2">
              <Button
                variant="primary"
                size="md"
                onClick={handleGenerate}
                disabled={busy !== null || textForNote.trim().length < 20}
              >
                {busy === 'notes' ? 'Creating case note…' : 'Create case note'}
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={handleAssess}
                disabled={busy !== null || textForAssessment.trim().length < MIN_ASSESSMENT_CHARS}
              >
                {busy === 'assess' ? 'Running assessment…' : 'Run Prakriti assessment'}
              </Button>
            </div>
          </div>
        )}

        {assessment && (
          <div className="space-y-2 rounded-lg border border-border bg-parchment p-4">
            <Label className="text-maroon">Prakriti assessment ready</Label>
            <Body size="sm">
              Constitution: <strong>{assessment.prakriti.type}</strong>. Current imbalance:{' '}
              <strong>{assessment.vikriti.imbalance}</strong>. Confidence {Math.round(assessment.confidence * 100)}%.
            </Body>
            <Link href="/assessment">
              <Button variant="secondary" size="md">View full assessment</Button>
            </Link>
          </div>
        )}

        {note && (
          <div className="border-t border-border pt-4">
            <NoteEditor note={note} saved={saved} onChange={setNote} onSave={handleSave} />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
