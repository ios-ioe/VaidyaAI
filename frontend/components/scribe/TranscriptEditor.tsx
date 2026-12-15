'use client'

import React from 'react'
import { Button } from '@/components/Button'
import { Body, Heading, Label } from '@/components/Typography'
import type { Speaker, SpeakerTurn } from '@/types/scribe'

interface Props {
  turns: SpeakerTurn[] | null
  transcript: string
  busy: boolean
  onTurns: (t: SpeakerTurn[] | null) => void
  onTranscript: (t: string) => void
  onRelabel: () => void
}

const NAMES: Record<Speaker, string> = { doctor: 'Doctor', patient: 'Patient', unknown: 'Unknown' }
const COLORS: Record<Speaker, string> = {
  doctor: 'text-maroon',
  patient: 'text-gold',
  unknown: 'text-muted-foreground',
}

export const turnsToLabeledText = (turns: SpeakerTurn[]) =>
  turns.map((t) => `${NAMES[t.speaker]}: ${t.text.trim()}`).join('\n')

const turnsToPlainText = (turns: SpeakerTurn[]) => turns.map((t) => t.text.trim()).join('\n')

const box =
  'w-full rounded-md border border-border bg-white p-2 text-sm leading-relaxed text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon'

export function TranscriptEditor({ turns, transcript, busy, onTurns, onTranscript, onRelabel }: Props) {
  if (!turns) {
    return (
      <div className="space-y-3">
        <label className="block">
          <Label className="sr-only">Consultation transcript</Label>
          <textarea
            value={transcript}
            onChange={(e) => onTranscript(e.target.value)}
            rows={9}
            className={`${box} p-3`}
          />
        </label>
        <Button variant="secondary" size="md" onClick={onRelabel} disabled={busy || transcript.trim().length < 20}>
          Label speakers (AI)
        </Button>
      </div>
    )
  }

  const update = (i: number, patch: Partial<SpeakerTurn>) =>
    onTurns(turns.map((t, idx) => (idx === i ? { ...t, ...patch } : t)))

  const swap = () =>
    onTurns(
      turns.map((t) =>
        t.speaker === 'doctor' ? { ...t, speaker: 'patient' } : t.speaker === 'patient' ? { ...t, speaker: 'doctor' } : t
      )
    )

  return (
    <div className="space-y-3">
      <Body size="sm" className="text-muted-foreground">
        Speakers were guessed by AI from the conversation. Check each line. If Doctor and Patient are reversed, use
        Swap roles.
      </Body>

      <div className="space-y-3">
        {turns.map((t, i) => (
          <div key={i} className="flex gap-3">
            <select
              aria-label={`Speaker for line ${i + 1}`}
              value={t.speaker}
              onChange={(e) => update(i, { speaker: e.target.value as Speaker })}
              className={`w-28 shrink-0 self-start rounded-md border border-border bg-white px-2 py-1 text-sm font-bold ${COLORS[t.speaker]}`}
            >
              <option value="doctor">Doctor</option>
              <option value="patient">Patient</option>
              <option value="unknown">Unknown</option>
            </select>
            <textarea
              aria-label={`Text of line ${i + 1}`}
              value={t.text}
              onChange={(e) => update(i, { text: e.target.value })}
              rows={Math.max(2, Math.ceil(t.text.length / 80))}
              className={box}
            />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="md" onClick={swap}>Swap roles</Button>
        <Button
          variant="secondary"
          size="md"
          onClick={() => {
            onTranscript(turnsToPlainText(turns))
            onTurns(null)
          }}
        >
          Use plain text
        </Button>
      </div>
    </div>
  )
}

export function TranscriptHeading() {
  return (
    <div>
      <Heading level={3} className="text-maroon">Transcript</Heading>
      <Body size="sm" className="text-muted-foreground">
        Fix any misheard words, especially herb and dosha names, before creating the case note.
      </Body>
    </div>
  )
}
