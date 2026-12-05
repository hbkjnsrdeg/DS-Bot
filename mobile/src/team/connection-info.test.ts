import assert from 'node:assert/strict'
import test from 'node:test'
import { durationText, readableError, roundTripText } from './connection-info.ts'

test('durations read in seconds, minutes and hours', () => {
  assert.equal(durationText(0), '—')
  assert.equal(durationText(42_000), '42s')
  assert.equal(durationText(192_000), '3m 12s')
  assert.equal(durationText(3_840_000), '1h 04m')
})

test('round trips are whole milliseconds, and unknown is a dash', () => {
  assert.equal(roundTripText(87.6), '88 ms')
  assert.equal(roundTripText(null), '—')
  assert.equal(roundTripText(-1), '—')
})

test('a validation failure becomes something to do about it', () => {
  assert.match(readableError('throughSeq must be an integer greater than or equal to -1'), /Update DS Bot on the computer/)
  assert.equal(readableError('This file is no longer available'), 'This file is no longer available')
  assert.equal(readableError(''), '')
})
