import { describe, expect, it } from 'vitest'
import { SOUL_QUESTIONS, SOUL_SPECIES, SOUL_SPECIES_MAP } from '../soulData'
import {
  computeCompatibility,
  decodeShareToken,
  encodeShareToken,
  extractCodeFromInput,
  scoreAnswers,
} from '../soulEngine'
import { resolveWheelLandingIndex, rollFursonaIdea, WHEEL_PRESETS } from '../wheelData'

describe('FurSoul core engine', () => {
  it('defines all 16 unique 4-letter species codes with valid soulmate/partner references', () => {
    expect(SOUL_SPECIES.length).toBe(16)
    const codes = new Set(SOUL_SPECIES.map((s) => s.code))
    expect(codes.size).toBe(16)

    for (const sp of SOUL_SPECIES) {
      expect(SOUL_SPECIES_MAP[sp.soulmate]).toBeDefined()
      expect(SOUL_SPECIES_MAP[sp.bestPartner]).toBeDefined()
    }
    expect(SOUL_QUESTIONS.length).toBe(12)
  })

  it('deterministically scores answers into valid codes, bounded axes, and personalized radar', () => {
    const allFirst = scoreAnswers(Array(12).fill(0))
    const allSecond = scoreAnswers(Array(12).fill(1))
    const allThird = scoreAnswers(Array(12).fill(2))

    for (const res of [allFirst, allSecond, allThird]) {
      expect(SOUL_SPECIES_MAP[res.code]).toBeDefined()
      for (const pct of Object.values(res.axes)) {
        expect(pct).toBeGreaterThanOrEqual(6)
        expect(pct).toBeLessThanOrEqual(94)
      }
      for (const stat of Object.values(res.radar)) {
        expect(stat).toBeGreaterThanOrEqual(25)
        expect(stat).toBeLessThanOrEqual(99)
      }
    }
    expect(allFirst.code).not.toBe(allSecond.code)
  })

  it('computes symmetric compatibility and rewards soulmate pairs with SSR >= 96', () => {
    const ab = computeCompatibility('SHMW', 'CKNO')
    const ba = computeCompatibility('CKNO', 'SHMW')
    expect(ab.score).toBe(ba.score)
    expect(ab.score).toBeGreaterThanOrEqual(96)
    expect(ab.tier).toContain('SSR')

    const p1 = computeCompatibility('SHNW', 'CKMW')
    const p2 = computeCompatibility('CKMW', 'SHNW')
    expect(p1.score).toBe(p2.score)
  })

  it('round-trips UTF-8 nicknames & axes through share tokens and extracts from URLs or codes', () => {
    const token = encodeShareToken({
      code: 'CHMO',
      name: '云绒雪豹小灵汐',
      axes: { sc: 36, hk: 82, mn: 74, wo: 28 },
    })
    const decoded = decodeShareToken(token)
    expect(decoded).toEqual({
      code: 'CHMO',
      name: '云绒雪豹小灵汐',
      axes: { sc: 36, hk: 82, mn: 74, wo: 28 },
    })

    const fromUrl = extractCodeFromInput(`https://lingxi-fur.github.io/fursoul/#r=${token}`)
    expect(fromUrl).toEqual({ code: 'CHMO', name: '云绒雪豹小灵汐' })
    expect(extractCodeFromInput('shmw')).toEqual({ code: 'SHMW' })
    expect(extractCodeFromInput('invalid-garbage')).toBeNull()
  })

  it('resolves spin wheel landing index accurately under the top pointer and rolls ideas', () => {
    expect(WHEEL_PRESETS.length).toBe(4)
    // With 4 slices (PI/2 each), when rotation=0 slice 0 spans [0, PI/2], so top pointer (-PI/2 = 3*PI/2) hits slice 3
    expect(resolveWheelLandingIndex(0, 4)).toBe(3)
    // Rotating by -PI/2 shifts slice 0 directly under the top pointer
    expect(resolveWheelLandingIndex(-Math.PI / 2 - 0.1, 4)).toBe(0)

    const idea = rollFursonaIdea(() => 0.42)
    expect(idea.species.length).toBeGreaterThan(0)
    expect(idea.palette.length).toBeGreaterThan(0)
  })
})
