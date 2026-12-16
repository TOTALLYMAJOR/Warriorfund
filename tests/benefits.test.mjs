import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compare, money, validDate} from '../lib/benefits.mjs'

const fixtures = JSON.parse(readFileSync(new URL('./purchase.json', import.meta.url), 'utf8'))
fixtures.cases.forEach(({inputs, ...expected}, i) =>
  test('Vehicle comparison ' + (i + 1), () => assert.deepEqual(compare(...inputs), expected)))

test('Check currency and confirmation boundaries', () => {
  assert.equal(money('1000000.00'), 100000000)
  for (const input of [' ', '1,000', '-0', '0.', '.01', '++1', '1.001', '1e2', 'abc', null, false, 0])
    assert.equal(money(input), null)
  assert.deepEqual(compare('1','2','0','0','yes'), {invalid:true})
})

test('Calendar dates require real days without local timezone shifts', () => {
  for (const day of ['2028-02-29','2027-12-31','2028-01-01']) assert.ok(validDate(day))
  for (const day of ['2027-02-29','2100-02-29','2027-04-31','', '0000-01-01','2026-1-1'])
    assert.equal(validDate(day),false)
})
