import {
  SOUL_QUESTIONS,
  SOUL_SPECIES,
  SOUL_SPECIES_MAP,
  type AxisKey,
  type RadarStats,
  type SoulSpecies,
} from './soulData'

export interface AxisPercents {
  /** 0..100 where >=50 leans toward S / H / M / W */
  sc: number
  hk: number
  mn: number
  wo: number
}

export interface SoulResult {
  code: string
  species: SoulSpecies
  axes: AxisPercents
  radar: RadarStats
}

export interface SharePayload {
  code: string
  name: string
  axes?: AxisPercents
}

export interface CompatibilityReport {
  score: number
  tier: string
  title: string
  summary: string
  conTips: [string, string, string]
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

/**
 * Deterministic scoring across all 12 questions (option index 0..2).
 */
export function scoreAnswers(answers: number[]): SoulResult {
  const raw: Record<AxisKey, number> = { sc: 0, hk: 0, mn: 0, wo: 0 }
  const maxAbs: Record<AxisKey, number> = { sc: 0, hk: 0, mn: 0, wo: 0 }

  for (let i = 0; i < SOUL_QUESTIONS.length; i++) {
    const q = SOUL_QUESTIONS[i]
    // Compute theoretical max spread per question for clean 0..100 normalization
    for (const axis of ['sc', 'hk', 'mn', 'wo'] as AxisKey[]) {
      const m = Math.max(
        Math.abs(q.options[0].delta[axis] ?? 0),
        Math.abs(q.options[1].delta[axis] ?? 0),
        Math.abs(q.options[2].delta[axis] ?? 0),
      )
      maxAbs[axis] += m
    }

    const pick = answers[i]
    if (pick === 0 || pick === 1 || pick === 2) {
      const d = q.options[pick].delta
      if (d.sc) raw.sc += d.sc
      if (d.hk) raw.hk += d.hk
      if (d.mn) raw.mn += d.mn
      if (d.wo) raw.wo += d.wo
    }
  }

  const toPct = (axis: AxisKey): number => {
    const denom = Math.max(1, maxAbs[axis])
    // Slight deterministic offset on exact zero based on combined answer parity to keep interesting spread
    const normalized = (raw[axis] / denom) * 44 + 50
    return Math.round(clamp(normalized, 6, 94))
  }

  const axes: AxisPercents = {
    sc: toPct('sc'),
    hk: toPct('hk'),
    mn: toPct('mn'),
    wo: toPct('wo'),
  }

  const code =
    (raw.sc >= 0 ? 'S' : 'C') +
    (raw.hk >= 0 ? 'H' : 'K') +
    (raw.mn >= 0 ? 'M' : 'N') +
    (raw.wo >= 0 ? 'W' : 'O')

  const species = SOUL_SPECIES_MAP[code] || SOUL_SPECIES[0]

  // Subtly personalize radar stats (+/- 6) based on the user's own intensity
  const radar: RadarStats = {
    social: clamp(Math.round(species.stats.social + (axes.sc - 50) * 0.12), 25, 99),
    fluff: clamp(Math.round(species.stats.fluff + (axes.hk - 50) * 0.08), 35, 99),
    cute: clamp(Math.round(species.stats.cute + (axes.hk - 50) * 0.1), 35, 99),
    chaos: clamp(Math.round(species.stats.chaos + (axes.wo - 50) * 0.12), 25, 99),
    heal: clamp(Math.round(species.stats.heal + (axes.hk - 50) * 0.08), 35, 99),
    cool: clamp(Math.round(species.stats.cool + (50 - axes.hk) * 0.1), 35, 99),
  }

  return { code, species, axes, radar }
}

/**
 * Symmetric, deterministic two-fursona compatibility engine.
 */
export function computeCompatibility(codeA: string, codeB: string): CompatibilityReport {
  const a = SOUL_SPECIES_MAP[codeA.toUpperCase()] || SOUL_SPECIES[0]
  const b = SOUL_SPECIES_MAP[codeB.toUpperCase()] || SOUL_SPECIES[0]

  const isSoulmate = a.soulmate === b.code || b.soulmate === a.code
  const isBestPartner = a.bestPartner === b.code || b.bestPartner === a.code
  const isTwin = a.code === b.code

  let sameAxes = 0
  for (let i = 0; i < 4; i++) {
    if (a.code[i] === b.code[i]) sameAxes++
  }

  // Symmetric hash bump (0..5) so different pairs feel distinct while staying symmetric
  const pairKey = [a.code, b.code].sort().join(':')
  let hash = 0
  for (let i = 0; i < pairKey.length; i++) {
    hash = (hash * 31 + pairKey.charCodeAt(i)) % 97
  }
  const nuance = hash % 5

  let score: number
  if (isSoulmate) {
    score = 96 + (nuance % 4) // 96..99
  } else if (isBestPartner) {
    score = 90 + nuance // 90..94
  } else if (isTwin) {
    score = 88 + (nuance % 5) // 88..92
  } else if (sameAxes === 3) {
    score = 84 + nuance // 84..88
  } else if (sameAxes === 2) {
    score = 80 + nuance // 80..84
  } else if (sameAxes === 1) {
    score = 77 + nuance // 77..81
  } else {
    // Complete opposites attract!
    score = 92 + (nuance % 4) // 92..95
  }

  score = clamp(score, 75, 99)

  let tier: string
  let title: string
  let summary: string
  let conTips: [string, string, string]

  if (isSoulmate || score >= 95) {
    tier = 'SSR · 天命灵魂共振'
    title = `${a.name} × ${b.name} · 宿命双子星`
    summary =
      '你们的兽魂波长呈现惊人的黄金互补！一个负责点燃火花，一个负责稳住温柔与气场，在兽聚同框出片率直接拉满到 200%。'
    conTips = [
      '📸 必拍姿势：一高一低背靠背回眸，或摸头杀贴贴抓拍',
      '🎁 互动暗号：互相给对方留一张手写签名版限定无料',
      '🍜 逛展分工：一个冲锋探路找机位，一个保管水壶和扇子',
    ]
  } else if (isTwin) {
    tier = 'SR+ · 同频镜像双生'
    title = `双倍 ${a.name} · 镜像默契拍档`
    summary =
      '几乎不用开口就知道对方下一秒想干嘛！审美偏好、逛展节奏和笑点高度同步，连挑毛料和约稿偏好都能一拍即合。'
    conTips = [
      '📸 必拍姿势：完全镜像的对称双人比爪姿势，效果绝佳',
      '🎁 互动暗号：组队穿同色系配饰，伪装成“官方双子设定”',
      '🍜 逛展提醒：记得互相提醒喝水散热，别玩嗨了忘看表！',
    ]
  } else if (isBestPartner || score >= 88) {
    tier = 'SR · 兽聚金牌搭子'
    title = `${a.name} × ${b.name} · 王牌逛展小队`
    summary =
      '相处起来完全没有压力的绝配拍档！既能一起放飞整活，也能在累了的时候安安静静并排坐着喝奶茶刷返图。'
    conTips = [
      '📸 必拍姿势：并排坐长椅晃尾巴 / 双人比心连拍',
      '🎁 互动暗号：帮对方多拍几张手机花絮，比正片还香',
      '🍜 散场仪式：约一顿热腾腾的夜宵复盘全场高光瞬间',
    ]
  } else {
    tier = 'R+ · 奇妙反差火花'
    title = `${a.name} × ${b.name} · 跨界惊喜组合`
    summary =
      '来自兽圈不同生态位的奇妙邂逅！你们看待活动和兽设的角度截然不同，碰撞在一起反而总能诞生让人意想不到的爆笑名场面。'
    conTips = [
      '📸 必拍姿势：一个扮酷不动、一个在旁边搞怪比耶反差照',
      '🎁 互动暗号：安利给对方一个自己最喜欢的冷门小众画师',
      '🍜 破冰建议：一起去「破冰大转盘」抽一个双人合影任务！',
    ]
  }

  return { score, tier, title, summary, conTips }
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = ''
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i])
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function fromBase64Url(token: string): Uint8Array | null {
  try {
    const pad = (4 - (token.length % 4)) % 4
    const b64 = token.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(pad)
    const bin = atob(b64)
    const out = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
    return out
  } catch {
    return null
  }
}

export function encodeShareToken(payload: SharePayload): string {
  const safeName = payload.name.trim().slice(0, 18)
  const packed = payload.axes
    ? `${payload.code}|${payload.axes.sc},${payload.axes.hk},${payload.axes.mn},${payload.axes.wo}|${safeName}`
    : `${payload.code}||${safeName}`
  const bytes = new TextEncoder().encode(packed)
  return toBase64Url(bytes)
}

export function decodeShareToken(token: string): SharePayload | null {
  const bytes = fromBase64Url(token.trim())
  if (!bytes) return null
  try {
    const text = new TextDecoder().decode(bytes)
    const parts = text.split('|')
    const code = (parts[0] || '').toUpperCase()
    if (!SOUL_SPECIES_MAP[code]) return null

    let axes: AxisPercents | undefined
    if (parts[1]) {
      const nums = parts[1].split(',').map((n) => Number(n))
      if (nums.length === 4 && nums.every((n) => Number.isFinite(n))) {
        axes = {
          sc: clamp(Math.round(nums[0]), 5, 95),
          hk: clamp(Math.round(nums[1]), 5, 95),
          mn: clamp(Math.round(nums[2]), 5, 95),
          wo: clamp(Math.round(nums[3]), 5, 95),
        }
      }
    }

    return {
      code,
      name: (parts.slice(2).join('|') || '').slice(0, 18),
      axes,
    }
  } catch {
    return null
  }
}

/**
 * Accepts a full FurSoul share URL (`...#r=TOKEN`), a raw token, or a 4-letter FurSoul code (`SHMW`).
 */
export function extractCodeFromInput(input: string): { code: string; name?: string } | null {
  const trimmed = input.trim()
  if (!trimmed) return null

  const upper = trimmed.toUpperCase()
  if (SOUL_SPECIES_MAP[upper]) {
    return { code: upper }
  }

  const hashMatch = trimmed.match(/#?r=([A-Za-z0-9_-]+)/)
  const candidate = hashMatch?.[1] || trimmed
  const decoded = decodeShareToken(candidate)
  if (decoded) {
    return { code: decoded.code, name: decoded.name || undefined }
  }

  return null
}
