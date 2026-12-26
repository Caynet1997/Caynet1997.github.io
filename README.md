# Caynet's Devlog

[游戏开发日志](https://caynet1997.github.io/) · [作品画廊](https://caynet1997.github.io/gallery.html) · [代码仓库](https://caynet1997.github.io/repositories.html) · [RSS](https://caynet1997.github.io/feed.xml)

这里记录用 Flax Engine、C# 和 HLSL 制作交互水面、平面反射和样条工具的过程。

## 写一篇日志

1. 复制 [_src/posts/alpine-loop.md](_src/posts/alpine-loop.md)，在同一目录下给新文件取一个简短的英文名。用小写字母、数字和连字符，文件名会成为文章网址的一部分。
2. 修改开头的标题、日期、分类、封面、摘要和源码路径。日期格式为 `YYYY-MM-DD`。首批文章的日期对应文中项目的版本日期。封面填写 `images` 里的图片编号，源码路径相对于该图片所属仓库的 `main` 分支。
3. 正文段落之间空一行。生成器支持二级标题、粗体、行内代码和单独成段的图片引用，例如 `![loop]`。图片标题和替代文字来自图库。
4. 在仓库根目录运行 `node _src/build.mjs`，使用 Node.js 20 或以上版本即可，无需安装依赖。打开 `index.html` 检查效果。
5. 将源文件、资源和生成的 HTML、XML 一起提交到 `main`。GitHub Pages 使用仓库已有的工作流发布生成好的页面。删除或改名文章时，请一并清理旧的 `posts/*.html` 文件。

## 修改图片和仓库

- 在 [内容清单](_src/content.mjs) 中编辑 `repositories` 和 `images`。首页选取前三个项目和最近三篇日志。
- 将截图保存为 `assets/images/图片编号.webp`，再为它填写标题、所属仓库和图片描述。请只加入允许公开展示的资料。
- 修改后重新运行生成命令。搜索索引、RSS 和站点地图会同步更新。
- 网站只从 GitHub 公开接口刷新列出项目的星标与派生数，不需要访问令牌。访问失败或本地打开时使用清单里的数值。

## 画面来源

首页像素插画《黄昏列车》由 AI 生成。画廊使用 [MirrorBay](https://github.com/Caynet1997/MirrorBay)、[Flax Spline Toolkit](https://github.com/Caynet1997/Flax_Engine_Spline_Toolkit) 和 [SplineMesh](https://github.com/Caynet1997/SplineMesh) 的运行截图，已转为 WebP。
