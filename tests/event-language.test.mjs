import test from 'node:test'
import assert from 'node:assert/strict'
import {buildReview} from '../scripts/federal-review.mjs'
import {discover} from '../lib/discovery.mjs'
import {matchFamilies} from '../lib/federal-match.mjs'

const {families}=buildReview()
const ids=query=>matchFamilies(families,{query}).map(m=>m.id)

test('asking for leave from work is distinct from respite and general caregiver support',()=>{
  for(const q of ['caregiver leave','military caregiver leave','Protect time off work',
    'I need time off work to care for my spouse','I need time off for caregiving',
    'I am caring for my husband and need leave from work']){
    assert.equal(ids(q)[0],'C07',q)
    assert.notEqual(discover(q).answer?.id,'respite',q)
  }
  assert.equal(ids('I need time off from caregiving')[0],'M57')
  assert.equal(ids('I am leaving military service')[0],'W12')
  assert.equal(ids('Caregiver leave and an eviction notice')[0],'H02')
  assert.deepEqual(ids('I need caregiver leave and I feel unsafe'),['M15'])
  assert.equal(discover('My caregiver application was denied').answer?.id,'caregiverDecision')
  assert.equal(ids('I was denied military caregiver leave')[0],'C07')
  assert.equal(ids('I was denied PCAFC and need caregiver leave')[0],'M66')
  assert.ok(!ids('I need leave from work to vote').includes('C07'))
  assert.ok(!ids('I need time off work for a shift swap').includes('C07'))
})

test('health, care and education changes lead to options without assuming a death or benefit award',()=>{
  for(const [q,first] of [
    ['I have a new disability','D01'],['I just had a change in my health','M01'],
    ['My health has changed','M01'],['Going back to school','E01'],['Returning to college','E01'],
    ['My spouse is dying','M60'],['My husband is terminally ill','M60']
  ])assert.equal(ids(q)[0],first,q)
  assert.ok(!ids('My spouse is dying').includes('P12'))
  assert.equal(ids('My spouse died')[0],'P12')
  assert.equal(ids('My spouse is dying and I need emergency help')[0],'M08')
  assert.equal(discover('New disability decision letter').group,'notice')
  assert.ok(!ids('My car is dying').includes('M60'))
  assert.ok(!ids('My health insurance has changed').includes('D01'))
  assert.ok(!ids('I have a change in my health insurance').includes('D01'))
  assert.equal(ids('My spouse died and I am going back to school')[0],'P12')
})

test('current care, health and school requests respect negation, urgency and review',()=>{
  for(const q of ['My wife needs hospice','My spouse has terminal cancer']){
    const results=ids(q)
    assert.deepEqual(results.slice(0,2),['M60','M59'],q)
    assert.ok(!results.includes('P12'),q)
  }
  assert.equal(ids('I was diagnosed with cancer')[0],'M01')
  assert.ok(!ids('I was diagnosed with cancer').includes('M60'))
  assert.equal(ids('Going to college')[0],'E01')
  for(const [q,excluded] of [
    ['My wife does not need hospice','M60'],['My spouse is not terminally ill','M60'],
    ['I was not diagnosed with cancer','M01'],['I am not going to college','E01']
  ])assert.ok(!ids(q).includes(excluded),q)
  assert.equal(ids('My spouse has terminal cancer and I need emergency help')[0],'M08')
  assert.equal(ids('I am going to college and face eviction')[0],'H02')
  assert.equal(discover('I was diagnosed with cancer and VA denied my treatment').answer?.id,'treatment')
  assert.equal(discover('VA denied my wife hospice').answer?.id,'appeal')
})

test('visitors can search by the names of the illustrated choices',()=>{
  for(const [q,first] of [
    ['Take a break','M57'],['Get help with ongoing care','M66'],
    ['Find shelter tonight','H02'],['Adapt my home','H41'],['Arrange a burial','B01'],
    ['Check survivor pay','P12']
  ])assert.equal(ids(q)[0],first,q)
  assert.deepEqual(ids('Stay in my home').slice(0,2),['H11','M56'])
  assert.deepEqual(ids('Check a pension').slice(0,2),['P01','P02'])
  assert.equal(ids('Survivors Pension')[0],'P02')
  assert.equal(discover('Review a decision').group,'notice')
  assert.equal(discover('Question a bill').answer?.source,'R14')
  assert.equal(discover('I received a bill').group,'notice')
  assert.equal(discover('Check a debt').answer?.source,'R13')
  assert.equal(discover('Post 9/11 GI Bill').answer?.id,'education')
})
