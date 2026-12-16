import test from 'node:test'
import assert from 'node:assert/strict'
import { reminder, compareBill, inventory } from '../lib/tour.ts'

test('CLAIM keeps one calendar task when editing across a year or leap day', () => {
  let task = reminder('2026-12-31', 1)
  assert.equal(task.alert, '2026-12-30')
  task = reminder('2027-01-02', 3)
  assert.deepEqual(task, { due: '2027-01-02', alert: '2026-12-30', lead: 3 })
  assert.equal(reminder('2028-03-01', 1).alert, '2028-02-29')
  assert.equal(reminder('2028-03-01', 0).alert, '2028-03-01')
  for (const day of ['', '2027-02-29', '2026-13-01', '2026-00-11']) assert.equal(reminder(day, 1), null)
  for (const lead of [-1, 31, 0.5, NaN]) assert.equal(reminder('2027-01-02', lead), null)
})

test('follow-up and lead reminder cannot predate the sample record', () => {
  assert.equal(reminder('2020-01-01', 3), null)
  assert.equal(reminder('2026-12-09', 3), null)
  assert.equal(reminder('2026-12-11', 3).alert, '2026-12-08')
  assert.equal(reminder('2026-12-08', 0).alert, '2026-12-08')
})

test('BILL compares the same payment exactly once and flags possible credits', () => {
  assert.deepEqual(compareBill('360', '240', '60', true),
    { provider: 30000, insurer: 18000, difference: 12000, credit: false })
  assert.equal(compareBill('360', '240', '241', true).credit, true)
  assert.equal(compareBill('1.01', '1.02', '0', true).difference, 1)
  assert.equal(compareBill('360', '240', '60', false), null)
  for (const value of ['', ' ', '-1', '1.004', '2e4', 'NaN', '1,2', '999999999999999999'])
    assert.equal(compareBill(value, '0', '0', true), null)
})

test('ITEMS tracks documents separately from purchase cost', () => {
  assert.equal(inventory(false).total, 76500)
  assert.equal(inventory(false).missing, 1)
  assert.equal(inventory(true).missing, 0)
  assert.equal(inventory(true).total, 76500)
})
