'use client'

import React from 'react'
import Link from 'next/link'
import { AppShell } from '@/components/AppShell'
import { Card, CardContent, CardHeader } from '@/components/Card'
import { Button } from '@/components/Button'
import { Heading, Body, Label } from '@/components/Typography'
import { loadLastAssessment, type StoredAssessment } from '@/lib/assessmentStore'
import { donutSegments, topScore } from '@/lib/assessmentView'

function DoshaBar({ label, pct, textClass, barClass }: { label: string; pct: number; textClass: string; barClass: string }) {
  const value = Math.round(pct)
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <Label className={`${textClass} font-medium`}>{label}</Label>
        <span className="text-sm font-bold text-ink">{value}%</span>
      </div>
      <div className="w-full h-2 bg-parchment rounded-full overflow-hidden">
        <div className={`h-full ${barClass}`} style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
      </div>
    </div>
  )
}

export default function PrakritiAssessment() {
  const [stored, setStored] = React.useState<StoredAssessment | null>(null)
  const [loaded, setLoaded] = React.useState(false)

  React.useEffect(() => {
    setStored(loadLastAssessment())
    setLoaded(true)
  }, [])

  const shell = (children: React.ReactNode) => (
    <AppShell clinicName="VaidyaAI Clinical Platform" userName="Dr. Sharma">
      {children}
    </AppShell>
  )

  if (!loaded) return shell(<div className="space-y-6" />)

  if (!stored) {
    return shell(
      <div className="space-y-6">
        <Heading level={2}>Patient Constitution (Prakriti)</Heading>
        <Card>
          <CardContent className="pt-6 space-y-3">
            <Heading level={3} className="text-maroon">No assessment yet</Heading>
            <Body className="text-muted-foreground">
              Record a consultation in the AI Scribe, then choose Run Prakriti assessment. The result appears here.
            </Body>
            <Link href="/consultation">
              <Button variant="primary" size="md">Go to consultation</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { result, patientName, savedAt } = stored
  const p = result.prakriti
  const v = result.vikriti
  const segments = donutSegments(p)

  return shell(
    <div className="space-y-6">
      {/* Breadcrumb & Header */}
      <div>
        <div className="flex items-center gap-2 text-muted-foreground mb-2 text-sm">
          <span>Patients</span>
          <span className="text-muted-foreground">/</span>
          <span>{patientName ?? 'Patient'}</span>
          <span className="text-muted-foreground">/</span>
          <span className="text-maroon font-medium">Prakriti Assessment</span>
        </div>
        <Heading level={2}>Patient Constitution (Prakriti)</Heading>
        <Body size="sm" className="text-muted-foreground">
          Assessed {new Date(savedAt).toLocaleString()}
        </Body>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: donut + reasoning */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-8 items-center">
                <div className="flex-shrink-0 w-64 h-64 relative flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 140 140" role="img" aria-label={`Prakriti ${p.type}`}>
                    <circle cx="70" cy="70" r="50" fill="white" stroke="#E8DDD0" strokeWidth="2" />
                    {segments.map((s) => (
                      <circle
                        key={s.key}
                        cx="70"
                        cy="70"
                        r="50"
                        fill="transparent"
                        stroke={s.color}
                        strokeWidth="14"
                        strokeDasharray={s.dasharray}
                        strokeDashoffset={s.dashoffset}
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <Label className="text-xs text-muted-foreground">Dominant</Label>
                    <Heading level={3} className="text-maroon">{p.type}</Heading>
                    <Label className="text-gold font-medium">{topScore(p)}% {p.dominant}</Label>
                  </div>
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-3 h-3 rounded-full bg-maroon"></div>
                    <Heading level={3}>Assessment Summary</Heading>
                  </div>
                  <p className="text-ink leading-relaxed whitespace-pre-line">{result.reasoning}</p>
                </div>
              </div>

              {result.extracted_keywords.length > 0 && (
                <div className="mt-8 pt-6 border-t border-border">
                  <Label className="block mb-4">Symptoms picked up from the consultation</Label>
                  <div className="flex flex-wrap gap-3">
                    {result.extracted_keywords.map((k) => (
                      <span key={k} className="px-4 py-2 rounded-full bg-parchment border border-border text-ink text-sm">
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {result.citations.length > 0 && (
            <Card>
              <CardHeader>
                <Heading level={3}>Classical text references</Heading>
              </CardHeader>
              <CardContent className="space-y-4">
                {result.citations.map((c, i) => (
                  <div key={i} className="border-b border-border pb-3 last:border-0 last:pb-0">
                    <div className="flex justify-between gap-3">
                      <Label className="text-maroon">{c.source}</Label>
                      <span className="text-xs text-muted-foreground">{Math.round(c.relevance * 100)}% match</span>
                    </div>
                    <Body size="sm" className="mt-1 text-muted-foreground">{c.text}</Body>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right: mixes, vikriti, CTA */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <Label className="text-maroon font-bold">Constitution (Prakriti)</Label>
            </CardHeader>
            <CardContent className="space-y-4">
              <DoshaBar label="Pitta (Fire/Water)" pct={p.pitta} textClass="text-maroon" barClass="bg-maroon" />
              <DoshaBar label="Vata (Air/Ether)" pct={p.vata} textClass="text-gold" barClass="bg-gold" />
              <DoshaBar label="Kapha (Earth/Water)" pct={p.kapha} textClass="text-sage" barClass="bg-sage" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Label className="text-maroon font-bold">Current state (Vikriti)</Label>
            </CardHeader>
            <CardContent className="space-y-4">
              <Body className="font-medium text-ink">{v.imbalance}</Body>
              <DoshaBar label="Pitta" pct={v.pitta} textClass="text-maroon" barClass="bg-maroon" />
              <DoshaBar label="Vata" pct={v.vata} textClass="text-gold" barClass="bg-gold" />
              <DoshaBar label="Kapha" pct={v.kapha} textClass="text-sage" barClass="bg-sage" />
            </CardContent>
          </Card>

          <Link href="/treatment" className="block">
            <Button variant="primary" size="lg" className="w-full">
              Generate Treatment Plan
            </Button>
          </Link>
          <Body size="sm" className="text-center text-muted-foreground">
            AI-assisted assessment, confidence {Math.round(result.confidence * 100)}%. The practitioner must review it before any clinical decision.
          </Body>
        </div>
      </div>
    </div>
  )
}
