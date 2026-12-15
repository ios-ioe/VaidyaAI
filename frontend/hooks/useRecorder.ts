'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

const MIME_CANDIDATES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']

function pickMime(): string {
  if (typeof MediaRecorder === 'undefined') return ''
  return MIME_CANDIDATES.find((m) => MediaRecorder.isTypeSupported(m)) ?? ''
}

function extensionFor(mime: string): string {
  if (mime.includes('mp4')) return 'm4a'
  if (mime.includes('ogg')) return 'ogg'
  return 'webm'
}

export type RecorderState = 'idle' | 'recording' | 'paused' | 'stopped'

export interface RecordedAudio {
  blob: Blob
  filename: string
  url: string
}

export function useRecorder() {
  const [state, setState] = useState<RecorderState>('idle')
  const [seconds, setSeconds] = useState(0)
  const [audio, setAudio] = useState<RecordedAudio | null>(null)
  const [error, setError] = useState<string | null>(null)

  const recorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = null
  }, [])

  const startTimer = useCallback(() => {
    stopTimer()
    timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000)
  }, [stopTimer])

  const releaseMic = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }, [])

  const start = useCallback(async () => {
    setError(null)
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('This browser cannot record audio. Try a recent Chrome, Edge, Firefox or Safari.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
      })
      streamRef.current = stream
      const mime = pickMime()
      // 32 kbps keeps roughly 100 minutes of speech under the 25 MB upload limit.
      const rec = new MediaRecorder(stream, {
        ...(mime ? { mimeType: mime } : {}),
        audioBitsPerSecond: 32000,
      })
      chunksRef.current = []
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }
      rec.onstop = () => {
        const type = rec.mimeType || mime || 'audio/webm'
        const blob = new Blob(chunksRef.current, { type })
        setAudio({ blob, filename: `consultation.${extensionFor(type)}`, url: URL.createObjectURL(blob) })
        setState('stopped')
        stopTimer()
        releaseMic()
      }
      recorderRef.current = rec
      setAudio(null)
      setSeconds(0)
      rec.start(1000)
      setState('recording')
      startTimer()
    } catch (e) {
      const denied = e instanceof DOMException && e.name === 'NotAllowedError'
      setError(
        denied
          ? 'Microphone access was blocked. Allow it in the browser address bar and try again.'
          : 'Could not start the microphone.'
      )
      releaseMic()
    }
  }, [releaseMic, startTimer, stopTimer])

  const pause = useCallback(() => {
    if (recorderRef.current?.state === 'recording') {
      recorderRef.current.pause()
      stopTimer()
      setState('paused')
    }
  }, [stopTimer])

  const resume = useCallback(() => {
    if (recorderRef.current?.state === 'paused') {
      recorderRef.current.resume()
      startTimer()
      setState('recording')
    }
  }, [startTimer])

  const stop = useCallback(() => {
    const rec = recorderRef.current
    if (rec && rec.state !== 'inactive') rec.stop()
  }, [])

  /** Use an existing audio file instead of the microphone (handy for testing). */
  const loadFile = useCallback((file: File) => {
    setError(null)
    setSeconds(0)
    setAudio({ blob: file, filename: file.name, url: URL.createObjectURL(file) })
    setState('stopped')
  }, [])

  const reset = useCallback(() => {
    const rec = recorderRef.current
    if (rec && rec.state !== 'inactive') {
      rec.onstop = null // do not turn a discarded recording into new audio
      rec.stop()
    }
    stopTimer()
    releaseMic()
    setAudio((a) => {
      if (a) URL.revokeObjectURL(a.url)
      return null
    })
    setSeconds(0)
    setError(null)
    setState('idle')
  }, [releaseMic, stopTimer])

  useEffect(
    () => () => {
      const rec = recorderRef.current
      if (rec && rec.state !== 'inactive') {
        rec.onstop = null
        rec.stop()
      }
      stopTimer()
      releaseMic()
    },
    [releaseMic, stopTimer]
  )

  return { state, seconds, audio, error, start, pause, resume, stop, reset, loadFile }
}

export type RecorderApi = ReturnType<typeof useRecorder>
