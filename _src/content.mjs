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

// The image id is the filename in assets/images, without .webp.
export const images = [
  { id: 'water', title: '浮标与涟漪', repo: 'MirrorBay', alt: '湖面泛起波纹，灯塔的倒影在浮标旁扭曲' },
  { id: 'loop', title: 'Alpine Loop 环岛铁路', repo: 'Flax_Engine_Spline_Toolkit', alt: '红白列车驶过山脚下的环岛高架桥' },
  { id: 'bay', title: '灯塔与镜面海湾', repo: 'MirrorBay', alt: '灯塔、松树和栈桥在平静的水面上形成倒影' },
  { id: 'lab', title: 'Spline Lab 实验台', repo: 'Flax_Engine_Spline_Toolkit', alt: '六个实验区并排展示样条曲线的不同用法' },
  { id: 'physics', title: '曲面碰撞检测', repo: 'Flax_Engine_Spline_Toolkit', alt: '三枚探针标出网格、盒体和胶囊碰撞的命中位置' },
  { id: 'surfaces', title: 'UV 与材质烘焙', repo: 'Flax_Engine_Spline_Toolkit', alt: '弯曲表面上平铺、拉伸和烘焙材质的网格对比' },
  { id: 'spline', title: '列车路径原型', repo: 'SplineMesh', alt: '蓝白方块车厢沿着由样条生成的铁轨排开' },
  { id: 'tracks', title: '沿弯道铺设栅栏', repo: 'SplineMesh', alt: '木栅栏沿曲线铺设的结果与源模型' },
  { id: 'tubes', title: '截面挤出测试', repo: 'SplineMesh', alt: '灰色截面沿绿色地面上的路径延展' }
]

export const cover = { id: 'cover', title: '黄昏列车', alt: '像素插画，一只系着青色围巾的黑猫在湖边看列车驶向夕阳' }
