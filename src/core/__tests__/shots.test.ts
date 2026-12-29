import { describe, expect, it } from 'vitest'
import { POSES, filteredPoses, landOn, nextPick, shotText } from '../shots'
import { resolveWheelLandingIndex } from '../wheelData'

describe('photo directions', () => {
  it('has 24 distinct prompts and covers every filter combination', () => {
    expect(new Set(POSES.map(p=>p.title)).size).toBe(24)
    for (const group of [1,2,3] as const) for (const safe of [true,false]) for (const seated of [true,false]) {
      const options = filteredPoses(group,seated,safe)
      expect(options.length).toBeGreaterThanOrEqual(5)
      expect(options.every(p=>p.group===group&&(!safe||!p.contact)&&(!seated||p.seated))).toBe(true)
    }
  })
  it('lands on the center of the chosen option from arbitrary starting angles', () => {
    for (let count=2;count<=36;count++) for (let index=0;index<count;index++) {
      const target = landOn(1.07*index,index,count)
      expect(resolveWheelLandingIndex(target,count)).toBe(index)
    }
  })
  it('finishes the full set and avoids an immediate repeat between rounds', () => {
    const used = new Set<number>()
    let prev = -1
    for (let i=0;i<7;i++) {
      const next = nextPick(7,used,prev,()=>.29)
      expect(used.has(next)).toBe(false)
      prev = next
      used.add(next)
    }
    expect(nextPick(7,used,prev,()=>0)).not.toBe(prev)
    expect(shotText([{pose:POSES[1], done:true}])).toContain('☑')
  })
})
