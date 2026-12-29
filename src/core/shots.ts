export type Group = 1 | 2 | 3
export interface Pose {
  group: Group
  title: string
  direction: string
  seated: boolean
  contact: boolean
}
function pose(group: Group, title: string, direction: string, seated = true, contact = false): Pose {
  return { group, title, direction, seated, contact }
}

export const POSES: Pose[] = [
  pose(1,'歪头比爪','双爪朝前，歪头看镜头。留出耳尖和指尖，拍半身。'),
  pose(1,'侦察员','一只爪在眉前搭凉棚，望向画面外。给视线方向留白。'),
  pose(1,'领巾特写','用一只爪轻托自己的配饰，另一只自然放下。拍眼睛到胸口。'),
  pose(1,'假装偷拍','双爪搭一个取景框对准镜头。找正面机位，把眼睛留在框里。'),
  pose(1,'叹气小兽','双爪托脸，低头片刻再抬眼。连续拍下两个表情。'),
  pose(1,'爪爪来信','一只爪靠近镜头打招呼，另一只贴胸。先拍爪，再对焦眼睛。'),
  pose(1,'侧身回望','身体微侧，头朝向镜头。取竖幅，保留尾尖和脚爪。',false),
  pose(1,'背影看风景','背向相机，双爪自然垂下。摄影师选稍低的机位带到尾巴。',false),
  pose(2,'隔空击掌','两人相向举爪，中间留一掌距离。从侧面拍出爪尖的空隙。'),
  pose(2,'左右镜像','两人向相反方向歪头，各举外侧的爪。摄影师站在两人正中。'),
  pose(2,'悄悄话','一人举爪挡在嘴边，另一人侧耳听。保持距离，用长焦压缩画面。'),
  pose(2,'抓到你了','一人指向另一人，另一人张开双爪装惊讶。横幅留出两侧耳朵。'),
  pose(2,'同步抬爪','两人看向同一边，同时将爪抬到肩高。拍动作前后各一张。'),
  pose(2,'小兽和巨兽','一前一后错开站，后方朝镜头摊爪。移动相机让前方角色落在爪心。',false),
  pose(2,'双爪拼心','双方先同意再让爪尖轻触，拼出爱心。镜头对准两人中间。',true,true),
  pose(2,'搭肩合照','双方先同意再轻搭肩，分别看向不同方向。拍全身和半身各一张。',false,true),
  pose(3,'信号传递','从左到右依次举爪，最后一位双爪比心。拍一组连贯动作。'),
  pose(3,'表情接龙','每人做不同手势，统一看向镜头。正面横拍，不要挡住旁边的脸。'),
  pose(3,'谁是主角','中间一位捧脸，两边的人隔空指向中间。留出左右两端的爪子。'),
  pose(3,'全员看那边','大家同时转头望向同一方向。让视线前方多留一些空间。'),
  pose(3,'爪子花束','每人把一只爪伸向画面中心，保持间距。拍爪子和全员两种构图。'),
  pose(3,'高低错位','按身高错开两排，后排从前排间隙看镜头。先检查每张脸是否清楚。',false),
  pose(3,'排成小队','依次侧身站开，第一位看镜头，其余看向前一位。略偏侧面拍全身。',false),
  pose(3,'围成半圈','所有人同意后再轻搭相邻人的肩。保持视野，取广角横幅。',false,true),
]
export function filteredPoses(group: Group, seated: boolean, noTouch: boolean) {
  return POSES.filter(p => p.group === group && (!seated || p.seated) && (!noTouch || !p.contact))
}

export function nextPick(count: number, used: Set<number>, last: number, rng = Math.random) {
  if (count < 1) return -1
  const options = Array.from({length: count}, (_,i) => i)
  const pool = options.filter(i => !used.has(i))
  const choices = pool.length ? pool : options.filter(i => i !== last || count === 1)
  return choices[Math.floor(rng() * choices.length)] ?? choices[0]
}

export function landOn(current: number, index: number, count: number) {
  const tau = Math.PI * 2
  const center = -Math.PI/2 - (index + .5) * tau / count
  return current + tau * 3 + ((center - current) % tau + tau) % tau
}

export function shotText(items: {pose: Pose; done: boolean}[]) {
  return items.map(({pose:p,done},i) => {
    const size = ['','单人','双人','多人'][p.group]
    return (done ? '☑' : '☐') + ' ' + (i+1) + ' · ' + size + ' · ' + p.title + '\n' + p.direction
  }).join('\n\n')
}
