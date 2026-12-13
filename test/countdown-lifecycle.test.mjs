import test from 'node:test'
import assert from 'node:assert/strict'
import {createCountdown} from '../next/src/dom/patterns-workflow.js'

test('countdown retains fractional seconds over pause, resume, reset and replay',()=>{
  let now=0
  const timer=createCountdown(30,()=>now)
  timer.start()
  now+=1250
  timer.pause()
  now+=5000
  assert.equal(timer.read(),28750)
  timer.start()
  now+=750
  assert.equal(timer.read(),28000)
  timer.reset(45)
  assert.equal(timer.read(),45000)
  timer.start()
  now+=46000
  assert.equal(timer.read(),0)
  timer.start()
  assert.equal(timer.read(),45000)
  for(const invalid of [0,-1,1.5,301,NaN])assert.throws(()=>timer.reset(invalid), RangeError)
})
