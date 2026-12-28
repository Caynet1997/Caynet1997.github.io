export const author = 'Caynet1997'
export const github = 'https://github.com/' + author
export const site = 'https://caynet1997.github.io'
export const name = "Caynet's Devlog"
export const intro = '记录游戏开发、实时渲染与引擎工具的探索。'

export const repositories = [
  {
    id: 'MirrorBay', title: 'MirrorBay', icon: 'wave',
    description: 'Flax 平面反射与交互式水面插件。',
    stars: 0, forks: 0, topics: ['Flax Engine', 'HLSL', '图形渲染']
  },
  {
    id: 'Flax_Engine_Spline_Toolkit', title: 'Flax Spline Toolkit', icon: 'curve',
    description: '沿样条曲线生成轨道、桥梁与场景物件。',
    stars: 0, forks: 0, topics: ['Flax Engine', '程序化建模', '编辑器']
  },
  {
    id: 'SplineMesh', title: 'SplineMesh', icon: 'block',
    description: '沿曲线挤出截面、铺设模型的 C# 脚本集。',
    stars: 4, forks: 0, topics: ['Flax Engine', '程序化建模']
  },
  {
    id: 'Flax_Engine_Interactive_Water', title: 'Interactive Water', icon: 'drop',
    description: '早期的计算着色器水面实验，后续开发已移至 MirrorBay。',
    stars: 7, forks: 1, topics: ['Flax Engine', 'HLSL', '图形渲染']
  }
]

// Each gallery image links to either a public repo or a published note.
// The image id is the filename in assets/images, without .webp.
export const images = [
  { id: 'ore-rescue-cut', title: '救援 · 只切一格', post: 'bevy-orelight-physics', alt: '远砧号从左侧发射绿色采矿束，切割橙色货船与上方岩体之间的连接，进度为 45%' },
  { id: 'ore-hud-fire', title: '飞行 HUD · 主炮命中', post: 'bevy-orelight-hud', alt: '远砧号推进中击中散货残骸，主炮显示 600 瓦，右下角的整舰功率为 961 瓦' },
  { id: 'ore-shader-ring', title: '着色器 · 四号星的环影', post: 'bevy-orelight-shaders', alt: '四号星的浅金色尘环斜穿紫色云带，前环下方有一道窄影，后环绕到行星背面' },
  { id: 'ore-rescue-approach', title: '救援 · 贴近求救货船', post: 'bevy-orelight-physics', alt: '抵达旧信号位置，货船仍连着上方岩体，远砧号重 1,914 千克' },
  { id: 'ore-rescue-free', title: '救援 · 货船脱困', post: 'bevy-orelight-physics', alt: '细颈切断，驾驶舱与货舱保留，远砧号收进 5 千克甲矿后重 1,919 千克' },
  { id: 'ore-rescue-map', title: '救援 · 旧信号有了回音', post: 'bevy-orelight-physics', alt: '小窗口航图右侧的求救货船已标为已救援，尾港在 2,348 米外' },
  { id: 'ore-rescue-port', title: '救援 · 带矿返港', post: 'bevy-orelight-physics', alt: '尾港服务站的货舱清单上有 5 千克 X 矿，余额为 500 点' },
  { id: 'ore-hud-mine', title: '飞行 HUD · 尚未入舱的 5 kg', post: 'bevy-orelight-hud', alt: '一号矿区的绿色采矿束命中首层矿面，进度 60%，货舱与实采均为零' },
  { id: 'ore-hud-salvo', title: '飞行 HUD · 三炮齐射', post: 'bevy-orelight-hud', alt: '三门炮同时开火，右下角显示武器 1,140 瓦，整舰峰值 1,260 瓦' },
  { id: 'ore-hud-release', title: '飞行 HUD · 松开扳机', post: 'bevy-orelight-hud', alt: '同一机位停火后，右下角指针回落，整舰只剩舰务用电 120 瓦' },
  { id: 'ore-hud-check', title: '飞行 HUD · 快速重按对照', post: 'bevy-orelight-hud', alt: '实机画面局部对照，同次点射的读数从 1,260 瓦修正到 720 瓦，下方比较货舱单位与切口反馈' },
  { id: 'ore-shader-r5', title: '着色器 · 第 5 轮离港', post: 'bevy-orelight-shaders', alt: '两倍镜头下的远砧号与环形泊位，右上和下沿的距离标签部分被仪表挡住' },
  { id: 'ore-shader-r10', title: '着色器 · 第 10 轮离港', post: 'bevy-orelight-shaders', alt: '同机位离港的第 15 步，两台主推的蓝色反光沿甲板各自衰减' },
  { id: 'ore-shader-r15', title: '着色器 · 第 15 轮离港', post: 'bevy-orelight-shaders', alt: '调整泊位站臂方向后，白色装甲、蓝紫尾焰和三座炮口从星云背景中显现' },
  { id: 'ore-shader-ice', title: '着色器 · 冰矿接触光', post: 'bevy-orelight-shaders', alt: '冰矿的裂隙沿晶簇分布，采矿束照亮左缘的切口，准星内显示切割进度' },
  { id: 'ore-shader-sun', title: '着色器 · 日面与日珥', post: 'bevy-orelight-shaders', alt: '深空里的金色恒星，右侧日珥弯成数道弧线，画面下方露出蓝色行星' },
  { id: 'ore-perf-near', title: '百万格采矿 · 切口近景', post: 'bevy-orelight-performance', alt: '第 4 轮测试的局部视角，工业舰正沿百万格矿体的边缘开采，右上角保留性能面板' },
  { id: 'fleet-crossfire', title: '舰队物理 · 恒星旁的交火', post: 'godot-fleet-physics', alt: '远征交火测试的第 33 步，右侧的爆炸照亮转向中的蓝白舰队' },
  { id: 'orelight-mine', title: '矿带巡航 · 装入 10 kg', post: 'bevy-orelight', alt: '工业舰停在矿体 A 左侧，绿色采矿束击中矿脉，货舱已装入 10 kg' },
  { id: 'shipyard', title: '造舰工坊 · 隼翼护卫舰', post: 'godot-shipyard', alt: '工坊中的隼翼护卫舰，五个模块安装在中央甲板上' },
  { id: 'water', title: '浮标与涟漪', repo: 'MirrorBay', alt: '湖面泛起波纹，灯塔的倒影在浮标旁扭曲' },
  { id: 'loop', title: 'Alpine Loop 环岛铁路', repo: 'Flax_Engine_Spline_Toolkit', alt: '红白列车驶过山脚下的环岛高架桥' },
  { id: 'bay', title: '灯塔与镜面海湾', repo: 'MirrorBay', alt: '灯塔、松树和栈桥在平静的水面上形成倒影' },
  { id: 'lab', title: 'Spline Lab 实验台', repo: 'Flax_Engine_Spline_Toolkit', alt: '六个实验区并排展示样条曲线的不同用法' },
  { id: 'physics', title: '曲面碰撞检测', repo: 'Flax_Engine_Spline_Toolkit', alt: '三枚探针标出网格、盒体和胶囊碰撞的命中位置' },
  { id: 'surfaces', title: 'UV 与材质烘焙', repo: 'Flax_Engine_Spline_Toolkit', alt: '弯曲表面上平铺、拉伸和烘焙材质的网格对比' },
  { id: 'spline', title: '列车路径原型', repo: 'SplineMesh', alt: '蓝白方块车厢沿着由样条生成的铁轨排开' },
  { id: 'tracks', title: '沿弯道铺设栅栏', repo: 'SplineMesh', alt: '木栅栏沿曲线铺设的结果与源模型' },
  { id: 'tubes', title: '截面挤出测试', repo: 'SplineMesh', alt: '灰色截面沿绿色地面上的路径延展' },
  { id: 'shipyard-frame', title: '隼翼的骨架视图', post: 'godot-shipyard', alt: '隐藏外层装甲后，侧翼、舰首和中轴的连接清晰可见' },
  { id: 'shipyard-intact', title: '拆梁前 · 完整甲板', post: 'godot-shipyard', alt: '骨架编辑页的隼翼有 31 个舱段、5 个挂载和 1 个闭环' },
  { id: 'shipyard-open', title: '拆梁后 · 闭环断开', post: 'godot-shipyard', alt: '上翼出现缺口，甲板消失，五个失去支撑的模块被卸下' },
  { id: 'shipyard-undo', title: '撤销后 · 挂载恢复', post: 'godot-shipyard', alt: '撤销拆梁后，支撑梁、中央甲板与五个挂载同时恢复' },
  { id: 'shipyard-trial', title: '破盾演练 · 正面交火', post: 'godot-shipyard', alt: '演练进行到第 3.10 秒，隼翼对重型靶站开火' },
  { id: 'shipyard-result', title: '破盾演练 · 目标达成', post: 'godot-shipyard', alt: '第 13.77 秒击毁靶站，隼翼拦截五枚鱼雷，耐久保持在 231' },
  { id: 'orelight-hull', title: '几何实验室 · 巡测舰', post: 'bevy-orelight', alt: 'V1 几何实验室中一条橙色射线穿过巡测舰，右侧列出 3197 个占用格和一个连通区域' },
  { id: 'orelight-split', title: '动态破坏 · 旋转切割', post: 'bevy-orelight', alt: 'V2 动态破坏实验室里，旋转的巡测舰从中部断开，舰首与舰尾分别运动' },
  { id: 'orelight-start', title: '矿带巡航 · 40 m 外的靶体', post: 'bevy-orelight', alt: '空载工业舰对准靶体中央的细桥，橙色标记显示距离 40 m' },
  { id: 'orelight-cut', title: '切割激光 · 细桥断开', post: 'bevy-orelight', alt: '橙色切割激光穿过靶体中间的连接处，任务切换到采矿装载' },
  { id: 'orelight-stats', title: '满舱 · 还剩 2 L', post: 'bevy-orelight', alt: '右下角显示矿石达到 20 kg 上限、占用 4 L，右上角展开了 F3 性能统计' },
  { id: 'orelight-engage', title: '遭遇 · 巡逻舰开火', post: 'bevy-orelight', alt: '巡逻舰从矿体右上方开火，红色激光击中满载的工业舰' },
  { id: 'orelight-escape', title: '脱离 · 带走 20 kg 矿石', post: 'bevy-orelight', alt: '任务完成后工业舰仍在滑行，船体剩下 138 格，货舱中的 20 kg 矿石全部保留' },
  { id: 'orelight-disabled', title: '失能 · 核心损毁', post: 'bevy-orelight', alt: '另一局停在原地的工业舰失去控制核心，矿体旁只剩下一截船体' },
  { id: 'fleet-grid', title: '600 艘战机 · 起点', post: 'godot-fleet-physics', alt: 'Godot 运动基准回放，战机在星云前排成 30 列、20 行的方阵' },
  { id: 'fleet-converge', title: '600 艘战机 · 第 45 步', post: 'godot-fleet-physics', alt: '运动基准回放 1.5 秒时，战机从四面向中心汇合，外沿仍能看出行列' },
  { id: 'fleet-dense', title: '600 艘战机 · 第 120 步', post: 'godot-fleet-physics', alt: '运动基准回放 4 秒时，600 艘战机聚成一个密集的圆团' },
  { id: 'fleet-ready', title: '远征交火 · 双线布阵', post: 'godot-fleet-physics', alt: '远征交火测试开始时，母舰右侧的 32 艘战舰排成四列，敌人从两侧接近' },
  { id: 'fleet-break', title: '远征交火 · 第 54 步', post: 'godot-fleet-physics', alt: '远征交火测试的第 54 步，右侧编队散开，左侧防线仍在交火' },
  { id: 'ore-perf-before', title: '全景采矿 · 第 3 轮', post: 'bevy-orelight-performance', alt: '百万格矿体在画面右侧，帧间隔曲线几乎全是橙色，窗口约每秒 3 帧' },
  { id: 'ore-perf-mesh', title: '分块渲染 · 第 4 轮', post: 'bevy-orelight-performance', alt: '矿体位置不变，开始复用没有变化的网格后，橙色耗时尖峰之间出现空隙' },
  { id: 'ore-perf-mining', title: '连通性优化 · 第 5 轮', post: 'bevy-orelight-performance', alt: '全景持续采矿的第二轮结束时，性能面板显示近期帧间隔约 8 毫秒' },
  { id: 'ore-perf-impact', title: '实验室 · 撞击后的下一步', post: 'bevy-orelight-performance', alt: 'V2 迎面撞击实验，第 9 步发生接触，第 10 步材料损失生效，靶板边缘出现缺口' },
  { id: 'ore-perf-sight', title: '混合遭遇 · 第 7 轮', post: 'bevy-orelight-performance', alt: '后方敌舰打掉尾部传感器，工业舰在矿体左侧失去后方视野，模拟耗时持续升高' },
  { id: 'ore-perf-mixed', title: '综合回放 · 第 11 轮', post: 'bevy-orelight-performance', alt: '混合遭遇第二轮末帧，右上角分别显示固定步耗时和显示帧间隔' },
  { id: 'ore-perf-seam', title: '实验室 · 跨块接缝', post: 'bevy-orelight-performance', alt: 'V2 跨块接缝实验中，切口将蓝色板材分成两块，断口两侧各有一个质心标记' }
]

export const cover = { id: 'cover', title: '黄昏列车', alt: '像素插画，一只系着青色围巾的黑猫在湖边看列车驶向夕阳' }
