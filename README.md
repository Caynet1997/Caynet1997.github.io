# Caynet's Devlog

[游戏开发日志](https://caynet1997.github.io/) · [作品画廊](https://caynet1997.github.io/gallery.html) · [代码仓库](https://caynet1997.github.io/repositories.html) · [RSS](https://caynet1997.github.io/feed.xml)

这里记录 Bevy、Godot 和 Flax Engine 的游戏开发实验，包括像素破坏、太空采矿、模块化造舰、交互水面、平面反射和样条工具。

## 切换主题

导航栏的「主题」提供[像素黄昏](https://caynet1997.github.io/?skin=pixel)、[星环远航](https://caynet1997.github.io/?skin=orbit)、[水墨群山](https://caynet1997.github.io/?skin=ink)和[霓虹公路](https://caynet1997.github.io/?skin=neon)。首次访问默认显示像素黄昏。浏览器会记住主题、各主题的明暗模式和全站动画开关。

四套背景覆盖整个视口，滚动时固定在内容后方。打开「主题」可以暂停动画，或选择「欣赏背景」暂时隐藏正文。按 Esc 或点击「返回页面」回到原来的阅读位置。启用系统「减少动态效果」时默认静止。

开启动画后，在背景空白处或「欣赏背景」里移动鼠标、点击或轻触。触屏设备可以在「欣赏背景」里用单指滑动。

| 主题 | 移动 | 点击 |
| --- | --- | --- |
| 像素黄昏 | 萤火虫跟随光标 | 放飞像素爱心 |
| 星环远航 | 改变星环倾角和行星视差 | 彗星掠过点击位置 |
| 水墨群山 | 留下渐隐的笔迹 | 墨滴晕开，点在水面会泛起涟漪 |
| 霓虹公路 | 左右转向，上下调速 | 短暂加速，出现霓虹光轨 |

全站背景样式在 [skins.css](assets/skins.css)，WebGL 着色器在 [scenes.js](assets/scenes.js)。像素主题在原有插画上绘制萤火虫。其他三套主题的菜单预览使用 `assets/images/scene-*.webp`，关闭动画后重新加载或浏览器不支持 WebGL 时使用横版和竖版的 `assets/images/world-*.webp`。

## 写一篇日志

1. 复制 [_src/posts/alpine-loop.md](_src/posts/alpine-loop.md)，在同一目录下给新文件取一个简短的英文名。用小写字母、数字和连字符，文件名会成为文章网址的一部分。
2. 修改开头的标题、日期、分类、封面、摘要和源码路径。日期格式为 `YYYY-MM-DD`。首批文章的日期对应文中项目的版本日期。封面填写 `images` 里的图片编号，源码路径相对于该图片所属仓库的 `main` 分支。
3. 正文段落之间空一行。生成器支持二级标题、粗体、行内代码和单独成段的图片引用，例如 `![loop]`。图片标题和替代文字来自图库。
4. 在仓库根目录运行 `node _src/build.mjs`，使用 Node.js 20 或以上版本即可，无需安装依赖。打开 `index.html` 检查效果。
5. 将源文件、资源和生成的 HTML、XML 一起提交到 `main`。GitHub Pages 使用仓库已有的工作流发布生成好的页面。删除或改名文章时，请一并清理旧的 `posts/*.html` 文件。

## 只发布笔记，保留项目源码

参考 [Godot 造舰工坊笔记](_src/posts/godot-shipyard.md)。文章头部的 `project` 填写允许公开的项目名，省略 `source`，不用在仓库清单中注册项目。封面可选，`image` 填写 `assets/images/` 下的 WebP 文件名（不含扩展名），`alt` 描述画面。没有封面时列表沿用博客插画。设置 `thumbnail: closeup` 可以在列表缩略图里放大画面中央，正文仍显示完整截图。

正文可以单独放一张实机图，也可以把多行图片紧挨着写成可切换的对照组。如下例，方括号里是按钮名称，引号里是图注。可选的 `#spot=54.61,37.73` 在预览图上用圆圈标记位置，横纵坐标分别是距左边、上边的百分比。

```markdown
![拆除前](../../assets/images/shipyard-intact.webp#spot=54.61,37.73 "上翼支撑梁的位置。")
![拆梁后](../../assets/images/shipyard-open.webp "闭环打开，甲板消失。")
```

独立笔记和配图不会自动加入仓库页或画廊。要将已公开的配图加入画廊，在 `_src/content.mjs` 的 `images` 数组中为每张图设置 `post`，填写文章文件名（不含扩展名），省略 `repo`。项目名取自文章的 `project`，缩略图下方和大图中的链接都会打开开发笔记。可参考[《星线防线》画廊](https://caynet1997.github.io/gallery.html?project=godot-shipyard)。

同一项目有多篇笔记时，可用 `series` 标注主题。画廊按「项目 · 主题」分组，文章底部会列出同项目的其他笔记。参见[舰队物理性能迭代日志](_src/posts/godot-fleet-physics.md)。

文章、搜索索引、RSS、提交的 Markdown 和图片都公开可见。只提交审核过的内容，把本地草稿和运行日志留在 `_work/`。

## 修改图片和仓库

- 在 [内容清单](_src/content.mjs) 中编辑 `repositories` 和 `images`。首页选取前三个项目和最近三篇日志。
- 将截图保存为 `assets/images/图片编号.webp`，再为它填写标题、所属仓库和图片描述。请只加入允许公开展示的资料。
- 修改后重新运行生成命令。搜索索引、RSS 和站点地图会同步更新。
- 网站只从 GitHub 公开接口刷新列出项目的星标与派生数，不需要访问令牌。访问失败或本地打开时使用清单里的数值。

## 画面来源

首页像素插画《黄昏列车》由 AI 生成。画廊使用[《ORELIGHT》百万格采矿性能迭代](https://caynet1997.github.io/posts/bevy-orelight-performance.html)、[《星线防线》舰队物理](https://caynet1997.github.io/posts/godot-fleet-physics.html)、[《ORELIGHT》矿带巡航](https://caynet1997.github.io/posts/bevy-orelight.html)、[《星线防线》造舰工坊](https://caynet1997.github.io/posts/godot-shipyard.html)、[MirrorBay](https://github.com/Caynet1997/MirrorBay)、[Flax Spline Toolkit](https://github.com/Caynet1997/Flax_Engine_Spline_Toolkit) 和 [SplineMesh](https://github.com/Caynet1997/SplineMesh) 的实机与基准回放截图，已转为 WebP。
