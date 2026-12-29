"use client"

const SOUND_PREF_KEY = "lms_notification_sound_enabled"

let sharedAudioCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!Ctx) return null
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx()
  }
  return sharedAudioCtx
}

export function getNotificationSoundEnabled(): boolean {
  if (typeof window === "undefined") return true
  const raw = window.localStorage.getItem(SOUND_PREF_KEY)
  if (raw === null) return true
  return raw !== "false"
}

export function setNotificationSoundEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return
  window.localStorage.setItem(SOUND_PREF_KEY, enabled ? "true" : "false")
}

/**
 * Plays a gentle, modern two-note notification chime using the Web Audio API.
 * Silently no-ops if muted or blocked by browser autoplay policy before first interaction.
 */
export function playNotificationChime(): void {
  if (!getNotificationSoundEnabled()) return

  try {
    const ctx = getAudioContext()
    if (!ctx) return

    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {})
    }

    const now = ctx.currentTime

    const playTone = (
      frequency: number,
      startOffset: number,
      duration: number,
      peakGain: number
    ) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = "sine"
      osc.frequency.setValueAtTime(frequency, now + startOffset)

      gain.gain.setValueAtTime(0.0001, now + startOffset)
      gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.02)
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + startOffset + duration
      )

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now + startOffset)
      osc.stop(now + startOffset + duration + 0.02)
    }

    // Crisp pleasant two-note chime (C6 -> G6)
    playTone(1046.5, 0, 0.22, 0.14)
    playTone(1567.98, 0.11, 0.34, 0.12)
  } catch {
    // Ignore autoplay / AudioContext restrictions cleanly
  }
}
