// The connection readout's numbers: how long the link has been up, and how the raw
// failures of the link and the computer's own API read to a person. AIHUB shows the
// same three things in its device panel (channel, round trip, "N minutes ago").
export function durationText(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '—'
  const seconds = Math.floor(ms / 1000)
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ${seconds % 60}s`
  const hours = Math.floor(minutes / 60)
  return `${hours}h ${String(minutes % 60).padStart(2, '0')}m`
}

export function roundTripText(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms) || ms < 0) return '—'
  return `${Math.round(ms)} ms`
}

// A failure the computer answered with, said in a line the user can act on. Validation
// text from the host ("throughSeq must be an integer…") names an internal field, so it
// is replaced by what to do about it.
export function readableError(message: unknown): string {
  const text = String(message ?? '').trim()
  if (text === '') return ''
  if (/throughSeq|beforeSeq|gateway\/bad-request/i.test(text)) return 'The computer could not read this chat. Update DS Bot on the computer, then try again.'
  if (/HOST_OFFLINE|not listening/i.test(text)) return 'The computer is not answering on this network yet.'
  if (/SESSION_QUERY_SESSION_NOT_FOUND|session\/not-found/i.test(text)) return 'This chat is no longer on the computer.'
  if (/link\/offline|not connected/i.test(text)) return 'Not connected to the computer.'
  return text
}
