export type AxisKey = 'sc' | 'hk' | 'mn' | 'wo'

export type TotemShape =
  | 'fox'
  | 'wolf'
  | 'dragon'
  | 'cat'
  | 'bunny'
  | 'shiba'
  | 'leopard'
  | 'otter'
  | 'hyena'
  | 'panda'
  | 'shark'
  | 'fennec'
  | 'raven'
  | 'deer'
  | 'lynx'
  | 'bear'

export interface RadarStats {
  social: number // 社牛力
  fluff: number // 毛绒值
  cute: number // 吸毛力
  chaos: number // 整活值
  heal: number // 治愈度
  cool: number // 帅气值
}

export interface SoulSpecies {
  code: string
  id: string
  name: string
  enName: string
  emoji: string
  totem: TotemShape
  rarity: string
  accent: string
  accent2: string
  tagline: string
  desc: string
  habitat: string
  traits: [string, string, string]
  stats: RadarStats
  soulmate: string
  bestPartner: string
}

export interface QuizOption {
  label: string
  hint: string
  /** Score delta along the 4 axes: positive = S/H/M/W, negative = C/K/N/O */
  delta: Partial<Record<AxisKey, number>>
}

export interface QuizQuestion {
  id: number
  scene: string
  prompt: string
  options: [QuizOption, QuizOption, QuizOption]
}

export const RADAR_LABELS: Array<{ key: keyof RadarStats; zh: string }> = [
  { key: 'social', zh: '社牛力' },
  { key: 'fluff', zh: '毛绒值' },
  { key: 'cute', zh: '吸毛力' },
  { key: 'chaos', zh: '整活值' },
  { key: 'heal', zh: '治愈度' },
  { key: 'cool', zh: '帅气值' },
]

export const AXIS_META: Record<
  AxisKey,
  { leftCode: string; leftLabel: string; rightCode: string; rightLabel: string; color: string }
> = {
  sc: { leftCode: 'S', leftLabel: '社牛发电', rightCode: 'C', rightLabel: '慢热充电', color: '#f59e0b' },
  hk: { leftCode: 'H', leftLabel: '贴贴抱抱', rightCode: 'K', rightLabel: '酷盖气场', color: '#ec4899' },
  mn: { leftCode: 'M', leftLabel: '奇幻霓虹', rightCode: 'N', rightLabel: '自然本真', color: '#8b5cf6' },
  wo: { leftCode: 'W', leftLabel: '整活随性', rightCode: 'O', rightLabel: '稳重条理', color: '#06b6d4' },
}

export const SOUL_SPECIES: SoulSpecies[] = [
  {
    code: 'SHMW',
    id: 'cyber-fox',
    name: '霓虹星狐',
    enName: 'Neon Star Fox',
    emoji: '🦊',
    totem: 'fox',
    rarity: '6.8%',
    accent: '#f59e0b',
    accent2: '#ec4899',
    tagline: '「闪光灯一亮，全场毛绒焦点自动锁定我！」',
    desc: '天生的兽聚气氛引擎与贴贴永动机！脑洞突破天际，镜头感拉满，只要你出现的地方三分钟内就会聚起一群拍毛和交换无料的同好。',
    habitat: '兽聚主舞台前排 / 毛摄闪光灯最密集的区域',
    traits: ['气氛发动爪', '霓虹脑洞王', '抱抱不设限'],
    stats: { social: 96, fluff: 88, cute: 92, chaos: 94, heal: 78, cool: 82 },
    soulmate: 'CKNO',
    bestPartner: 'SHNW',
  },
  {
    code: 'SHMO',
    id: 'celestial-deer',
    name: '星辉灵鹿',
    enName: 'Celestial Stag',
    emoji: '🦌',
    totem: 'deer',
    rarity: '5.2%',
    accent: '#a855f7',
    accent2: '#38bdf8',
    tagline: '「优雅闪耀，同时默默记住每位朋友的兽设细节。」',
    desc: '兼具奇幻仙气与靠谱执行力的兽圈小太阳。你擅长把天马行空的约稿与聚会脑洞安排得明明白白，既温柔好抱又自带主角光环。',
    habitat: '精致手作无料摊位 / 光影绝美的落地窗走廊',
    traits: ['仙气发光体', '聚会定海针', '温柔贴心爪'],
    stats: { social: 88, fluff: 84, cute: 89, chaos: 54, heal: 95, cool: 86 },
    soulmate: 'CKNW',
    bestPartner: 'CHMO',
  },
  {
    code: 'SHNW',
    id: 'golden-shiba',
    name: '阳光元气柴',
    enName: 'Sunny Shiba',
    emoji: '🐕',
    totem: 'shiba',
    rarity: '8.4%',
    accent: '#fb923c',
    accent2: '#facc15',
    tagline: '「摇尾速度突破音障，今天也要和一百只毛毛贴贴！」',
    desc: '全兽圈最容易让人一秒卸下防备的快乐源泉！真诚直球、表情丰富、精力无穷，和你一起逛展永远不会冷场，返图每张都在发光。',
    habitat: '大合影 C 位 / 任何正在分发无料的圆桌旁',
    traits: ['直球小太阳', '摇尾永动机', '快乐传染源'],
    stats: { social: 98, fluff: 92, cute: 95, chaos: 86, heal: 91, cool: 64 },
    soulmate: 'CKMO',
    bestPartner: 'SHMW',
  },
  {
    code: 'SHNO',
    id: 'honey-bear',
    name: '暖绒蜂蜜熊',
    enName: 'Honey Hug Bear',
    emoji: '🐻',
    totem: 'bear',
    rarity: '6.1%',
    accent: '#d97706',
    accent2: '#f59e0b',
    tagline: '「风扇、矿泉水、备用皮筋我都带齐了，累了就来抱抱！」',
    desc: '安全感满格的兽聚超人保姆型大毛！你热情稳重又细心，天生自带「想让人一头扎进怀里充电」的治愈磁场，是所有人最信赖的队友。',
    habitat: '毛毛休息区补给站 / 小队出行带队前排',
    traits: ['满级安全感', '装备百宝箱', '治愈熊抱机'],
    stats: { social: 84, fluff: 96, cute: 86, chaos: 48, heal: 98, cool: 72 },
    soulmate: 'CKMW',
    bestPartner: 'CHNO',
  },
  {
    code: 'SKMW',
    id: 'neon-hyena',
    name: '电音赛博鬣',
    enName: 'Cyber Beat Hyena',
    emoji: '⚡',
    totem: 'hyena',
    rarity: '4.9%',
    accent: '#e11d48',
    accent2: '#f59e0b',
    tagline: '「墨镜一戴谁也不爱，但音乐一响立马全场蹦最野！」',
    desc: '反叛又迷人的派对主宰！偏爱高饱和霓虹、街头机能与强烈风格，表面酷盖拽得不行，其实骨子里超爱带头整活玩梗。',
    habitat: '兽聚电音夜场 / 霓虹灯牌夜拍取景地',
    traits: ['街头酷盖魂', '整活节奏王', '高能吸睛体'],
    stats: { social: 90, fluff: 72, cute: 68, chaos: 98, heal: 58, cool: 95 },
    soulmate: 'CHNO',
    bestPartner: 'SKNW',
  },
  {
    code: 'SKMO',
    id: 'astral-dragon',
    name: '星穹辉光龙',
    enName: 'Astral Crown Dragon',
    emoji: '🐉',
    totem: 'dragon',
    rarity: '4.3%',
    accent: '#6366f1',
    accent2: '#06b6d4',
    tagline: '「气场两米八，但给熟人偷偷留了最精致的限定无料。」',
    desc: '自带史诗级设定感的领袖型奇幻大兽！做事讲究质感与排面，无论是兽设世界观还是出毛仪态都一丝不苟，在人群中一眼就能认出你的锋芒。',
    habitat: '大型兽聚开闭幕秀场 / 宏伟建筑大景机位',
    traits: ['史诗气场王', '美学强迫症', '外冷内护短'],
    stats: { social: 82, fluff: 68, cute: 62, chaos: 56, heal: 70, cool: 99 },
    soulmate: 'CHNW',
    bestPartner: 'CKMO',
  },
  {
    code: 'SKNW',
    id: 'reef-shark',
    name: '浪潮鲨狼',
    enName: 'Tide Shark-Wolf',
    emoji: '🦈',
    totem: 'shark',
    rarity: '5.8%',
    accent: '#0ea5e9',
    accent2: '#10b981',
    tagline: '「别问，问就是随时准备来一场说走就走的跨城兽聚！」',
    desc: '行动派爽朗冒险家！喜欢直来直去的纯粹友谊，拍毛偏爱帅气动感抓拍，玩起来毫无包袱，是圈里最容易处成铁哥们的存在。',
    habitat: '户外草坪奔跑抓拍点 / 散场深夜烧烤摊',
    traits: ['行动力拉满', '爽朗破风爪', '酷帅反差笑'],
    stats: { social: 87, fluff: 76, cute: 74, chaos: 89, heal: 68, cool: 92 },
    soulmate: 'CHMO',
    bestPartner: 'SHNW',
  },
  {
    code: 'SKNO',
    id: 'alpine-wolf',
    name: '霜峰银狼',
    enName: 'Alpine Silver Wolf',
    emoji: '🐺',
    totem: 'wolf',
    rarity: '6.4%',
    accent: '#64748b',
    accent2: '#38bdf8',
    tagline: '「话不多但句句靠谱，镜头里永远是最稳的帅气担当。」',
    desc: '经典永不过时的飒爽狼系灵魂！有清晰的分寸感与超强统筹力，无论是当毛摄、带队还是出毛控场都能游刃有余，是圈里自带信任加成的可靠前辈。',
    habitat: '专业摄影棚布光区 / 活动统筹协调席',
    traits: ['可靠领航狼', '极简冷峻帅', '高效行动派'],
    stats: { social: 78, fluff: 80, cute: 66, chaos: 45, heal: 74, cool: 96 },
    soulmate: 'CHMW',
    bestPartner: 'SHNO',
  },
  {
    code: 'CHMW',
    id: 'starlight-bunny',
    name: '梦境垂耳兔',
    enName: 'Dreamy Lop Bunny',
    emoji: '🐰',
    totem: 'bunny',
    rarity: '7.3%',
    accent: '#f472b6',
    accent2: '#c084fc',
    tagline: '「刚开始有点害羞，但熟了之后我能和你聊三天三夜兽设！」',
    desc: '软绵绵的二次元幻想家！脑子里装满粉蓝星云和可爱的 OC 小剧场，虽然在陌生人面前会轻轻抖耳朵，可一旦对上电波就是超级可爱的粘人精。',
    habitat: '安静角落画师签绘桌 / 梦幻灯光打卡墙',
    traits: ['软萌充电宝', '脑洞小剧场', '慢热贴贴怪'],
    stats: { social: 52, fluff: 95, cute: 99, chaos: 76, heal: 92, cool: 56 },
    soulmate: 'SKNO',
    bestPartner: 'SHMO',
  },
  {
    code: 'CHMO',
    id: 'cloud-leopard',
    name: '云绒雪豹',
    enName: 'Cloud Snow Leopard',
    emoji: '🐆',
    totem: 'leopard',
    rarity: '6.9%',
    accent: '#38bdf8',
    accent2: '#a5b4fc',
    tagline: '「咬着大尾巴发呆中……你要来一起吸尾巴吗？」',
    desc: '自带梦幻大长尾与温柔滤镜的治愈系宝藏！喜欢在舒服的节奏里享受兽圈，对色彩和氛围格外敏感，一举一动都透着慵懒又精致的仙气。',
    habitat: '窗边懒人沙发 / 精品谷子与毛料挑选区',
    traits: ['超大蓬松尾', '氛围感大师', '静谧治愈系'],
    stats: { social: 48, fluff: 99, cute: 94, chaos: 52, heal: 96, cool: 80 },
    soulmate: 'SKNW',
    bestPartner: 'SHMO',
  },
  {
    code: 'CHNW',
    id: 'tea-otter',
    name: '奶茶小水獭',
    enName: 'Boba River Otter',
    emoji: '🦦',
    totem: 'otter',
    rarity: '7.1%',
    accent: '#14b8a6',
    accent2: '#f59e0b',
    tagline: '「兜里永远揣着好吃的小零食和最喜欢的小石头无料！」',
    desc: '随遇而安、软萌灵动的宝藏小可爱！不追求全场最大声，却总能用呆萌的小动作逗笑身边人，最喜欢和三五好友凑在一起喝奶茶逛展。',
    habitat: '场馆旁奶茶店卡座 / 好友小圈子交换无料角',
    traits: ['零食收藏家', '灵动呆萌爪', '松弛感满分'],
    stats: { social: 60, fluff: 89, cute: 96, chaos: 82, heal: 93, cool: 58 },
    soulmate: 'SKMO',
    bestPartner: 'CHNO',
  },
  {
    code: 'CHNO',
    id: 'red-panda',
    name: '团子小熊猫',
    enName: 'Cozy Red Panda',
    emoji: '🐼',
    totem: 'panda',
    rarity: '7.6%',
    accent: '#ef4444',
    accent2: '#fb923c',
    tagline: '「举起双爪威慑一下——好啦其实只是想要摸摸头。」',
    desc: '情绪稳定又软糯的温柔倾听者！讨厌无意义的社交内耗，但对认定的朋友无比真诚细心，返图、回消息、收无料永远妥妥帖帖。',
    habitat: '展馆咖啡角 / 室内温暖柔光拍摄点',
    traits: ['温柔倾听者', '举爪反差萌', '细腻护友爪'],
    stats: { social: 46, fluff: 97, cute: 97, chaos: 44, heal: 99, cool: 60 },
    soulmate: 'SKMW',
    bestPartner: 'SHNO',
  },
  {
    code: 'CKMW',
    id: 'fennec-spark',
    name: '幻影耳廓狐',
    enName: 'Mirage Fennec',
    emoji: '🏜️',
    totem: 'fennec',
    rarity: '5.5%',
    accent: '#f97316',
    accent2: '#a855f7',
    tagline: '「大耳朵雷达已锁定全场冷门宝藏，悄悄逛完悄悄出神图！」',
    desc: '特立独行又鬼马机灵的灵感猎手！偏好小众美学与独特脑洞，表面高冷少言，其实内心戏和吐槽弹幕比谁都丰富，是画师和摄影眼里的宝藏灵感源。',
    habitat: '独立创作者小众摊位 / 人少出片的秘密机位',
    traits: ['小众美学眼', '脑内弹幕王', '灵巧大耳雷达'],
    stats: { social: 50, fluff: 86, cute: 84, chaos: 88, heal: 66, cool: 87 },
    soulmate: 'SHNO',
    bestPartner: 'CKNW',
  },
  {
    code: 'CKMO',
    id: 'clockwork-raven',
    name: '秘境星鸦',
    enName: 'Arcane Star Raven',
    emoji: '🐦‍⬛',
    totem: 'raven',
    rarity: '4.1%',
    accent: '#8b5cf6',
    accent2: '#ec4899',
    tagline: '「收集闪亮的小徽章、构思宏大设定，偶尔降临人群惊艳一眼。」',
    desc: '神秘深邃的暗夜美学策展人！拥有极高的审美标准与独立精神世界，虽然习惯保持优雅距离，但只要出手产粮或出毛，绝对是令人屏息的艺术级作品。',
    habitat: '高对比剪影走廊 / 深夜产粮灵感书桌',
    traits: ['暗夜美学魂', '独立思考者', '精品产粮机'],
    stats: { social: 40, fluff: 70, cute: 64, chaos: 50, heal: 68, cool: 98 },
    soulmate: 'SHNW',
    bestPartner: 'SKMO',
  },
  {
    code: 'CKNW',
    id: 'wild-lynx',
    name: '林雾猞猁',
    enName: 'Mist Forest Lynx',
    emoji: '🐱',
    totem: 'lynx',
    rarity: '5.9%',
    accent: '#10b981',
    accent2: '#06b6d4',
    tagline: '「猫科的优雅与野性并存——今天去哪逛全看耳朵心情！」',
    desc: '自由如风的独行猫系灵魂！不爱被行程表绑架，喜欢按自己的节奏漫步兽聚、随手抓拍光影，看着淡定佛系，真遇到戳心窝的事瞬间亮出可爱小獠牙。',
    habitat: '场馆外林荫小道 / 随性游走的街拍路线',
    traits: ['自由独行猫', '随性光影眼', '高冷反差萌'],
    stats: { social: 44, fluff: 85, cute: 82, chaos: 84, heal: 72, cool: 91 },
    soulmate: 'SHMO',
    bestPartner: 'CKMW',
  },
  {
    code: 'CKNO',
    id: 'obsidian-cat',
    name: '玄月黑猫',
    enName: 'Obsidian Moon Cat',
    emoji: '🐈‍⬛',
    totem: 'cat',
    rarity: '6.8%',
    accent: '#3b82f6',
    accent2: '#6366f1',
    tagline: '「安静观察全场、精准修好每张返图，偶尔允许你摸一下下巴。」',
    desc: '冷静敏锐、内核超稳的观察者型兽魂！讨厌浮夸与喧闹，偏爱克制高级的质感与长期深交；看似慢热难靠近，实则对信任的人护短又长情。',
    habitat: '展厅二楼俯瞰栏杆 / 专注修图与约稿的角落',
    traits: ['冷静观察眼', '质感细节控', '外冷内深情'],
    stats: { social: 38, fluff: 83, cute: 79, chaos: 38, heal: 78, cool: 94 },
    soulmate: 'SHMW',
    bestPartner: 'SKNO',
  },
]

export const SOUL_SPECIES_MAP: Record<string, SoulSpecies> = Object.fromEntries(
  SOUL_SPECIES.map((s) => [s.code, s]),
)

export const SOUL_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    scene: '🎪 刚踏进兽聚主会场大厅',
    prompt: '迎面看到一大群正在欢呼合影的毛毛，你的第一反应是？',
    options: [
      { label: '立刻冲过去招手贴贴，顺手混进大合影！', hint: '社牛值 +MAX', delta: { sc: 2, hk: 1 } },
      { label: '先找个好角度拍几张帅照，再挑顺眼的打招呼', hint: '冷静观察派', delta: { sc: -1, hk: -1 } },
      { label: '深吸一口气，先去角落找熟悉的搭子集合充电', hint: '慢热舒适区', delta: { sc: -2, hk: 1 } },
    ],
  },
  {
    id: 2,
    scene: '✨ 定制专属兽设配色时',
    prompt: '画师问你想要什么风格的主色调与设定元素？',
    options: [
      { label: '赛博霓虹、星空渐变、发光纹路或龙角翅膀！', hint: '奇幻拉满', delta: { mn: 2 } },
      { label: '真实动物的自然毛色，点缀一点清爽的小配饰', hint: '自然本真', delta: { mn: -2 } },
      { label: '整体自然耐看，但藏一对异瞳或发光小肉垫反差', hint: '巧思平衡', delta: { mn: 1, wo: -1 } },
    ],
  },
  {
    id: 3,
    scene: '🤗 穿毛 / 遇毛互动偏好',
    prompt: '如果在你的电子名片上选一条置顶互动标签，你会写？',
    options: [
      { label: '「欢迎随时冲过来抱抱摸耳朵，毛毛超软！」', hint: '贴贴狂魔', delta: { hk: 2 } },
      { label: '「欢迎比酷合影和碰爪，请保持帅气边界感~」', hint: '酷盖气场', delta: { hk: -2 } },
      { label: '「礼貌询问后都可以！附赠一张精选无料卡」', hint: '温柔得体', delta: { hk: 1, wo: -1 } },
    ],
  },
  {
    id: 4,
    scene: '🗓️ 兽聚出发前一天晚上',
    prompt: '你现在的行李箱和日程表处于什么状态？',
    options: [
      { label: '早按清单分袋装好，连每场拍毛时间都排成表格了', hint: '秩序大师', delta: { wo: -2 } },
      { label: '随缘塞进毛爪和相机，明天走到哪玩到哪最爽！', hint: '随性整活', delta: { wo: 2 } },
      { label: '核心装备绝不漏带，但现场行程留足自由瞎逛空间', hint: '稳中带皮', delta: { wo: 1, sc: 1 } },
    ],
  },
  {
    id: 5,
    scene: '📸 毛摄举起相机对准你',
    prompt: '快门按下前三秒，你最自然摆出的招牌姿势是？',
    options: [
      { label: '歪头比大爪爪 / 突然凑近镜头卖萌贴贴', hint: '可爱暴击', delta: { hk: 2, sc: 1 } },
      { label: '单手插兜、回头斜睨镜头，眼神拉丝酷盖杀', hint: '氛围帅照', delta: { hk: -2, wo: -1 } },
      { label: '现场即兴来个抽象鬼畜动作把摄影师逗笑', hint: '整活之魂', delta: { wo: 2, sc: 1 } },
    ],
  },
  {
    id: 6,
    scene: '🎁 准备兽聚交换无料',
    prompt: '如果只选一款代表你的无料小礼物，你最想印什么？',
    options: [
      { label: '闪瞎眼的镭射全息闪卡 / 夜光透明亚克力立牌', hint: '炫彩华丽', delta: { mn: 2 } },
      { label: '手感超好的哑光手绘明信片 / 帆布小挂件', hint: '温润质感', delta: { mn: -2 } },
      { label: '沙雕表情包贴纸包，贴在谁手机壳上谁想笑', hint: '快乐整活', delta: { wo: 2, mn: 1 } },
    ],
  },
  {
    id: 7,
    scene: '💬 兽圈大群突然热闹起来',
    prompt: '群里正在疯狂晒返图和聊兽聚趣事，你的日常状态是？',
    options: [
      { label: '光速接梗、疯狂夸夸，顺便把大家拉进下一局聚餐', hint: '群聊发动机', delta: { sc: 2 } },
      { label: '默默点赞收藏好看的毛图，偶尔精准冒出一句神评', hint: '暗中观察', delta: { sc: -2 } },
      { label: '认真帮大家指路、科普装师/摄影返图信息', hint: '靠谱百事通', delta: { wo: -2, sc: 1 } },
    ],
  },
  {
    id: 8,
    scene: '🎨 约稿草图刚发过来',
    prompt: '看到画师交来的第一版兽设草图，你最关注哪一点？',
    options: [
      { label: '动作张力和创意脑洞够不够惊艳、有没有魔法氛围', hint: '脑洞优先', delta: { mn: 2, wo: 1 } },
      { label: '毛色花纹、左右对称、耳型尾巴比例是否精准还原', hint: '严谨细节', delta: { wo: -2, mn: -1 } },
      { label: '整体神态够不够软萌治愈，看了就让人心情变好', hint: '情绪治愈', delta: { hk: 2, mn: -1 } },
    ],
  },
  {
    id: 9,
    scene: '🌙 兽聚夜场自由时间',
    prompt: '忙完一整个白天的逛展，晚上 9 点你最想干嘛？',
    options: [
      { label: '冲进电音蹦迪厅或桌游大局，越夜越精神！', hint: '续航怪兽', delta: { sc: 2, wo: 1 } },
      { label: '和两三个铁磁回酒店点奶茶烤串，躺平刷返图唠嗑', hint: '小圈治愈', delta: { sc: -2, hk: 1 } },
      { label: '趁走廊人少，拉摄影师去拍一组清冷高级的夜拍大片', hint: '美学出片', delta: { sc: -1, hk: -2 } },
    ],
  },
  {
    id: 10,
    scene: '🌈 如果兽设拥有一项超能力',
    prompt: '穿越进真正的兽人世界，你最想点满哪种天赋？',
    options: [
      { label: '星光幻术 / 操控雷电与梦境传送门', hint: '奇幻异能', delta: { mn: 2, hk: -1 } },
      { label: '极致敏捷的森林夜视与翻山越岭的野性体能', hint: '自然野性', delta: { mn: -2, hk: -1 } },
      { label: '毛发永不打结且自带让人一秒消除疲惫的治愈香气', hint: '软绒光环', delta: { hk: 2, mn: -1 } },
    ],
  },
  {
    id: 11,
    scene: '⚡ 遇到突发小状况',
    prompt: '出毛刚走一半发现备用小风扇没电了，你会怎么应对？',
    options: [
      { label: '淡定掏出提前备好的第二块充电宝和冰贴完美解决', hint: '有备无患', delta: { wo: -2 } },
      { label: '笑死，干脆就地找块阴凉地摆烂合影，顺便交个新朋友', hint: '随性乐观', delta: { wo: 2, sc: 1 } },
      { label: '冷静速战速决拍完核心画面，火速撤回空调房休整', hint: '克制高效', delta: { wo: -1, hk: -2 } },
    ],
  },
  {
    id: 12,
    scene: '🐾 写给兽圈的终极愿望',
    prompt: '在 Furry 圈里，最让你觉得幸福的瞬间是？',
    options: [
      { label: '和陌生同好因为一双毛爪一见如故，全场欢笑声不断', hint: '热闹共振', delta: { sc: 2, hk: 1 } },
      { label: '把自己心里的幻想形象变成实体兽装或惊艳艺术作品', hint: '造梦实现', delta: { mn: 2, wo: -1 } },
      { label: '不用戴面具也能自在做自己，和懂你的人安稳长伴', hint: '真诚归属', delta: { sc: -2, mn: -1 } },
    ],
  },
]
