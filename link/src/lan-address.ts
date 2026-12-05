// Which addresses the LAN link may listen on, and which one a phone on this network
// can actually dial. Loopback and the three private IPv4 ranges only: a public
// address is never bound, so the listener never faces the internet.
export interface InterfaceAddress { address: string; family?: string | number; internal?: boolean }

const LOOPBACK = /^(127\.|::1$|localhost$)/
const PRIVATE_V4 = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/

const isV4Family = (family: string | number | undefined): boolean => family === undefined || family === 4 || family === 'IPv4'

/** Whether a listener may bind this address at all. */
export function isPrivateBind(address: string): boolean {
  const host = address.trim()
  if (host === '' || host === '0.0.0.0' || host === '::') return false
  return LOOPBACK.test(host) || PRIVATE_V4.test(host)
}

/** The private IPv4 addresses this computer has, in interface order. */
export function privateAddresses(interfaces: Record<string, InterfaceAddress[] | undefined>): string[] {
  const found: string[] = []
  for (const list of Object.values(interfaces)) {
    for (const entry of list ?? []) {
      if (entry.internal === true || !isV4Family(entry.family)) continue
      if (!PRIVATE_V4.test(entry.address)) continue
      if (!found.includes(entry.address)) found.push(entry.address)
    }
  }
  return found
}
