'use client'

import React from 'react'
import { Button } from '@/components/Button'
import { Body, Label } from '@/components/Typography'
import type { RecorderApi } from '@/hooks/useRecorder'
import type { LanguageCode } from '@/types/scribe'

interface Props {
  rec: RecorderApi
  language: LanguageCode
  busy: boolean
  busyText?: string
  onLanguage: (l: LanguageCode) => void
  onTranscribe: () => void
}

const fmt = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

export function Recorder({ rec, language, busy, busyText = 'Transcribing…', onLanguage, onTranscribe }: Props) {
  const live = rec.state === 'recording' || rec.state === 'paused'

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            role="timer"
            className={`font-mono text-3xl tabular-nums ${rec.state === 'recording' ? 'text-risk' : 'text-maroon'}`}
          >
            {fmt(rec.seconds)}
          </span>
          {rec.state === 'recording' && (
            <span className="flex items-center gap-2 text-sm text-risk">
              <span className="h-2.5 w-2.5 rounded-full bg-risk motion-safe:animate-pulse" aria-hidden />
              Recording
            </span>
          )}
          {rec.state === 'paused' && <Body size="sm" className="text-muted-foreground">Paused</Body>}
        </div>

        <label className="flex items-center gap-2">
          <Label>Spoken language</Label>
          <select
            value={language}
            onChange={(e) => onLanguage(e.target.value as LanguageCode)}
            disabled={live || busy}
            className="rounded-md border border-border bg-white px-2 py-1 text-sm text-ink"
          >
            <option value="auto">Detect automatically</option>
            <option value="en">English</option>
            <option value="ne">Nepali</option>
            <option value="hi">Hindi</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {rec.state === 'idle' && (
          <>
            <Button variant="primary" size="md" onClick={rec.start}>
              Start recording
            </Button>
            <label className="cursor-pointer rounded-md border border-border bg-white px-4 py-2 text-sm font-medium text-maroon hover:border-maroon focus-within:outline focus-within:outline-2 focus-within:outline-maroon">
              Upload audio file
              <input
                type="file"
                accept="audio/*"
                className="sr-only"
                onChange={(e) => e.target.files?.[0] && rec.loadFile(e.target.files[0])}
              />
            </label>
          </>
        )}
        {rec.state === 'recording' && (
          <>
            <Button variant="secondary" size="md" onClick={rec.pause}>Pause</Button>
            <Button variant="primary" size="md" onClick={rec.stop}>Stop recording</Button>
          </>
        )}
        {rec.state === 'paused' && (
          <>
            <Button variant="secondary" size="md" onClick={rec.resume}>Resume</Button>
            <Button variant="primary" size="md" onClick={rec.stop}>Stop recording</Button>
          </>
        )}
        {rec.state === 'stopped' && (
          <>
            <Button variant="primary" size="md" onClick={onTranscribe} disabled={busy}>
              {busy ? busyText : 'Transcribe'}
            </Button>
            <Button variant="secondary" size="md" onClick={rec.reset} disabled={busy}>
              Discard and record again
            </Button>
          </>
        )}
      </div>

      {rec.audio && (
        <audio controls src={rec.audio.url} className="w-full" aria-label="Recorded consultation audio" />
      )}
      {rec.error && (
        <p role="alert" className="rounded-md bg-risk/10 px-3 py-2 text-sm text-risk">{rec.error}</p>
      )}
      <Body size="sm" className="text-muted-foreground">
        Record only with the patient&apos;s consent. The audio is sent to the transcription service and is not stored here.
      </Body>
    </div>
  )
}
