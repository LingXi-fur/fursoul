export interface WheelPreset {
  id: string
  emoji: string
  name: string
  subtitle: string
  items: string[]
}

export const WHEEL_COLORS = [
  '#f59e0b',
  '#ec4899',
  '#8b5cf6',
  '#06b6d4',
  '#10b981',
  '#f97316',
  '#6366f1',
  '#eab308',
  '#14b8a6',
  '#e11d48',
  '#3b82f6',
  '#a855f7',
]

export const WHEEL_PRESETS: WheelPreset[] = [
  {
    id: 'pose',
    emoji: '📸',
    name: '毛摄拍毛 Pose 库',
    subtitle: '兽聚拍毛卡壳？转一下直接出神图！',
    items: [
      '歪头双手比大爪爪',
      '突然凑近镜头贴贴杀',
      '单手插兜回头酷盖杀',
      '双爪捧脸害羞挡半脸',
      '伸手假装摸镜头/摄影师',
      '转圈甩大尾巴动态抓拍',
      '蹲下托腮看地板氛围照',
      '高举双爪欢呼蹦起来！',
      '双人背靠背酷帅电影感',
      '毛爪比个大大的爱心',
      '坐在栏杆/台阶侧身望远',
      '现场自由发挥最抽象姿势',
    ],
  },
  {
    id: 'icebreaker',
    emoji: '🐾',
    name: '面基破冰挑战',
    subtitle: '社恐也能轻松玩的兽聚无压互动',
    items: [
      '戴毛爪猜拳三局两胜',
      '互换一张无料并狂夸对方3秒',
      '用对方兽设风格模仿一个动作',
      '合拍一张一酷一萌反差照',
      '互相分享最近最爱的一首歌',
      '教对方一个自己的招牌拍毛动作',
      '猜一猜对方兽设的隐藏细节',
      '一起找旁边一位毛毛蹭大合影',
      '互相在电子名片/社交账号互关',
      '一人比划动作一人猜动物物种',
      '互相击掌碰爪说一句兽聚祝福',
      '免挑战！直接收获免费抱抱一枚',
    ],
  },
  {
    id: 'idea',
    emoji: '🎨',
    name: '画师兽设盲盒',
    subtitle: '卡稿/捏新设？抽一个今日限定主题！',
    items: [
      '赛博荧光透明耳廓狐',
      '星空渐变垂耳星云兔',
      '草莓奶油团子小熊猫',
      '蒸汽朋克护目镜白狼',
      '深海发光水母耳鲨狼',
      '抹茶红豆和风九尾狐',
      '黑金机能街头炫酷鬣狗',
      '冰川晶簇大尾巴雪豹',
      '落日余晖复古咖啡水獭',
      '云端神圣鹿角星辉鹿',
      '暗夜紫罗兰星鸦占卜师',
      '薄荷苏打双拼异瞳柴犬',
    ],
  },
  {
    id: 'food',
    emoji: '🍜',
    name: '散场干饭决定器',
    subtitle: '兽聚散场不再纠结去哪续摊！',
    items: [
      '海底捞 / 麻辣火锅',
      '滋滋冒油炭火烤肉',
      '深夜灵魂路边烧烤',
      '麦当劳 / 肯德基快乐桶',
      '奶茶 + 甜品糖分续命',
      '日式拉面 / 寿司居酒屋',
      '回酒店点外卖吹空调躺平',
      '粤式早茶 / 港式茶餐厅',
      '韩式炸鸡配冰可乐',
      '铁锅炖 / 东北大盘菜',
    ],
  },
]

const IDEA_SPECIES = [
  '雪狐', '霜狼', '雪豹', '垂耳兔', '耳廓狐', '柴犬', '小熊猫', '东方龙', '鲨鱼狼', '林雾猞猁', '玄月猫', '星辉鹿', '小水獭', '赛博鬣狗', '星鸦', '虎鲸兽',
]
const IDEA_PALETTES = [
  '薄荷绿 × 奶油白', '黑曜石 × 赛博霓虹粉', '极光冰蓝 × 银灰', '晚霞橘 × 焦糖棕',
  '星云紫 × 鎏金', '樱花粉 × 奶酪黄', '深海靛蓝 × 荧光青', '绯红 × 炭黑', '抹茶绿 × 焙茶棕',
]
const IDEA_FEATURES = [
  '发光异瞳 + 半透明果冻耳尖', '超大可当枕头的渐变蓬松尾', '荧光星轨纹路 + 悬浮光环',
  '酷帅机械义爪 + 飞行员护目镜', '毛茸茸颈毛 + 叮当作响小铃铛', '双色挑染刘海 + 爱心形肉垫',
  '小恶魔蝠翼 + 星星创可贴', '晶簇角饰 + 和风流苏挂坠',
]
const IDEA_VIBES = [
  '表面高冷实则超爱喝奶茶', '社牛拍毛永动机', '随身带满无料的温柔学长/学姐',
  '深夜熬夜爆肝产粮画师', '一听音乐就忍不住摇尾巴的电音控', '把毛头当安全屋的慢热贴贴怪',
]

export interface FursonaIdea {
  species: string
  palette: string
  feature: string
  vibe: string
}

export function rollFursonaIdea(rng: () => number = Math.random): FursonaIdea {
  const pick = <T>(arr: T[]): T => arr[Math.floor(rng() * arr.length) % arr.length]
  return {
    species: pick(IDEA_SPECIES),
    palette: pick(IDEA_PALETTES),
    feature: pick(IDEA_FEATURES),
    vibe: pick(IDEA_VIBES),
  }
}

/**
 * Computes which slice sits directly underneath the top pointer (-PI / 2)
 * when slices are drawn starting at `rotationRad` going clockwise.
 */
export function resolveWheelLandingIndex(rotationRad: number, count: number): number {
  if (count <= 0) return 0
  const twoPi = Math.PI * 2
  const sliceAngle = twoPi / count
  const pointerAngle = -Math.PI / 2
  const relative = (((pointerAngle - rotationRad) % twoPi) + twoPi) % twoPi
  return Math.floor(relative / sliceAngle) % count
}

let sharedCtx: AudioContext | null = null

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  try {
    if (!sharedCtx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return null
      sharedCtx = new Ctor()
    }
    if (sharedCtx.state === 'suspended') void sharedCtx.resume()
    return sharedCtx
  } catch {
    return null
  }
}

export function playWheelTick(): void {
  const ctx = getAudioCtx()
  if (!ctx) return
  try {
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(760, now)
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.032)
    gain.gain.setValueAtTime(0.11, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.04)
  } catch {
    // ignore audio block
  }
}

export function playWheelWin(): void {
  const ctx = getAudioCtx()
  if (!ctx) return
  try {
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((freq, idx) => {
      const t = ctx.currentTime + idx * 0.065
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, t)
      gain.gain.setValueAtTime(0.14, t)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.25)
    })
  } catch {
    // ignore audio block
  }
}
