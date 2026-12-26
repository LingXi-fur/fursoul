import {
  AXIS_META,
  RADAR_LABELS,
  SOUL_SPECIES_MAP,
  type AxisKey,
  type RadarStats,
  type SoulSpecies,
} from './soulData'
import type { AxisPercents, CompatibilityReport } from './soulEngine'

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  let line = ''
  let curY = y
  for (const ch of text) {
    const test = line + ch
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      ctx.fillText(line, x, curY)
      line = ch
      curY += lineHeight
    } else {
      line = test
    }
  }
  if (line) {
    ctx.fillText(line, x, curY)
    curY += lineHeight
  }
  return curY
}

function drawCosmicBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  c1: string,
  c2: string,
) {
  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#090a12')
  bg.addColorStop(0.55, '#111324')
  bg.addColorStop(1, '#08090f')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  // Soft neon glows
  const g1 = ctx.createRadialGradient(w * 0.2, h * 0.14, 10, w * 0.2, h * 0.14, 460)
  g1.addColorStop(0, `${c1}44`)
  g1.addColorStop(1, 'transparent')
  ctx.fillStyle = g1
  ctx.fillRect(0, 0, w, h)

  const g2 = ctx.createRadialGradient(w * 0.85, h * 0.8, 10, w * 0.85, h * 0.8, 480)
  g2.addColorStop(0, `${c2}3a`)
  g2.addColorStop(1, 'transparent')
  ctx.fillStyle = g2
  ctx.fillRect(0, 0, w, h)

  // Outer glowing border
  ctx.save()
  const strokeGrad = ctx.createLinearGradient(0, 0, w, h)
  strokeGrad.addColorStop(0, c1)
  strokeGrad.addColorStop(1, c2)
  ctx.strokeStyle = strokeGrad
  ctx.lineWidth = 4
  roundRect(ctx, 28, 28, w - 56, h - 56, 40)
  ctx.stroke()
  ctx.restore()
}

function drawRadarChart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  stats: RadarStats,
  accent: string,
  accent2: string,
) {
  const count = RADAR_LABELS.length
  const step = (Math.PI * 2) / count

  // Concentric hex rings
  for (let ring = 1; ring <= 4; ring++) {
    const r = (radius * ring) / 4
    ctx.beginPath()
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI / 2 + i * step
      const px = cx + Math.cos(ang) * r
      const py = cy + Math.sin(ang) * r
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath()
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'
    ctx.lineWidth = 1.5
    ctx.stroke()
  }

  // Spokes + Labels
  ctx.font = 'bold 22px system-ui, -apple-system, "PingFang SC", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI / 2 + i * step
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + Math.cos(ang) * radius, cy + Math.sin(ang) * radius)
    ctx.strokeStyle = 'rgba(255,255,255,0.1)'
    ctx.stroke()

    const lx = cx + Math.cos(ang) * (radius + 38)
    const ly = cy + Math.sin(ang) * (radius + 32)
    ctx.fillStyle = '#e4e4e7'
    ctx.fillText(RADAR_LABELS[i].zh, lx, ly)
  }

  // Value polygon
  const fillGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius)
  fillGrad.addColorStop(0, `${accent}77`)
  fillGrad.addColorStop(1, `${accent2}77`)
  ctx.beginPath()
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI / 2 + i * step
    const val = stats[RADAR_LABELS[i].key] / 100
    const px = cx + Math.cos(ang) * radius * val
    const py = cy + Math.sin(ang) * radius * val
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.fillStyle = fillGrad
  ctx.fill()
  ctx.strokeStyle = accent
  ctx.lineWidth = 3.5
  ctx.stroke()
}

export async function renderSoulPosterBlob(
  species: SoulSpecies,
  nickname: string,
  axes: AxisPercents,
  radar: RadarStats,
): Promise<Blob> {
  const W = 1080
  const H = 1560
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  drawCosmicBackdrop(ctx, W, H, species.accent, species.accent2)

  // Header brand bar
  ctx.font = 'bold 26px system-ui, -apple-system, "PingFang SC", sans-serif'
  ctx.fillStyle = '#a1a1aa'
  ctx.textAlign = 'left'
  ctx.fillText('🐾 FURSOUL · 兽魂图谱鉴定报告', 72, 92)

  ctx.textAlign = 'right'
  ctx.fillStyle = species.accent
  ctx.font = '900 28px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.fillText(`CODE ${species.code} · 稀有度 ${species.rarity}`, W - 72, 92)

  // Nickname chip
  const displayNick = nickname.trim() || '神秘毛毛'
  ctx.textAlign = 'center'
  ctx.fillStyle = 'rgba(255,255,255,0.08)'
  roundRect(ctx, W / 2 - 220, 128, 440, 56, 28)
  ctx.fill()
  ctx.font = 'bold 26px system-ui, -apple-system, "PingFang SC", sans-serif'
  ctx.fillStyle = '#f4f4f5'
  ctx.fillText(`受检者：${displayNick}`, W / 2, 165)

  // Big Glowing Emblem Circle
  const badgeGrad = ctx.createLinearGradient(W / 2 - 90, 215, W / 2 + 90, 395)
  badgeGrad.addColorStop(0, species.accent)
  badgeGrad.addColorStop(1, species.accent2)
  ctx.beginPath()
  ctx.arc(W / 2, 305, 92, 0, Math.PI * 2)
  ctx.fillStyle = badgeGrad
  ctx.fill()

  ctx.font = '88px "Apple Color Emoji", "Segoe UI Emoji", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(species.emoji, W / 2, 310)

  // Species title
  ctx.textBaseline = 'alphabetic'
  ctx.font = '900 72px system-ui, -apple-system, "PingFang SC", sans-serif'
  ctx.fillStyle = '#ffffff'
  ctx.fillText(species.name, W / 2, 476)

  ctx.font = '700 26px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.fillStyle = species.accent
  ctx.fillText(species.enName.toUpperCase(), W / 2, 518)

  // Tagline
  ctx.font = 'bold 28px system-ui, -apple-system, "PingFang SC", sans-serif'
  ctx.fillStyle = '#fde68a'
  ctx.fillText(species.tagline, W / 2, 574)

  // 3 Trait Pills
  const pillW = 246
  const gap = 24
  const startX = W / 2 - (pillW * 3 + gap * 2) / 2
  species.traits.forEach((tr, idx) => {
    const px = startX + idx * (pillW + gap)
    ctx.fillStyle = 'rgba(255,255,255,0.08)'
    roundRect(ctx, px, 608, pillW, 54, 27)
    ctx.fill()
    ctx.strokeStyle = `${species.accent}88`
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.font = 'bold 24px system-ui, -apple-system, "PingFang SC", sans-serif'
    ctx.fillStyle = '#ffffff'
    ctx.fillText(`✦ ${tr}`, px + pillW / 2, 644)
  })

  // Middle Card: Left Radar + Right 4 Axes
  ctx.fillStyle = 'rgba(255,255,255,0.05)'
  roundRect(ctx, 64, 694, W - 128, 412, 32)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.1)'
  ctx.lineWidth = 2
  ctx.stroke()

  drawRadarChart(ctx, 294, 900, 134, radar, species.accent, species.accent2)

  // 4-Axis bars on right half
  const axisKeys: AxisKey[] = ['sc', 'hk', 'mn', 'wo']
  const bx = 540
  const bw = 434
  axisKeys.forEach((key, idx) => {
    const meta = AXIS_META[key]
    const pct = axes[key]
    const by = 758 + idx * 82

    ctx.font = 'bold 21px system-ui, -apple-system, "PingFang SC", sans-serif'
    ctx.textAlign = 'left'
    ctx.fillStyle = pct >= 50 ? '#ffffff' : '#71717a'
    ctx.fillText(`${meta.leftCode} ${meta.leftLabel} ${pct}%`, bx, by)

    ctx.textAlign = 'right'
    ctx.fillStyle = pct < 50 ? '#ffffff' : '#71717a'
    ctx.fillText(`${100 - pct}% ${meta.rightLabel} ${meta.rightCode}`, bx + bw, by)

    ctx.fillStyle = 'rgba(255,255,255,0.12)'
    roundRect(ctx, bx, by + 16, bw, 18, 9)
    ctx.fill()

    ctx.fillStyle = meta.color
    roundRect(ctx, bx, by + 16, Math.max(18, (bw * pct) / 100), 18, 9)
    ctx.fill()
  })

  // Description + Habitat + Soulmate Card
  ctx.fillStyle = 'rgba(255,255,255,0.05)'
  roundRect(ctx, 64, 1134, W - 128, 304, 32)
  ctx.fill()

  ctx.textAlign = 'left'
  ctx.font = '26px system-ui, -apple-system, "PingFang SC", sans-serif'
  ctx.fillStyle = '#e4e4e7'
  wrapText(ctx, species.desc, 100, 1188, W - 200, 42)

  const mate = SOUL_SPECIES_MAP[species.soulmate]
  const partner = SOUL_SPECIES_MAP[species.bestPartner]
  ctx.font = 'bold 24px system-ui, -apple-system, "PingFang SC", sans-serif'
  ctx.fillStyle = '#fcd34d'
  ctx.fillText(`📍 兽聚出没点：${species.habitat}`, 100, 1348)

  ctx.fillStyle = '#f9a8d4'
  ctx.fillText(
    `💞 天命共振：${mate ? `${mate.emoji} ${mate.name} (${mate.code})` : species.soulmate}   ·   🤝 最佳搭子：${partner ? `${partner.emoji} ${partner.name}` : species.bestPartner}`,
    100,
    1398,
  )

  // Footer
  ctx.textAlign = 'center'
  ctx.font = '600 22px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.fillStyle = '#71717a'
  ctx.fillText('免费开源 · 100% 浏览器本地生成 · https://lingxi-fur.github.io/fursoul/', W / 2, H - 56)

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to export poster PNG'))),
      'image/png',
    )
  })
}

export async function renderCompatPosterBlob(
  spA: SoulSpecies,
  nameA: string,
  spB: SoulSpecies,
  nameB: string,
  report: CompatibilityReport,
): Promise<Blob> {
  const W = 1080
  const H = 1350
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  drawCosmicBackdrop(ctx, W, H, spA.accent, spB.accent)

  ctx.textAlign = 'center'
  ctx.font = 'bold 26px system-ui, -apple-system, "PingFang SC", sans-serif'
  ctx.fillStyle = '#a1a1aa'
  ctx.fillText('💞 FURSOUL · 双人兽魂契合度认证书', W / 2, 98)

  // Two Species Avatars + Heart Score
  const drawChip = (sp: SoulSpecies, nick: string, cx: number) => {
    const grad = ctx.createLinearGradient(cx - 75, 160, cx + 75, 310)
    grad.addColorStop(0, sp.accent)
    grad.addColorStop(1, sp.accent2)
    ctx.beginPath()
    ctx.arc(cx, 235, 76, 0, Math.PI * 2)
    ctx.fillStyle = grad
    ctx.fill()

    ctx.font = '72px "Apple Color Emoji", "Segoe UI Emoji", sans-serif'
    ctx.textBaseline = 'middle'
    ctx.fillText(sp.emoji, cx, 240)

    ctx.textBaseline = 'alphabetic'
    ctx.font = '900 34px system-ui, -apple-system, "PingFang SC", sans-serif'
    ctx.fillStyle = '#ffffff'
    ctx.fillText(nick.trim() || sp.name, cx, 360)

    ctx.font = 'bold 24px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillStyle = sp.accent
    ctx.fillText(`${sp.name} · ${sp.code}`, cx, 398)
  }

  drawChip(spA, nameA, 260)
  drawChip(spB, nameB, W - 260)

  // Center Score
  ctx.font = '900 94px ui-monospace, SFMono-Regular, Menlo, monospace'
  const scoreGrad = ctx.createLinearGradient(W / 2 - 110, 190, W / 2 + 110, 290)
  scoreGrad.addColorStop(0, '#fcd34d')
  scoreGrad.addColorStop(1, '#f472b6')
  ctx.fillStyle = scoreGrad
  ctx.fillText(`${report.score}%`, W / 2, 260)

  ctx.font = 'bold 24px system-ui, -apple-system, "PingFang SC", sans-serif'
  ctx.fillStyle = '#fde68a'
  ctx.fillText(report.tier, W / 2, 310)

  // Title banner
  ctx.fillStyle = 'rgba(255,255,255,0.07)'
  roundRect(ctx, 72, 444, W - 144, 88, 28)
  ctx.fill()
  ctx.font = '900 34px system-ui, -apple-system, "PingFang SC", sans-serif'
  ctx.fillStyle = '#ffffff'
  ctx.fillText(report.title, W / 2, 500)

  // Summary & Tips Card
  ctx.fillStyle = 'rgba(255,255,255,0.05)'
  roundRect(ctx, 72, 566, W - 144, 650, 32)
  ctx.fill()

  ctx.textAlign = 'left'
  ctx.font = '28px system-ui, -apple-system, "PingFang SC", sans-serif'
  ctx.fillStyle = '#e4e4e7'
  wrapText(ctx, report.summary, 114, 636, W - 228, 48)

  ctx.font = '900 28px system-ui, -apple-system, "PingFang SC", sans-serif'
  ctx.fillStyle = '#fcd34d'
  ctx.fillText('🐾 兽聚同框必做清单', 114, 838)

  report.conTips.forEach((tip, idx) => {
    const ty = 886 + idx * 100
    ctx.fillStyle = 'rgba(255,255,255,0.06)'
    roundRect(ctx, 114, ty, W - 228, 76, 20)
    ctx.fill()
    ctx.font = 'bold 24px system-ui, -apple-system, "PingFang SC", sans-serif'
    ctx.fillStyle = '#f4f4f5'
    ctx.fillText(tip, 140, ty + 47)
  })

  ctx.textAlign = 'center'
  ctx.font = '600 22px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.fillStyle = '#71717a'
  ctx.fillText('免费开源 · 快来测测你们的兽魂默契 · https://lingxi-fur.github.io/fursoul/', W / 2, H - 56)

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to export compatibility PNG'))),
      'image/png',
    )
  })
}
