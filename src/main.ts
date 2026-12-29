import './style.css'
import { filteredPoses, nextPick, landOn, shotText, type Group, type Pose } from './core/shots'
import { renderCompatPosterBlob, renderSoulPosterBlob } from './core/posterRenderer'
import {
  AXIS_META,
  RADAR_LABELS,
  SOUL_QUESTIONS,
  SOUL_SPECIES,
  SOUL_SPECIES_MAP,
  type AxisKey,
  type RadarStats,
  type SoulSpecies,
} from './core/soulData'
import {
  computeCompatibility,
  decodeShareToken,
  encodeShareToken,
  extractCodeFromInput,
  scoreAnswers,
  type AxisPercents,
  type SoulResult,
} from './core/soulEngine'
import {
  playWheelTick,
  playWheelWin,
  resolveWheelLandingIndex,
  rollFursonaIdea,
  WHEEL_COLORS,
  WHEEL_PRESETS,
  type FursonaIdea,
} from './core/wheelData'

type MainTab = 'quiz' | 'compat' | 'wheel' | 'dex'

const REPO_URL = 'https://github.com/LingXi-fur/fursoul'
const DISCUSSIONS_URL = `${REPO_URL}/discussions`
const FEEDBACK_URL = 'https://lingxi-fur.github.io/?app=fursoul#feedback'
const HUB_URL = 'https://lingxi-fur.github.io/'
const LOGO_URL = `${import.meta.env.BASE_URL}favicon.svg`

// App State
let activeTab: MainTab = 'quiz'
let nickname = ''
let quizStep = 0 // 0..11, or 12 = finished
let answers: number[] = Array(SOUL_QUESTIONS.length).fill(-1)
let activeResult: SoulResult | null = null
let sharedVisitorBanner = false

// Compat State
let compatCodeA = 'SHMW'
let compatNameA = ''
let compatCodeB = 'CKNO'
let compatNameB = ''

// Wheel State
let activePresetId = WHEEL_PRESETS[0].id
let wheelItems: string[] = [...WHEEL_PRESETS[0].items]
let wheelRotation = 0
let wheelSpinning = false
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let group: Group = 1
let seated = false
let noTouch = true
let activePoses = filteredPoses(group, seated, noTouch)
let customItems = ['自由发挥', '看向旁边的朋友']
const shots: { pose: Pose; done: boolean }[] = []
const drawn = new Set<number>()
let lastPick = -1
let animation: Animation | null = null
let wheelSoundOn = false
let instant = reduced.matches

function cancelSpin() {
  animation?.cancel()
  animation = null
  wheelSpinning = false
  const btn = document.querySelector<HTMLButtonElement>('#btnSpinWheel')
  if (btn) {
    btn.disabled = false
    btn.textContent = instant ? '直接抽一个' : '转一下'
  }
}

function resetDraw() {
  cancelSpin()
  drawn.clear()
  wheelResultText = ''
  wheelRotation = 0
  lastPick = -1
}
function usePoseFilter() {
  activePresetId = 'pose'
  activePoses = filteredPoses(group, seated, noTouch)
  wheelItems = activePoses.map(p => p.title)
  resetDraw()
}

function restorePoses() {
  if (!/^#pose(?:=|$)/.test(location.hash)) return false
  const params = new URLSearchParams(location.hash.slice(1))
  const n = Number(params.get('pose'))
  group = n === 2 || n === 3 ? n : 1
  seated = params.get('sit') === '1'
  noTouch = params.get('touch') !== '1'
  activeTab = 'wheel'
  usePoseFilter()
  return true
}

function filterLink() {
  return location.origin + location.pathname + '#pose=' + group + '&sit=' + Number(seated) + '&touch=' + Number(!noTouch)
}

function currentPose() {
  return activePresetId === 'pose' && lastPick >= 0 ? activePoses[lastPick] : undefined
}

let wheelResultText = ''
let currentIdea: FursonaIdea = rollFursonaIdea()

// Check shared result hash `#r=...`
function hydrateFromHash() {
  const m = window.location.hash.match(/r=([A-Za-z0-9_-]+)/)
  if (!m?.[1]) return
  const payload = decodeShareToken(m[1])
  if (!payload) return
  const species = SOUL_SPECIES_MAP[payload.code]
  if (!species) return
  nickname = payload.name
  const axes: AxisPercents = payload.axes || {
    sc: species.code[0] === 'S' ? 76 : 26,
    hk: species.code[1] === 'H' ? 78 : 24,
    mn: species.code[2] === 'M' ? 75 : 25,
    wo: species.code[3] === 'W' ? 74 : 28,
  }
  activeResult = {
    code: species.code,
    species,
    axes,
    radar: { ...species.stats },
  }
  compatCodeB = species.code
  compatNameB = payload.name
  quizStep = SOUL_QUESTIONS.length
  sharedVisitorBanner = true
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

let toastTimer: number | null = null
function showToast(msg: string) {
  const el = document.getElementById('toast')
  if (!el) return
  el.textContent = msg
  el.classList.add('show')
  if (toastTimer) window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => el.classList.remove('show'), 2300)
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}

function renderRadarSvg(stats: RadarStats, accent: string, accent2: string): string {
  const cx = 135
  const cy = 126
  const rMax = 84
  const count = RADAR_LABELS.length
  const step = (Math.PI * 2) / count

  const ringPolys = [0.25, 0.5, 0.75, 1]
    .map((scale) => {
      const pts = Array.from({ length: count }, (_, i) => {
        const ang = -Math.PI / 2 + i * step
        return `${(cx + Math.cos(ang) * rMax * scale).toFixed(1)},${(cy + Math.sin(ang) * rMax * scale).toFixed(1)}`
      }).join(' ')
      return `<polygon points="${pts}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>`
    })
    .join('')

  const spokesAndLabels = RADAR_LABELS.map((item, i) => {
    const ang = -Math.PI / 2 + i * step
    const x2 = cx + Math.cos(ang) * rMax
    const y2 = cy + Math.sin(ang) * rMax
    const lx = cx + Math.cos(ang) * (rMax + 24)
    const ly = cy + Math.sin(ang) * (rMax + 19)
    return `
      <line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(255,255,255,0.1)"/>
      <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" fill="#e4e4e7" font-size="11" font-weight="800">${item.zh}</text>
    `
  }).join('')

  const valPts = RADAR_LABELS.map((item, i) => {
    const ang = -Math.PI / 2 + i * step
    const v = stats[item.key] / 100
    return `${(cx + Math.cos(ang) * rMax * v).toFixed(1)},${(cy + Math.sin(ang) * rMax * v).toFixed(1)}`
  }).join(' ')

  return `
    <svg viewBox="0 0 270 252" style="width:100%;max-width:290px;display:block;margin:0 auto">
      <defs>
        <linearGradient id="radarGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.52"/>
          <stop offset="100%" stop-color="${accent2}" stop-opacity="0.52"/>
        </linearGradient>
      </defs>
      ${ringPolys}
      ${spokesAndLabels}
      <polygon points="${valPts}" fill="url(#radarGrad)" stroke="${accent}" stroke-width="2.5"/>
    </svg>
  `
}

function buildResultHtml(res: SoulResult): string {
  const sp = res.species
  const mate = SOUL_SPECIES_MAP[sp.soulmate]
  const partner = SOUL_SPECIES_MAP[sp.bestPartner]

  const axisRows = (['sc', 'hk', 'mn', 'wo'] as AxisKey[])
    .map((key) => {
      const m = AXIS_META[key]
      const pct = res.axes[key]
      return `
        <div class="axis-row">
          <div class="axis-head">
            <span style="color:${pct >= 50 ? '#fff' : '#71717a'}">${m.leftCode} ${m.leftLabel} ${pct}%</span>
            <span style="color:${pct < 50 ? '#fff' : '#71717a'}">${100 - pct}% ${m.rightLabel} ${m.rightCode}</span>
          </div>
          <div class="axis-bar">
            <div class="axis-fill" style="width:${pct}%;background:${m.color}"></div>
          </div>
        </div>
      `
    })
    .join('')

  return `
    ${
      sharedVisitorBanner
        ? `
      <div class="card" style="margin-bottom:14px;border-color:rgba(245,158,11,0.5);background:rgba(245,158,11,0.1)">
        <div class="row" style="justify-content:space-between">
          <div style="font-size:13px;font-weight:800;color:#fde68a">
            ✨ 你正在查看好友 ${escapeHtml(nickname || '神秘毛毛')} 的兽魂档案（${sp.name}）！
          </div>
          <button id="btnTakeMyQuiz" class="btn primary small">🧬 测测我的兽魂 & 对比契合度</button>
        </div>
      </div>`
        : ''
    }
    <div class="result-hero" style="border-color:${sp.accent}66">
      <div class="row" style="justify-content:space-between;align-items:flex-start">
        <div class="row" style="align-items:center;gap:14px">
          <div class="emblem" style="background:linear-gradient(135deg,${sp.accent},${sp.accent2})">${sp.emoji}</div>
          <div>
            <div style="font-family:ui-monospace,monospace;font-size:12px;font-weight:900;color:${sp.accent}">
              FURSOUL CODE · ${sp.code} · 稀有度 ${sp.rarity}
            </div>
            <h2 style="margin:3px 0 2px;font-size:clamp(24px,4vw,34px);font-weight:900">${sp.name} <span style="font-size:14px;color:var(--muted);font-weight:700">${sp.enName}</span></h2>
            <div style="color:#fde68a;font-weight:800;font-size:14px">${sp.tagline}</div>
          </div>
        </div>
        <div style="min-width:190px">
          <label style="display:block;font-size:11px;font-weight:800;color:var(--muted);margin-bottom:4px">自定义海报毛名 / 昵称</label>
          <input id="nickInput" class="input" maxlength="18" placeholder="输入你的毛名..." value="${escapeHtml(nickname)}" />
        </div>
      </div>

      <div class="row" style="margin-top:14px">
        ${sp.traits.map((t) => `<span class="pill-tag" style="border-color:${sp.accent}66">✦ ${t}</span>`).join('')}
      </div>

      <div class="result-grid">
        <div class="card" style="background:rgba(0,0,0,0.28);padding:16px">
          <div style="font-size:12px;font-weight:800;color:var(--muted);margin-bottom:6px;text-align:center">六维兽魂雷达图</div>
          ${renderRadarSvg(res.radar, sp.accent, sp.accent2)}
        </div>
        <div class="card" style="background:rgba(0,0,0,0.28);padding:16px">
          <div style="font-size:12px;font-weight:800;color:var(--muted);margin-bottom:12px">四维兽魂坐标光谱</div>
          ${axisRows}
          <p style="margin:14px 0 10px;font-size:13px;color:#e4e4e7">${sp.desc}</p>
          <div style="font-size:12px;color:#fcd34d;font-weight:700">📍 兽聚出没点：${sp.habitat}</div>
          <div class="row" style="margin-top:10px;font-size:12px">
            <button data-jump-compat="${sp.soulmate}" class="btn small sky">💞 天命共振：${mate.emoji} ${mate.name} (${mate.code})</button>
            <button data-jump-compat="${sp.bestPartner}" class="btn small ok">🤝 最佳搭子：${partner.emoji} ${partner.name}</button>
          </div>
        </div>
      </div>

      <div class="row" style="margin-top:18px">
        <button id="btnExportPoster" class="btn primary">🖼️ 一键保存 1080p 兽魂鉴定海报 (PNG)</button>
        <button id="btnCopyShare" class="btn sky">🔗 复制专属结果分享链</button>
        <button id="btnGoCompat" class="btn ok">💞 去测双人兽魂契合度</button>
        <button id="btnRetake" class="btn">🔄 重新测试</button>
      </div>
    </div>
  `
}

function buildQuizHtml(): string {
  if (quizStep >= SOUL_QUESTIONS.length && activeResult) {
    return buildResultHtml(activeResult)
  }
  const q = SOUL_QUESTIONS[quizStep]
  const pct = Math.round(((quizStep + 1) / SOUL_QUESTIONS.length) * 100)
  const picked = answers[quizStep]

  return `
    <div class="card">
      <div class="row" style="justify-content:space-between;margin-bottom:10px">
        <span style="font-size:12px;font-weight:900;color:#fcd34d">🧬 兽魂图谱实验室 · 第 ${quizStep + 1} / ${SOUL_QUESTIONS.length} 题</span>
        <div class="row" style="gap:6px">
          ${quizStep > 0 ? `<button id="btnPrevQ" class="btn small">← 上一题</button>` : ''}
          <button id="btnQuickDemo" class="btn small" title="随机快速预览结果">🎲 随便测一个</button>
        </div>
      </div>
      <div class="progress-track"><div class="progress-bar" style="width:${pct}%"></div></div>

      <span class="q-scene">${q.scene}</span>
      <h2 class="q-title">${q.prompt}</h2>

      <div class="opt-list">
        ${q.options
          .map(
            (opt, idx) => `
          <button type="button" class="opt-btn ${picked === idx ? 'picked' : ''}" data-opt="${idx}">
            <span style="font-size:14px;font-weight:700">${['A', 'B', 'C'][idx]}. ${opt.label}</span>
            <span class="opt-hint">${opt.hint}</span>
          </button>
        `,
          )
          .join('')}
      </div>

      <div style="margin-top:18px;padding-top:14px;border-top:1px solid rgba(255,255,255,0.07);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px">
        <div style="font-size:12px;color:var(--muted)">🔒 100% 浏览器本地推演 · 30 秒生成 16 型兽魂专属海报</div>
        <div class="row" style="gap:8px">
          <input id="quizNickInput" class="input" style="width:170px;padding:6px 10px" maxlength="18" placeholder="可选：先填毛名..." value="${escapeHtml(nickname)}" />
        </div>
      </div>
    </div>
  `
}

function buildCompatHtml(): string {
  const spA = SOUL_SPECIES_MAP[compatCodeA] || SOUL_SPECIES[0]
  const spB = SOUL_SPECIES_MAP[compatCodeB] || SOUL_SPECIES[15]
  const report = computeCompatibility(spA.code, spB.code)

  const optionsHtml = (selected: string) =>
    SOUL_SPECIES.map(
      (s) =>
        `<option value="${s.code}" ${s.code === selected ? 'selected' : ''}>${s.emoji} ${s.name} (${s.code})</option>`,
    ).join('')

  return `
    <div class="card">
      <div class="row" style="justify-content:space-between;margin-bottom:14px">
        <div>
          <h2 style="margin:0;font-size:20px;font-weight:900">💞 双人兽魂 CP / 兽聚搭子契合度鉴定</h2>
          <p style="margin:4px 0 0;font-size:12px;color:var(--muted)">选择两只毛毛的兽魂物种，或直接粘贴好友的分享链接一键识别！</p>
        </div>
        <button id="btnRandPair" class="btn small">🎲 随机抽一对</button>
      </div>

      <div class="row" style="margin-bottom:14px">
        <input id="pasteFriendInput" class="input" style="flex:1;min-width:220px" placeholder="📋 粘贴好友的 FurSoul 分享链接（...#r=xxx）或 4 位代码（如 CHMO），自动填入右侧" />
        <button id="btnParseFriend" class="btn sky small">自动识别填入</button>
      </div>

      <div class="compat-grid">
        <div class="card" style="background:var(--panel2);padding:14px">
          <div style="font-size:12px;font-weight:800;color:${spA.accent};margin-bottom:8px">🐾 毛毛 A（我）</div>
          <input id="compatNameA" class="input" maxlength="18" placeholder="毛名/昵称（可选）" value="${escapeHtml(compatNameA)}" style="margin-bottom:8px" />
          <select id="compatSelA" class="select">${optionsHtml(spA.code)}</select>
        </div>
        <div class="card" style="background:var(--panel2);padding:14px">
          <div style="font-size:12px;font-weight:800;color:${spB.accent};margin-bottom:8px">🐾 毛毛 B（好友 / CP / 搭子）</div>
          <input id="compatNameB" class="input" maxlength="18" placeholder="好友毛名（可选）" value="${escapeHtml(compatNameB)}" style="margin-bottom:8px" />
          <select id="compatSelB" class="select">${optionsHtml(spB.code)}</select>
        </div>
      </div>

      <div class="result-hero" style="margin-top:16px;text-align:center">
        <div style="font-size:28px;margin-bottom:6px">${spA.emoji} 💞 ${spB.emoji}</div>
        <div class="score-big">${report.score}%</div>
        <div style="font-size:13px;font-weight:900;color:#fde68a;margin:4px 0">${report.tier}</div>
        <h3 style="margin:6px 0 8px;font-size:20px;font-weight:900">${report.title}</h3>
        <p style="max-width:620px;margin:0 auto 14px;font-size:13px;color:#d4d4d8">${report.summary}</p>
        <div style="display:grid;gap:8px;max-width:600px;margin:0 auto 16px;text-align:left">
          ${report.conTips
            .map(
              (tip) =>
                `<div style="padding:9px 13px;border-radius:12px;background:rgba(255,255,255,0.06);font-size:13px;font-weight:700">${tip}</div>`,
            )
            .join('')}
        </div>
        <button id="btnExportCompat" class="btn primary">🖼️ 保存双人兽魂 CP 认证海报 (1080p PNG)</button>
      </div>
    </div>
  `
}

function filtersHtml() {
  if (activePresetId !== 'pose') return ''
  return `<section class="filters" aria-label="动作范围">
    <div class="row">
      ${['单人','双人','多人'].map((name,i) =>
        `<button class="btn small ${group === i+1 ? 'primary' : ''}" aria-pressed="${group === i+1}" data-group="${i+1}">${name}</button>`).join('')}
      <button id="filterLink" class="btn small">复制筛选链接</button>
    </div>
    <div class="row">
      <label><input id="seated" type="checkbox" ${seated ? 'checked' : ''} /> 坐着能做</label>
      <label><input id="noTouch" type="checkbox" ${noTouch ? 'checked' : ''} ${group===1?'disabled':''} /> 无接触</label>
    </div>
    ${group !== 1 && !noTouch ? '<div class="touch-hint">可能抽到接触动作，先确认每个人都愿意。</div>' : ''}
  </section>`
}

function picksHtml() {
  const pose = currentPose()
  const saved = shots.some(s => s.pose === pose)
  return `<div id="wheelWinBox" class="win-banner" role="status">
    ${wheelResultText ? escapeHtml(wheelResultText) : activePresetId === 'pose' ? '选好人数，抽一个动作试试' : '抽取下一道题'}
    ${pose ? `<div id="direction">${escapeHtml(pose.direction)}</div>
      <button id="addShot" class="btn small" ${saved?'disabled':''}>${saved?'已加入清单':'＋ 加入拍摄清单'}</button>` : ''}
  </div>`
}

function shotListHtml() {
  if (!shots.length) return ''
  return `<section class="card shot-list">
    <div class="row">
      <strong>拍摄清单 · ${shots.filter(s=>s.done).length}/${shots.length}</strong>
      <button id="copyShots" class="btn small">复制</button>
      <button id="saveShots" class="btn small">存为 TXT</button>
    </div>
    ${shots.map(({pose:p,done},i)=>`<div class="shot">
      <label><input data-done="${i}" type="checkbox" ${done?'checked':''} />
        <span>${['','单人','双人','多人'][p.group]} · ${p.title}</span></label>
      <button class="btn small" aria-label="移除${p.title}" data-remove="${i}">移除</button>
      <p>${p.direction}</p></div>`).join('')}
    <small>仅在当前页面保留，离开前可复制或下载。</small>
  </section>`
}

function buildWheelHtml(): string {
  return `
    <div class="wheel-layout">
      <div class="card wheel-stage">
        <div class="row" style="width:100%;justify-content:space-between">
          <div style="font-size:15px;font-weight:900">🎡 兽聚破冰 & 拍毛大转盘</div>
          <button id="btnMuteWheel" class="btn small">${wheelSoundOn ? '🔊 音效开' : '🔇 已静音'}</button>
        </div>

        ${filtersHtml()}
        <div class="row wheel-progress">
          <label><input type="checkbox" id="instant" ${instant || reduced.matches ? 'checked' : ''} ${reduced.matches ? 'disabled' : ''}/> 直接抽取</label>
          <span id="drawProgress">${drawn.size} / ${wheelItems.length} · 本轮不重复</span>
        </div>
        <div class="wheel-pointer"></div>
        <canvas id="wheelCanvas" width="420" height="420"></canvas>

        <button id="btnSpinWheel" class="btn primary" style="width:100%;padding:13px;font-size:15px" ${wheelSpinning ? 'disabled' : ''}>
          ${instant || reduced.matches ? '直接抽一个' : '转一下'}
        </button>

        ${picksHtml()}
        <textarea class="textarea" id="manualCopy" aria-label="手动复制" readonly hidden></textarea>
      </div>

      <div style="display:grid;gap:14px;min-width:0">
        ${shotListHtml()}
        <div class="card">
          <div style="font-size:14px;font-weight:900;margin-bottom:10px">切换题库</div>
          <div class="row" style="margin-bottom:12px">
            ${WHEEL_PRESETS.map(
              (p) => `
              <button data-preset="${p.id}" class="btn small ${activePresetId === p.id ? 'primary' : ''}">
                ${p.emoji} ${p.name}
              </button>
            `,
            ).join('')}
          </div>
          <button id="customWheel" class="btn small ${activePresetId==='custom'?'primary':''}">自定义题库</button>
          ${activePresetId === 'pose' ?
            '<p class="wheel-tip">动作库可按人数和姿势筛选。自定义题库请自行确认每项动作合适。</p>' :
            `<label for="wheelEditor" class="wheel-tip">编辑选项，每行一项，2–36 项，重复项自动合并。</label>
            <textarea id="wheelEditor" maxlength="2400" class="textarea" rows="6">${escapeHtml(wheelItems.join('\n'))}</textarea>`}
        </div>

        <div class="card" style="border-color:rgba(139,92,246,0.45)">
          <div class="row" style="justify-content:space-between;margin-bottom:10px">
            <div style="font-size:14px;font-weight:900">🎲 兽设灵感盲盒（给画师/捏新设）</div>
            <button id="btnRollIdea" class="btn small sky">✨ 再抽一个</button>
          </div>
          <div style="display:grid;gap:6px;font-size:13px;background:#0a0b12;padding:12px;border-radius:14px;border:1px solid var(--border)">
            <div>🐾 <strong>物种原型：</strong><span style="color:#fcd34d">${currentIdea.species}</span></div>
            <div>🎨 <strong>毛色搭配：</strong><span style="color:#f9a8d4">${currentIdea.palette}</span></div>
            <div>✨ <strong>招牌特征：</strong><span style="color:#7dd3fc">${currentIdea.feature}</span></div>
            <div>💬 <strong>灵魂反差：</strong><span style="color:#6ee7b7">${currentIdea.vibe}</span></div>
          </div>
          <button id="btnCopyIdea" class="btn small" style="margin-top:10px;width:100%">📋 复制这段兽设灵感文案</button>
        </div>
      </div>
    </div>
  `
}

function buildDexHtml(): string {
  return `
    <div class="card">
      <div class="row" style="justify-content:space-between;margin-bottom:14px">
        <div>
          <h2 style="margin:0;font-size:20px;font-weight:900">📖 FurSoul 16 型兽魂物种完整图鉴</h2>
          <p style="margin:4px 0 0;font-size:12px;color:var(--muted)">点击任意物种卡片，可立即查看该物种完整雷达档案或导出海报！</p>
        </div>
      </div>
      <div class="dex-grid">
        ${SOUL_SPECIES.map(
          (s: SoulSpecies) => `
          <div class="dex-card" data-dex-code="${s.code}">
            <div class="row" style="justify-content:space-between">
              <span style="font-size:30px">${s.emoji}</span>
              <span style="font-family:ui-monospace,monospace;font-size:11px;font-weight:900;color:${s.accent}">${s.code} · ${s.rarity}</span>
            </div>
            <div style="font-weight:900;font-size:15px;margin-top:6px">${s.name}</div>
            <div style="font-size:11px;color:var(--muted);margin-top:3px">${s.tagline}</div>
          </div>
        `,
        ).join('')}
      </div>
    </div>
  `
}

function drawWheelCanvas() {
  const canvas = document.getElementById('wheelCanvas') as HTMLCanvasElement | null
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const W = canvas.width
  const cx = W / 2
  const cy = W / 2
  const r = cx - 10
  const items = wheelItems.length > 36 ? ['最多 36 项'] : wheelItems.length > 0 ? wheelItems : ['再加两个选项吧~']
  const count = items.length
  const slice = (Math.PI * 2) / count

  ctx.clearRect(0, 0, W, W)

  for (let i = 0; i < count; i++) {
    const start = wheelRotation + i * slice
    const end = start + slice
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.arc(cx, cy, r, start, end)
    ctx.closePath()
    ctx.fillStyle = WHEEL_COLORS[i % WHEEL_COLORS.length]
    ctx.fill()
    ctx.strokeStyle = '#09090b'
    ctx.lineWidth = 2.5
    ctx.stroke()

    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(start + slice / 2)
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#09090b'
    ctx.font = `900 ${count > 10 ? 13 : 15}px system-ui, -apple-system, "PingFang SC", sans-serif`
    const label = items[i].length > 10 ? `${items[i].slice(0, 9)}…` : items[i]
    ctx.fillText(label, r - 18, 0)
    ctx.restore()
  }

  // Center Hub
  ctx.beginPath()
  ctx.arc(cx, cy, 34, 0, Math.PI * 2)
  ctx.fillStyle = '#09090b'
  ctx.fill()
  ctx.strokeStyle = '#fcd34d'
  ctx.lineWidth = 4
  ctx.stroke()

  ctx.font = '26px "Apple Color Emoji", "Segoe UI Emoji", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('🐾', cx, cy + 1)
}

function spinWheel() {
  if (wheelSpinning) return
  if (wheelItems.length < 2 || wheelItems.length > 36) return showToast('请填写 2–36 个不同的选项。')
  const index = nextPick(wheelItems.length, drawn, lastPick)
  const target = landOn(wheelRotation, index, wheelItems.length)
  const canvas = document.querySelector<HTMLCanvasElement>('#wheelCanvas')!
  const btn = document.querySelector<HTMLButtonElement>('#btnSpinWheel')!
  const finish = () => {
    animation = null
    wheelSpinning = false
    wheelRotation = target % (Math.PI * 2)
    lastPick = resolveWheelLandingIndex(wheelRotation, wheelItems.length)
    if (drawn.size === wheelItems.length) drawn.clear()
    drawn.add(lastPick)
    wheelResultText = wheelItems[lastPick]
    if (wheelSoundOn) playWheelWin()
    renderApp()
    document.getElementById('btnSpinWheel')?.focus({ preventScroll: true })
  }
  if (instant || reduced.matches || !canvas.animate) return finish()
  wheelSpinning = true
  btn.disabled = true
  btn.textContent = '转动中…'
  if (wheelSoundOn) playWheelTick()
  const spin = canvas.animate([
    { transform: 'rotate(0rad)' },
    { transform: 'rotate(' + (target - wheelRotation) + 'rad)' },
  ], { duration: 1450, easing: 'cubic-bezier(.1,.66,.16,1)' })
  animation = spin
  spin.onfinish = () => { if (animation === spin) finish() }
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    showToast('已复制')
  } catch {
    const field = document.querySelector<HTMLTextAreaElement>('#manualCopy')!
    field.hidden = false
    field.value = text
    field.select()
  }
}

function bindShots() {
  document.querySelectorAll<HTMLButtonElement>('[data-group]').forEach(b => {
    b.onclick = () => {
      group = Number(b.dataset.group) as Group
      if (group === 1) noTouch = true
      usePoseFilter()
      renderApp()
    }
  })
  const change = (id: string, cb: (value:boolean) => void) => {
    const input = document.querySelector<HTMLInputElement>('#'+id)
    if (input) input.onchange = () => { cb(input.checked); renderApp() }
  }
  change('seated', v => { seated=v; usePoseFilter() })
  change('noTouch', v => { noTouch=v; usePoseFilter() })
  change('instant', v => { instant=v })
  const click = (id:string, cb:()=>void) => {
    const b = document.getElementById(id)
    if (b) b.onclick = cb
  }
  click('addShot', () => {
    const pose = currentPose()
    if (pose && !shots.some(s=>s.pose===pose)) shots.push({pose,done:false})
    renderApp()
  })
  click('filterLink', () => void copyText(filterLink()))
  click('copyShots', () => void copyText(shotText(shots)))
  click('saveShots', () => downloadBlob(new Blob([shotText(shots)],{type:'text/plain;charset=utf-8'}),'FurSoul-shots.txt'))
  click('customWheel', () => {
    activePresetId = 'custom'
    wheelItems = [...customItems]
    resetDraw()
    renderApp()
    document.getElementById('wheelEditor')?.focus()
  })
  document.querySelectorAll<HTMLInputElement>('[data-done]').forEach(el => {
    el.onchange = () => { shots[Number(el.dataset.done)].done=el.checked; renderApp() }
  })
  document.querySelectorAll<HTMLButtonElement>('[data-remove]').forEach(el => {
    el.onclick = () => { shots.splice(Number(el.dataset.remove),1); renderApp() }
  })
}

function renderApp() {
  if (wheelSpinning) cancelSpin()
  const root = document.getElementById('app')!
  let bodyHtml = ''
  if (activeTab === 'quiz') bodyHtml = buildQuizHtml()
  else if (activeTab === 'compat') bodyHtml = buildCompatHtml()
  else if (activeTab === 'wheel') bodyHtml = buildWheelHtml()
  else bodyHtml = buildDexHtml()

  root.innerHTML = `
    <div class="wrap">
      <header class="topbar">
        <div class="brand">
          <img src="${LOGO_URL}" alt="FurSoul" />
          <div>
            <div>
              <span class="brand-title">FurSoul</span>
              <span class="badge">零依赖 · 100% 本地</span>
            </div>
            <div class="sub">16 型兽魂图谱实验室 · 双人 CP 契合度 & 兽聚破冰大转盘</div>
          </div>
        </div>
        <nav class="tabs">
          <button class="tab-btn ${activeTab === 'quiz' ? 'active' : ''}" data-tab="quiz">🧬 兽魂测试</button>
          <button class="tab-btn ${activeTab === 'compat' ? 'active' : ''}" data-tab="compat">💞 双人契合度</button>
          <button class="tab-btn ${activeTab === 'wheel' ? 'active' : ''}" data-tab="wheel">🎡 破冰转盘</button>
          <button class="tab-btn ${activeTab === 'dex' ? 'active' : ''}" data-tab="dex">📖 16 图鉴</button>
        </nav>
      </header>

      <main class="section">${bodyHtml}</main>

      <footer class="footer">
        <div>🐾 <strong>FurSoul v1.1</strong> — 免费开源 MIT · 零运行时依赖 · 100% 浏览器本地生成与导出</div>
        <div class="row" style="gap:12px">
          <a href="${FEEDBACK_URL}" target="_blank" rel="noopener noreferrer" style="color:#fcd34d;font-weight:800">💡 反馈 / 许愿新物种</a>
          <a href="${DISCUSSIONS_URL}" target="_blank" rel="noopener noreferrer">💬 晒海报交流区</a>
          <a href="${HUB_URL}" target="_blank" rel="noopener noreferrer">🌐 全部开源项目总站</a>
          <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        </div>
      </footer>
    </div>
    <div id="toast" class="toast"></div>
  `

  bindEvents()
  if (activeTab === 'wheel') drawWheelCanvas()
}

function bindEvents() {
  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
    btn.onclick = () => {
      activeTab = btn.dataset.tab as MainTab
      if (activeTab !== 'wheel' && location.hash.startsWith('#pose')) history.replaceState(null,'',location.pathname)
      renderApp()
    }
  })

  // Quiz interactions
  const quizNick = document.getElementById('quizNickInput') as HTMLInputElement | null
  if (quizNick) {
    quizNick.oninput = () => {
      nickname = quizNick.value
    }
  }

  document.querySelectorAll<HTMLButtonElement>('[data-opt]').forEach((btn) => {
    btn.onclick = () => {
      const idx = Number(btn.dataset.opt)
      answers[quizStep] = idx
      if (quizStep < SOUL_QUESTIONS.length - 1) {
        quizStep++
      } else {
        activeResult = scoreAnswers(answers)
        compatCodeA = activeResult.code
        compatNameA = nickname
        quizStep = SOUL_QUESTIONS.length
        sharedVisitorBanner = false
      }
      renderApp()
    }
  })

  const btnPrev = document.getElementById('btnPrevQ')
  if (btnPrev) {
    btnPrev.onclick = () => {
      if (quizStep > 0) quizStep--
      renderApp()
    }
  }

  const btnQuickDemo = document.getElementById('btnQuickDemo')
  if (btnQuickDemo) {
    btnQuickDemo.onclick = () => {
      answers = SOUL_QUESTIONS.map(() => Math.floor(Math.random() * 3))
      activeResult = scoreAnswers(answers)
      compatCodeA = activeResult.code
      compatNameA = nickname
      quizStep = SOUL_QUESTIONS.length
      sharedVisitorBanner = false
      renderApp()
    }
  }

  // Result interactions
  const nickInput = document.getElementById('nickInput') as HTMLInputElement | null
  if (nickInput) {
    nickInput.oninput = () => {
      nickname = nickInput.value
      compatNameA = nickname
    }
  }

  const btnTakeMyQuiz = document.getElementById('btnTakeMyQuiz')
  if (btnTakeMyQuiz) {
    btnTakeMyQuiz.onclick = () => {
      if (activeResult) {
        compatCodeB = activeResult.code
        compatNameB = nickname
      }
      nickname = ''
      answers = Array(SOUL_QUESTIONS.length).fill(-1)
      quizStep = 0
      activeResult = null
      sharedVisitorBanner = false
      window.history.replaceState(null, '', window.location.pathname)
      renderApp()
    }
  }

  const btnExportPoster = document.getElementById('btnExportPoster')
  if (btnExportPoster && activeResult) {
    btnExportPoster.onclick = async () => {
      try {
        const blob = await renderSoulPosterBlob(
          activeResult!.species,
          nickname,
          activeResult!.axes,
          activeResult!.radar,
        )
        downloadBlob(blob, `fursoul-${activeResult!.code.toLowerCase()}.png`)
        showToast('✅ 已导出 1080×1560 高清兽魂鉴定海报！')
      } catch {
        showToast('导出海报失败，请重试')
      }
    }
  }

  const btnCopyShare = document.getElementById('btnCopyShare')
  if (btnCopyShare && activeResult) {
    btnCopyShare.onclick = async () => {
      const token = encodeShareToken({
        code: activeResult!.code,
        name: nickname,
        axes: activeResult!.axes,
      })
      const url = `${window.location.origin}${window.location.pathname}#r=${token}`
      try {
        await navigator.clipboard.writeText(
          `🐾 我的兽魂鉴定结果是「${activeResult!.species.emoji} ${activeResult!.species.name} (${activeResult!.code})」！点击查看并测测我们的兽魂契合度：${url}`,
        )
        showToast('🔗 已复制结果分享链！快发群里或好友对比契合度')
      } catch {
        showToast('复制失败，请手动复制地址栏链接')
      }
    }
  }

  const btnGoCompat = document.getElementById('btnGoCompat')
  if (btnGoCompat && activeResult) {
    btnGoCompat.onclick = () => {
      compatCodeA = activeResult!.code
      compatNameA = nickname
      activeTab = 'compat'
      renderApp()
    }
  }

  document.querySelectorAll<HTMLButtonElement>('[data-jump-compat]').forEach((btn) => {
    btn.onclick = () => {
      if (activeResult) {
        compatCodeA = activeResult.code
        compatNameA = nickname
      }
      compatCodeB = btn.dataset.jumpCompat || 'CKNO'
      compatNameB = ''
      activeTab = 'compat'
      renderApp()
    }
  })

  const btnRetake = document.getElementById('btnRetake')
  if (btnRetake) {
    btnRetake.onclick = () => {
      answers = Array(SOUL_QUESTIONS.length).fill(-1)
      quizStep = 0
      activeResult = null
      sharedVisitorBanner = false
      window.history.replaceState(null, '', window.location.pathname)
      renderApp()
    }
  }

  // Compat interactions
  const selA = document.getElementById('compatSelA') as HTMLSelectElement | null
  const selB = document.getElementById('compatSelB') as HTMLSelectElement | null
  const nameA = document.getElementById('compatNameA') as HTMLInputElement | null
  const nameB = document.getElementById('compatNameB') as HTMLInputElement | null
  if (selA) selA.onchange = () => { compatCodeA = selA.value; renderApp() }
  if (selB) selB.onchange = () => { compatCodeB = selB.value; renderApp() }
  if (nameA) nameA.oninput = () => { compatNameA = nameA.value }
  if (nameB) nameB.oninput = () => { compatNameB = nameB.value }

  const btnParseFriend = document.getElementById('btnParseFriend')
  if (btnParseFriend) {
    btnParseFriend.onclick = () => {
      const inp = document.getElementById('pasteFriendInput') as HTMLInputElement | null
      const parsed = extractCodeFromInput(inp?.value || '')
      if (!parsed) {
        showToast('未识别到有效链接或 4 位兽魂代码（如 SHMW）')
        return
      }
      compatCodeB = parsed.code
      if (parsed.name) compatNameB = parsed.name
      showToast(`✅ 已识别好友兽魂：${SOUL_SPECIES_MAP[parsed.code].name}！`)
      renderApp()
    }
  }

  const btnRandPair = document.getElementById('btnRandPair')
  if (btnRandPair) {
    btnRandPair.onclick = () => {
      compatCodeA = SOUL_SPECIES[Math.floor(Math.random() * SOUL_SPECIES.length)].code
      compatCodeB = SOUL_SPECIES[Math.floor(Math.random() * SOUL_SPECIES.length)].code
      renderApp()
    }
  }

  const btnExportCompat = document.getElementById('btnExportCompat')
  if (btnExportCompat) {
    btnExportCompat.onclick = async () => {
      const spA = SOUL_SPECIES_MAP[compatCodeA] || SOUL_SPECIES[0]
      const spB = SOUL_SPECIES_MAP[compatCodeB] || SOUL_SPECIES[15]
      const rep = computeCompatibility(spA.code, spB.code)
      try {
        const blob = await renderCompatPosterBlob(spA, compatNameA, spB, compatNameB, rep)
        downloadBlob(blob, `fursoul-compat-${spA.code.toLowerCase()}-${spB.code.toLowerCase()}.png`)
        showToast('✅ 已导出双人兽魂 CP 认证海报！')
      } catch {
        showToast('导出失败，请重试')
      }
    }
  }

  // Wheel interactions
  const btnSpin = document.getElementById('btnSpinWheel')
  if (btnSpin) { btnSpin.onclick = spinWheel; bindShots() }

  const btnMute = document.getElementById('btnMuteWheel')
  if (btnMute) {
    btnMute.onclick = () => {
      wheelSoundOn = !wheelSoundOn
      renderApp()
    }
  }

  document.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((btn) => {
    btn.onclick = () => {
      const hit = WHEEL_PRESETS.find((p) => p.id === btn.dataset.preset)
      if (!hit) return
      if (hit.id === 'pose') usePoseFilter()
      else { activePresetId = hit.id; wheelItems = [...hit.items]; resetDraw() }
      renderApp()
    }
  })

  const wheelEditor = document.getElementById('wheelEditor') as HTMLTextAreaElement | null
  if (wheelEditor) {
    wheelEditor.oninput = () => {
      resetDraw()
      wheelItems = [...new Set(wheelEditor.value.split('\n').map(s=>s.trim()).filter(Boolean))]
      if (activePresetId === 'custom') customItems = [...wheelItems]
      const progress = document.getElementById('drawProgress')!
      progress.textContent = '0 / ' + wheelItems.length + ' · 本轮不重复'
      document.getElementById('wheelWinBox')!.textContent = '题库已更新'
      drawWheelCanvas()
    }
  }

  const btnRollIdea = document.getElementById('btnRollIdea')
  if (btnRollIdea) {
    btnRollIdea.onclick = () => {
      currentIdea = rollFursonaIdea()
      renderApp()
    }
  }

  const btnCopyIdea = document.getElementById('btnCopyIdea')
  if (btnCopyIdea) {
    btnCopyIdea.onclick = async () => {
      const text = `🎨 今日 FurSoul 兽设灵感盲盒：\n🐾 物种：${currentIdea.species}\n🎨 配色：${currentIdea.palette}\n✨ 特征：${currentIdea.feature}\n💬 性格：${currentIdea.vibe}\n来自 https://lingxi-fur.github.io/fursoul/`
      try {
        await navigator.clipboard.writeText(text)
        showToast('✅ 已复制兽设灵感盲盒文案！')
      } catch {
        showToast('复制失败')
      }
    }
  }

  // Dex click -> jump straight into inspecting that species
  document.querySelectorAll<HTMLElement>('[data-dex-code]').forEach((card) => {
    card.onclick = () => {
      const code = card.dataset.dexCode || 'SHMW'
      const sp = SOUL_SPECIES_MAP[code]
      if (!sp) return
      activeResult = {
        code: sp.code,
        species: sp,
        axes: {
          sc: sp.code[0] === 'S' ? 78 : 24,
          hk: sp.code[1] === 'H' ? 80 : 22,
          mn: sp.code[2] === 'M' ? 76 : 26,
          wo: sp.code[3] === 'W' ? 75 : 25,
        },
        radar: { ...sp.stats },
      }
      quizStep = SOUL_QUESTIONS.length
      sharedVisitorBanner = false
      activeTab = 'quiz'
      renderApp()
    }
  })
}

if (!restorePoses()) hydrateFromHash()
window.addEventListener('hashchange', () => { if (restorePoses()) renderApp() })
window.addEventListener('pagehide', cancelSpin)
document.addEventListener('visibilitychange', () => { if (document.hidden) cancelSpin() })
reduced.addEventListener('change', () => {
  if (reduced.matches) instant = true
  if (activeTab === 'wheel') renderApp()
})
renderApp()
