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
  { id: 'shipyard-result', title: '破盾演练 · 目标达成', post: 'godot-shipyard', alt: '第 13.77 秒击毁靶站，隼翼拦截五枚鱼雷，耐久保持在 231' }
]

export const cover = { id: 'cover', title: '黄昏列车', alt: '像素插画，一只系着青色围巾的黑猫在湖边看列车驶向夕阳' }
