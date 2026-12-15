'use client'

import React from 'react'
import { Button } from '@/components/Button'
import { Body, Heading, Label } from '@/components/Typography'
import type { CaseNote } from '@/types/scribe'

interface Props {
  note: CaseNote
  saved: boolean
  onChange: (n: CaseNote) => void
  onSave: () => void
}

type TextKey =
  | 'history_of_present_illness'
  | 'past_history'
  | 'ahara'
  | 'vihara'
  | 'nidra'
  | 'agni'
  | 'mala_mutra'
  | 'examination'
  | 'plan_discussed'
type ListKey = 'chief_complaints' | 'probable_dosha_involvement' | 'red_flags' | 'unclear_items'

const TEXT_FIELDS: { key: TextKey; label: string }[] = [
  { key: 'history_of_present_illness', label: 'History of present illness' },
  { key: 'past_history', label: 'Past history' },
  { key: 'ahara', label: 'Ahara (diet)' },
  { key: 'vihara', label: 'Vihara (lifestyle)' },
  { key: 'nidra', label: 'Nidra (sleep)' },
  { key: 'agni', label: 'Agni (appetite and digestion)' },
  { key: 'mala_mutra', label: 'Mala and mutra (bowel and urine)' },
  { key: 'examination', label: 'Examination (nadi, jihva, etc.)' },
  { key: 'plan_discussed', label: 'Plan discussed' },
]

const field =
  'mt-1 w-full rounded-md border border-border bg-white p-2 text-sm text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-maroon'

const toLines = (a: string[]) => a.join('\n')
const fromLines = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean)

export function noteToText(n: CaseNote): string {
  const out: string[] = []
  const add = (label: string, v: string | string[] | null) => {
    const text = Array.isArray(v) ? v.join('; ') : v
    if (text) out.push(`${label}: ${text}`)
  }
  add('Chief complaints', n.chief_complaints)
  TEXT_FIELDS.forEach((f) => add(f.label, n[f.key]))
  add('Dosha involvement', n.probable_dosha_involvement)
  add('Red flags', n.red_flags)
  return out.join('\n')
}

export function NoteEditor({ note, saved, onChange, onSave }: Props) {
  const setText = (k: TextKey, v: string) => onChange({ ...note, [k]: v.trim() === '' ? null : v })
  const setList = (k: ListKey, v: string) => onChange({ ...note, [k]: fromLines(v) })

  return (
    <div className="space-y-4">
      <div>
        <Heading level={3} className="text-maroon">Case note</Heading>
        <Body size="sm" className="text-muted-foreground">
          Drafted by AI from the transcript. Review and edit every field before saving.
        </Body>
      </div>

      {note.red_flags.length > 0 && (
        <div role="alert" className="rounded-lg border border-risk bg-risk/10 p-3">
          <Label className="text-risk">Possible red flags. Consider referral or urgent evaluation.</Label>
          <ul className="mt-1 list-disc pl-5 text-sm text-risk">
            {note.red_flags.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </div>
      )}

      {note.unclear_items.length > 0 && (
        <div className="rounded-lg border border-gold bg-gold/10 p-3">
          <Label className="text-maroon">Please check these. The AI was unsure.</Label>
          <ul className="mt-1 list-disc pl-5 text-sm text-ink">
            {note.unclear_items.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </div>
      )}

      <label className="block">
        <Label>Chief complaints <span className="font-normal text-muted-foreground">(one per line)</span></Label>
        <textarea className={field} rows={3} value={toLines(note.chief_complaints)} onChange={(e) => setList('chief_complaints', e.target.value)} />
      </label>

      {TEXT_FIELDS.map((f) => (
        <label key={f.key} className="block">
          <Label>{f.label}</Label>
          <textarea className={field} rows={2} value={note[f.key] ?? ''} onChange={(e) => setText(f.key, e.target.value)} />
        </label>
      ))}

      <label className="block">
        <Label>Dosha involvement mentioned <span className="font-normal text-muted-foreground">(one per line)</span></Label>
        <textarea className={field} rows={2} value={toLines(note.probable_dosha_involvement)} onChange={(e) => setList('probable_dosha_involvement', e.target.value)} />
      </label>

      <label className="block">
        <Label>Red flags <span className="font-normal text-muted-foreground">(one per line)</span></Label>
        <textarea className={field} rows={2} value={toLines(note.red_flags)} onChange={(e) => setList('red_flags', e.target.value)} />
      </label>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" size="md" onClick={onSave}>Save note</Button>
        <Button variant="secondary" size="md" onClick={() => navigator.clipboard.writeText(noteToText(note))}>
          Copy as text
        </Button>
        {saved && <span role="status" className="text-sm text-maroon">Saved (local stub, see TODO in ScribePanel).</span>}
      </div>
    </div>
  )
}
