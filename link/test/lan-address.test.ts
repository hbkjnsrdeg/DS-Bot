import assert from 'node:assert/strict'
import test from 'node:test'
import { isPrivateBind, privateAddresses } from '../src/lan-address.ts'

test('only loopback and private addresses may be bound', () => {
  assert.equal(isPrivateBind('127.0.0.1'), true)
  assert.equal(isPrivateBind('192.168.1.9'), true)
  assert.equal(isPrivateBind('10.2.3.4'), true)
  assert.equal(isPrivateBind('172.20.0.1'), true)
  assert.equal(isPrivateBind('172.32.0.1'), false)
  assert.equal(isPrivateBind('8.8.8.8'), false)
  assert.equal(isPrivateBind('0.0.0.0'), false)
  assert.equal(isPrivateBind('::'), false)
  assert.equal(isPrivateBind(''), false)
})

test('the addresses a phone can dial are this computer\'s private IPv4 ones', () => {
  const found = privateAddresses({
    Loopback: [{ address: '127.0.0.1', family: 4, internal: true }],
    'Wi-Fi': [{ address: '192.168.1.9', family: 'IPv4' }, { address: 'fe80::1', family: 'IPv6' }],
    Ethernet: [{ address: '10.0.0.7', family: 4 }],
  })
  assert.deepEqual(found, ['192.168.1.9', '10.0.0.7'])
})
