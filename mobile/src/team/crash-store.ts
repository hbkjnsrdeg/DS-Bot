// Where the crash log lives on the phone. Everything here is guarded: it runs while
// something else has already failed, so a failure of its own must not take the app down
// twice. On the web there is no file to write; the records stay in memory for the session.
import { File, Paths } from 'expo-file-system'
import { Platform } from 'react-native'
import { addCrash, crashRecord, recentCrashes, replaceCrashes, type CrashRecord } from './crash-log.ts'
import { currentRoute } from './crash-route.ts'

const FILE_NAME = 'crash-log.json'

function crashFile(): File | null {
  try {
    return Platform.OS === 'web' ? null : new File(Paths.document, FILE_NAME)
  } catch {
    return null
  }
}

function readSync(file: File): string {
  const value = (file as unknown as { text?: () => string | Promise<string> }).text
  if (typeof value !== 'function') return ''
  const result = value.call(file)
  return typeof result === 'string' ? result : ''
}

export function loadCrashes(): void {
  const file = crashFile()
  if (file === null) return
  try {
    if (file.exists !== true) return
    const raw = readSync(file)
    if (raw.trim() === '') return
    const parsed: unknown = JSON.parse(raw)
    replaceCrashes(Array.isArray(parsed) ? (parsed as CrashRecord[]) : [])
  } catch {
    // A damaged file is not worth a second failure; the session keeps its own records.
  }
}

function save(): void {
  const file = crashFile()
  if (file === null) return
  try {
    if (file.exists !== true) file.create()
    file.write(JSON.stringify(recentCrashes()))
  } catch {
    // Kept in memory at least, so the diagnostics page still shows it this session.
  }
}

export function recordCrash(input: { kind: string; error: unknown; route?: string }): void {
  try {
    addCrash(crashRecord({ kind: input.kind, error: input.error, route: input.route ?? currentRoute() }))
    save()
  } catch {
    // Nothing else to do: a recorder that throws would be worse than a missing record.
  }
}

// The phone's own last line of defence. React Native passes every exception nothing else
// caught through here; recording it and not calling the previous handler is what keeps a
// release build from closing on the user, which is how these failures became invisible.
export function installCrashCapture(): void {
  loadCrashes()
  try {
    const host = globalThis as unknown as {
      ErrorUtils?: {
        setGlobalHandler?: (handler: (error: unknown, isFatal?: boolean) => void) => void
        getGlobalHandler?: () => (error: unknown, isFatal?: boolean) => void
      }
    }
    const utils = host.ErrorUtils
    if (utils === undefined || typeof utils.setGlobalHandler !== 'function') return
    utils.setGlobalHandler((error, isFatal) => {
      recordCrash({ kind: isFatal === true ? 'fatal' : 'uncaught', error })
    })
  } catch {
    // A platform without ErrorUtils keeps its default handling; the boundary still records.
  }
}
