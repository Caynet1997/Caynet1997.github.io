// Run from the repository root with Node.js 20+. No package installation.
import { readFileSync, readdirSync, mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { site, github, name, intro, repositories, images, cover } from './content.mjs'
import { icon, sprite, lettering } from './art.mjs'

const write = (file, value) => writeFileSync(file, value.trim().replace(/[ \t]+$/gm, '') + '\n')
const esc = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const repoById = id => repositories.find(r => r.id === id)
const imgById = id => images.find(i => i.id === id)
const asset = id => 'assets/images/' + id + '.webp'
const url = r => github + '/' + r.id
const allRepos = github + '?tab=repositories'
const githubLink = (href, body, cls = '') => `<a class="${cls}" href="${href}" target="_blank" rel="noopener noreferrer">${body}</a>`
const postPath = p => 'posts/' + p.slug + '.html'
const photoPath = i => 'gallery.html#' + i.id
const categories = {'图形渲染':'mint','工具开发':'violet','程序化建模':'amber','Godot':'sky','Bevy':'amber'}
const posts = readdirSync('_src/posts').filter(file => file.endsWith('.md')).map(file => {
  const [metadata, ...blocks] = readFileSync('_src/posts/' + file, 'utf8').trim().split(/\r?\n\s*\r?\n/)
  const post = {slug:file.slice(0,-3), blocks}
  for (const line of metadata.split(/\r?\n/)) {
    const split = line.indexOf(':')
    post[line.slice(0, split)] = line.slice(split+1).trim()
  }
  if (!/^[a-z0-9-]+$/.test(post.slug) || !post.title || !post.summary || !post.category ||
      !/^\d{4}-\d\d-\d\d$/.test(post.date) || !blocks.length) throw Error('Check post: '+file)
  // A stand-alone note is public writing without a link to the project source.
  if (post.project) {
    if (post.source) throw Error('Remove source from stand-alone note: '+file)
    if (post.image && (!/^[a-z0-9-]+$/.test(post.image) || !existsSync(asset(post.image)))) {
      throw Error('Check the note image: '+file)
    }
    post.hero = post.image ? {id:post.image, title:esc(post.project), alt:esc(post.alt || post.title)} : null
    post.image ||= cover.id
  } else {
    post.hero = imgById(post.image)
    post.repo = repoById(post.hero?.repo)
    if (!post.repo) throw Error('Set project or choose a gallery image with a repository: '+file)
  }
  post.mins = Math.max(1, Math.ceil(blocks.join('').replace(/\(\.\.\/\.\.\/assets\/images\/[^ ]+ /g,'').length / 360))
  return post
}).sort((a,b)=> b.date.localeCompare(a.date) || images.findIndex(i=>i.id===a.image) - images.findIndex(i=>i.id===b.image))

for (const img of [cover,...images]) if (!existsSync(asset(img.id))) throw Error('Missing image '+ img.id)
const galleryGroups = new Map()
const galleryNotes = new Map()
for (const img of images) {
  if (!!img.repo === !!img.post) throw Error('Choose exactly one gallery destination for '+img.id)
  if (img.post) {
    const post = posts.find(p => p.slug === img.post)
    if (!post?.project) throw Error('Missing project note: '+img.post)
    galleryNotes.set(img.post,post)
    galleryGroups.set(img.post,post.series ? post.project+' · '+post.series : post.project)
  } else {
    galleryGroups.set(img.repo,repoById(img.repo).title)
  }
}
const menu = {'index.html':'首页','blog.html':'开发日志','gallery.html':'画廊','repositories.html':'仓库','about.html':'关于我'}
const searchIndex = [
  ...posts.map(p=>['日志',p.title,postPath(p),[p.category,p.project || p.repo.title,p.series,p.summary,...p.blocks.filter(b=>!b.startsWith('!['))].join(' ')]),
  ...repositories.map(r=>['仓库',r.title,url(r),[r.id,...r.topics,r.description,r.language || 'C#'].join(' ')]),
  ...images.map(i=>['图片',i.title,photoPath(i),[i.alt,galleryGroups.get(i.post || i.repo),galleryNotes.get(i.post)?.category].join(' ')])
]

const skins = {pixel:'像素黄昏', orbit:'星环远航', ink:'水墨群山', neon:'霓虹公路'}
// Native disclosure and GET submission also work while the deferred scripts load.
const picker = `<details class="picker">
  <summary id="choose-skin" aria-controls="skins">${icon('palette')}<span>主题</span></summary>
  <form id="skins" method="get" aria-label="选择主题">
    ${Object.entries(skins).map(([id,title])=>`<button type="submit" name="skin" value="${id}" data-look="${id}">
      <span class="sample" aria-hidden="true"></span><span>${title}${icon('check')}</span>
    </button>`).join('\n')}
    <p id="scene-tip"></p>
    <button type="button" class="motion" hidden>${icon('pause')}${icon('play')}<span></span></button>
    <button type="button" id="see-scene" aria-haspopup="dialog" hidden>${icon('expand')}欣赏背景</button>
  </form>
</details>`

// A new HTML build must not pick up a cached script from an earlier UI.
const versioned = file => {
  const content = readFileSync('assets/'+file,'utf8').replaceAll('\r\n','\n')
  const version = createHash('sha256').update(content).digest('hex').slice(0,12)
  return 'assets/'+file+'?v='+version
}
const [siteCSS, skinsCSS, siteJS, scenesJS] = ['site.css','skins.css','site.js','scenes.js'].map(versioned)

const pages = []
function page(file, content, {title='', summary=intro, image='cover', current=file} = {}) {
  const base = file.includes('/') ? '../' : ''
  const pageTitle = title ? title+' · '+name : name+' · 游戏开发日志'
  const link = site + '/' + (file === 'index.html' ? '' : file)
  pages.push(link)
  const nav = Object.entries(menu).map(([path,label]) =>
    `<a href="${base+path}"${path===current?' aria-current="page"':''}>${label}</a>`).join('\n')
  write(file, `<!DOCTYPE html>
<html lang="zh-CN" data-skin="pixel">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(summary)}">
<link rel="canonical" href="${link}">
<meta property="og:title" content="${esc(pageTitle)}">
<meta property="og:type" content="${file.startsWith('posts/')?'article':'website'}">
<meta property="og:description" content="${esc(summary)}">
<meta property="og:image" content="${site}/${asset(image)}">
<meta property="og:url" content="${link}">
<link rel="icon" href="${base}assets/pad.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${name}" href="${base}feed.xml">
<script>
// Apply preferences before the first paint, including direct theme links.
const appearance = (() => {
  const state = document.documentElement.dataset
  const ids = ${JSON.stringify(Object.keys(skins))}
  const saved = key => { try { return localStorage.getItem('devlog-'+key) } catch {} }
  const save = (key,value) => { try { localStorage.setItem('devlog-'+key,value) } catch {} }
  const modeKey = () => state.skin === 'pixel' ? 'theme' : 'theme-'+state.skin
  function select(id) {
    state.skin = ids.includes(id) ? id : 'pixel'
    state.theme = saved(modeKey()) || (state.skin === 'ink' ? 'light' : 'dark')
  }
  const linked = new URLSearchParams(location.search).get('skin')
  if (ids.includes(linked)) save('skin',linked)
  select(ids.includes(linked) ? linked : saved('skin'))
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  state.motion = saved('motion') || (reduce.matches ? 'off' : 'on')
  return {select,save,modeKey,reduce}
})()
</script>
<link rel="stylesheet" href="${base+siteCSS}">
<link rel="stylesheet" href="${base+skinsCSS}">
<script defer src="${base+siteJS}"></script>
<script defer src="${base+scenesJS}"></script>
</head>
<body id="top" data-base="${base}" class="${file === 'index.html' ? 'front' : 'reading'}">
<div class="world" aria-hidden="true">
  <canvas id="sky"></canvas>
</div>
<a class="skip" href="#main">跳到正文</a>
<header class="site-head">
  <div class="wrap toolbar">
    <a class="brand" href="${base}index.html" aria-label="Caynet 首页">${sprite('pad')}${icon('planet')}${lettering('Caynet')}</a>
    <nav aria-label="网站导航" id="nav">${nav}</nav>
    <div class="tools">
      ${picker}
      <button type="button" class="icon-btn" data-search aria-label="搜索" title="搜索 (/)">${icon('search')}</button>
      <button type="button" class="icon-btn" data-theme-button aria-label="切换到浅色模式">${icon('sun')}${icon('moon')}</button>
      <span class="divider"></span>
      ${githubLink(github, icon('github')+'<span class="sr">GitHub 个人主页</span>', 'icon-btn profile')}
      <button type="button" class="icon-btn menu-btn" aria-controls="nav" aria-expanded="false" aria-label="导航菜单">${icon('menu')}${icon('close')}</button>
    </div>
  </div>
</header>
<main id="main">
${content}
</main>
<footer><div class="wrap">
  <span>© 2026 Caynet</span>
  <div>${githubLink(github,icon('github')+' GitHub')}<a href="${base}feed.xml">${icon('rss')} RSS</a><a class="icon-btn" aria-label="回到顶部" href="#top">${icon('up')}</a></div>
</div></footer>
<dialog id="panorama" aria-label="欣赏背景">
  <button type="button" data-close>${icon('close')}返回页面</button>
</dialog>
<dialog id="search" aria-label="站内搜索">
  <div class="query">${icon('search')}<input id="query" aria-label="搜索关键词" type="search" autocomplete="off" placeholder="搜索日志、图片和仓库…" autofocus><button type="button" class="icon-btn" data-close aria-label="关闭搜索">${icon('close')}</button></div>
  <p id="match-count" role="status"></p>
  <div id="results"></div>
</dialog>
<dialog id="viewer" aria-label="查看大图">
  <div class="view-stage">
    <img alt="">
    <button class="icon-btn" data-close aria-label="关闭大图">${icon('close')}</button>
    <button class="icon-btn" data-step="-1" aria-label="上一张">${icon('left')}</button>
    <button class="icon-btn" data-step="1" aria-label="下一张">${icon('right')}</button>
  </div>
  <div class="view-meta" aria-live="polite"><div><span></span><strong></strong></div><a hidden rel="noopener noreferrer"><b data-action-label></b> ${icon('outside')}</a></div>
</dialog>
<script type="application/json" id="search-index">${JSON.stringify(searchIndex).replaceAll('<','\\u003c')}</script>
</body>
</html>`)
}

const heading = (type,title,href,label) => `<div class="section-head">
  <h2>${sprite(type)}${title}</h2><a class="more" href="${href}">${label} ${icon('right')}</a>
</div>`

function meta(p) {
  return `<div class="meta"><span class="tag ${categories[p.category]||'mint'}">${esc(p.category)}</span>
  <time datetime="${p.date}">${p.date.replaceAll('-','.')}</time><span class="duration">${icon('clock')}${p.mins} 分钟</span></div>`
}

function logEntry(p,index) {
  return `<article class="post-item" data-category="${esc(p.category)}">
    <a href="${postPath(p)}">
      <div class="thumb${p.thumbnail==='closeup'?' closeup':''}"><img src="${asset(p.image)}" alt="${(p.hero || cover).alt}" ${index?'loading="lazy"':''}></div>
      <div class="summary">${meta(p)}<h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p></div>
    </a>
  </article>`
}
function repoCard(r) {
  return githubLink(url(r),`
    <div class="repo-heading">${sprite(r.icon)}<h3>${r.title}</h3>${icon('outside')}</div>
    <p>${r.description}</p>
    <div class="repo-meta"><span class="lang">${esc(r.language || 'C#')}</span>
      <span aria-label="星标">${icon('star')}<span data-stat="stargazers_count">${r.stars}</span></span>
      <span aria-label="派生">${icon('fork')}<span data-stat="forks_count">${r.forks}</span></span>
    </div>`,'repo-card')
}

function viewerLink(img,base,html,cls) {
  const repo = img.repo ? url(repoById(img.repo)) : ''
  const note = img.post ? ` data-note="${base+postPath(galleryNotes.get(img.post))}"` : ''
  return `<a class="${cls}" data-view="${img.id}" data-title="${img.title}" data-repo="${repo}"${note} data-alt="${img.alt}" href="${base+asset(img.id)}" aria-label="放大查看${img.title}">${html}</a>`
}
function photo(img) {
  const group = img.post || img.repo
  const label = esc(galleryGroups.get(group))
  const link = img.post
    ? `<a href="${postPath(galleryNotes.get(img.post))}">${label} · 阅读笔记 ${icon('right')}</a>`
    : githubLink(url(repoById(img.repo)),label+' '+icon('outside'))
  return `<figure class="photo-item" data-category="${group}">
    ${viewerLink(img,'',`<img loading="lazy" src="${asset(img.id)}" alt="${img.alt}"><span>${icon('expand')}</span>`,'photo-frame')}
    <figcaption><h3>${img.title}</h3>${link}</figcaption>
  </figure>`
}
const filters = items => `<div class="filters" role="group" aria-label="筛选内容">
  <button data-filter="" aria-pressed="true">全部</button>
  ${items.map(([id,label])=>`<button data-filter="${esc(id)}" aria-pressed="false">${esc(label)}</button>`).join('')}
</div>`
const titleBlock = (art,title,more='') => `<div class="page-head"><h1>${sprite(art)}${title}</h1>${more}</div>`

write('assets/pad.svg', sprite('pad'))
page('index.html',`<section class="hero">
  <div class="wrap">
    <div class="hero-copy">
      <div class="lives">${sprite('heart').repeat(3)}</div>
      <div class="scene-caption" aria-hidden="true">
        <span class="orbit-label">Orbital journal</span>
        <span class="ink-label">游戏开发手记</span>
        <span class="neon-label">Game dev</span>
      </div>
      <h1>${lettering(name,true)}</h1>
      <p>${intro}</p>
      <div class="actions">
        <a class="btn primary" href="blog.html">${icon('book')}阅读日志</a>
        <a class="btn glass" href="gallery.html">${icon('photo')}浏览画廊</a>
      </div>
    </div>
    ${viewerLink(cover,'',icon('expand'),'expand-cover icon-btn')}
  </div>
</section>
<div class="wrap home">
  <div class="columns">
    <section>${heading('log','最新日志','blog.html','全部日志')}
      <div class="post-list">${posts.slice(0,3).map(logEntry).join('')}</div>
    </section>
    <section>${heading('chest','精选仓库','repositories.html','全部仓库')}
      <div class="repo-list">${repositories.slice(0,3).map(repoCard).join('')}</div>
    </section>
  </div>
  <section class="showcase">${heading('photo','作品画廊','gallery.html','全部图片')}
    <div class="photos">${['ore-perf-near','fleet-crossfire','bay'].map(imgById).map(photo).join('')}</div>
  </section>
</div>`)

page('blog.html',`<div class="wrap inside archive">
  ${titleBlock('log','开发日志','<a class="more" href="feed.xml">'+icon('rss')+' 订阅 RSS</a>')}
  ${filters([...new Set(posts.map(p=>p.category))].map(c=>[c,c]))}
  <div class="post-list">${posts.map(logEntry).join('')}</div>
</div>`,{title:'开发日志'})

page('repositories.html', `<div class="wrap inside">
  ${titleBlock('chest','代码仓库',githubLink(allRepos,'GitHub 上的全部仓库 '+icon('outside'),'more'))}
  <div class="projects">${repositories.map(r=>`<section>${repoCard(r)}
    <div class="related"><code>${r.id}</code>
    ${posts.filter(p=>p.repo===r).map(p=>`<a href="${postPath(p)}">${icon('book')}${esc(p.title)}</a>`).join('')}
    </div></section>`).join('')}</div>
</div>`,{title:'代码仓库'})

// Keep a project's notes next to each other without changing photo order or deep links.
const filterGroups = new Map()
for (const item of galleryGroups) {
  const key = galleryNotes.get(item[0])?.project || item[0]
  if (!filterGroups.has(key)) filterGroups.set(key,[])
  filterGroups.get(key).push(item)
}
page('gallery.html',`<div class="wrap inside">
  ${titleBlock('photo','作品画廊')}
  ${filters([...filterGroups.values()].flat())}
  <div class="photos">${images.map(photo).join('')}</div>
</div>`,{title:'作品画廊',image:'loop'})

page('about.html',`<article class="wrap inside article">
  <div class="about-art">${viewerLink(cover,'',`<img src="${asset('cover')}" alt="${cover.alt}">`,'')}</div>
  <h1>你好，我是 Caynet</h1>
  <div class="prose">
    <p>我用 Flax Engine、C# 和 HLSL 做游戏开发实验。这里放了运行中的画面、实现思路，以及能直接打开的工程源码。</p>
    <p>如果你对上图的灯塔感兴趣，可以先看看 <a href="posts/planar-reflection.html">MirrorBay 的平面反射</a>。如果你更好奇桥上的列车，那就从 <a href="posts/alpine-loop.html">Alpine Loop 的环岛铁路</a> 开始。</p>
    <p>想聊实现细节或反馈问题，欢迎到<a href="repositories.html">对应的项目仓库</a>提 Issue。也可以通过 RSS 订阅开发日志。</p>
  </div>
  <div class="actions">${githubLink(github,icon('github')+' @Caynet1997','btn primary')}<a class="btn" href="feed.xml">${icon('rss')}订阅 RSS</a></div>
</article>`,{title:'关于我'})

// Consecutive Markdown screenshots share one set of controls. They belong
// to the article, so the viewer never infers a GitHub link for them.
function renderScreenshots(block) {
  const shots = block.split(/\r?\n/).map(line => {
    const match = line.match(/^!\[([^\]]+)\]\(\.\.\/\.\.\/assets\/images\/([a-z0-9-]+)\.webp(?:#spot=([\d.]+),([\d.]+))? "([^"]+)"\)$/)
    if (!match || !existsSync(asset(match[2]))) throw Error('Check screenshot: '+line)
    const [,label,id,x,y,caption] = match
    if (x && ![x,y].every(v => +v >= 0 && +v <= 100)) throw Error('Check marker: '+line)
    const marker = x ? `<span class="spot" aria-hidden="true" style="left:${+x}%;top:${+y}%"></span>` : ''
    const img = {id,title:esc(label),alt:esc(caption)}
    const frame = `<img src="../${asset(id)}" alt="${img.alt}">${marker}`
    return {label:img.title, html:`<figure>${viewerLink(img,'../',frame,'shot-frame')}<figcaption>${img.alt}</figcaption></figure>`}
  })
  if (shots.length === 1) return shots[0].html
  const buttons = shots.map(s=>`<button type="button">${s.label}</button>`).join('')
  return `<div class="shots"><div class="shot-controls" role="group" aria-label="切换实机截图" hidden>${buttons}</div>
    <div aria-live="polite">${shots.map(s=>s.html).join('')}</div></div>`
}

// Render the note's Markdown timing table. Keep all measurements available without JS.
function renderTimings(block) {
  const [headers,divider,...rows] = block.split(/\r?\n/).map(line => line.slice(1,-1).split('|').map(s=>s.trim()))
  const [axis,...columns] = headers
  const fleet = ['战机','敌舰'].includes(axis)
  const mining = axis==='采矿场景'
  const expected = fleet ? '优化前,优化后,复测 1,复测 2,复测 3'
    : mining ? '优化前,优化后,第二轮' : '优化前,优化后,独立复验'
  if ((!fleet && !mining && axis!=='分裂轮次') || columns.join()!==expected ||
      divider?.length!==headers.length || !rows.length || rows.some(([label,...values])=>!label || values.length!==columns.length ||
        values.some(x=>!/^\d+(?:\.\d+)?$/.test(x) || !Number.isFinite(+x) || +x<=0)))
    throw Error('Invalid P95 timing table')
  const peak = Math.max(...rows.flatMap(row=>row.slice(1).map(Number)))
  const name = fleet ? axis+'数量' : axis
  const caption = mining ? '无窗口采矿 · 固定步' : '128 组分裂 · 碰撞后下一步'
  const labels = fleet ? [axis,'第 1 轮','第 2 轮','第 3 轮','中位数']
    : mining ? ['场景','优化前','优化后 1','优化后 2'] : ['轮次','优化前','优化后','独立复验']
  const groups = rows.map(([size,before,after]) => {
    const bars = [before,after].map((v,i)=>`<div class="measure"><span>${headers[i+1]}</span><i aria-hidden="true" style="--width:${(+v/peak*100).toFixed(3)}%"></i><b>${v}</b></div>`).join('')
    return `<section><h3>${esc(size)}${fleet?' 艘'+axis:''}</h3>${bars}</section>`
  }).join('')
  const retests = rows.map(([size,...values])=>{
    const samples = fleet ? values.slice(2) : values
    if (fleet) samples.push([...samples].sort((a,b)=>+a-+b)[1])
    return `<tr><th scope="row">${esc(size)}</th>${samples.map(v=>`<td>${v}</td>`).join('')}</tr>`
  }).join('')
  return `<div class="timings">
    <div class="shot-controls" role="group" aria-label="按${name}切换测试记录" hidden><button type="button">${fleet?'历史对照':'优化前后'}</button><button type="button">${fleet?'三轮复测':'逐轮数据'}</button></div>
    <div aria-live="polite">
      <figure><figcaption>${fleet?'历史对照 · 单步':caption} P95（ms）${mining?' · 优化后取第一轮':''}</figcaption>${groups}</figure>
      <figure><figcaption>${fleet?'当前版本 · 单步':caption} P95（ms）</figcaption>
        <table aria-label="${name}与单步 P95 耗时，单位为毫秒">
          <thead><tr>${labels.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
          <tbody>${retests}</tbody>
        </table>
      </figure>
    </div>
  </div>`
}

function renderBlock(block) {
  if (block.startsWith('| ') && block.includes('| 优化前 | 优化后 |')) return renderTimings(block)
  const match = block.match(/^!\[([a-z0-9-]+)\]$/)
  if (match) {
    const img = imgById(match[1])
    return `<figure>${viewerLink(img,'../',`<img src="../${asset(img.id)}" alt="${img.alt}">`,'')}<figcaption>${img.title}</figcaption></figure>`
  }
  if (block.startsWith('![')) return renderScreenshots(block)
  const heading = block.startsWith('## ')
  const tag = heading ? 'h2' : 'p'
  const html = esc(heading ? block.slice(3) : block).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
  return '<'+tag+'>'+html+'</'+tag+'>'
}
mkdirSync('posts',{recursive:true})
for (const p of posts) {
  const img = p.hero
  const source = p.repo && url(p.repo) + (p.source ? '/blob/'+(p.repo.branch || 'main')+'/' + p.source : '')
  const companions = p.project ? posts.filter(a=>a !== p && a.project===p.project) : []
  page(postPath(p),`<article class="wrap inside article">
    <a href="../blog.html" class="more">${icon('left')}开发日志</a>
    <h1>${esc(p.title)}</h1>${meta(p)}
    ${img ? viewerLink(img,'../',`<img src="../${asset(p.image)}" alt="${img.alt}">`,'lead') : ''}
    <div class="prose">${p.blocks.map(renderBlock).join('\n')}</div>
    ${companions.map(a=>`<a class="more companion" href="../${postPath(a)}">${icon('book')}同项目笔记 · ${esc(a.series || a.title)} ${icon('right')}</a>`).join('')}
    <nav class="post-end" aria-label="相关链接">
    ${p.repo ? githubLink(source,icon('github')+p.repo.title+' · 项目源码 '+icon('outside')) : '<strong>'+esc(p.project)+'</strong>'}
    ${p.repo ? `<a href="../${photoPath(img)}">${icon('photo')}在画廊中查看</a>`
      : galleryNotes.has(p.slug) ? `<a href="../gallery.html?project=${p.slug}">${icon('photo')}查看全部实机截图</a>`
      : '<a href="../blog.html">'+icon('book')+'全部日志</a>'}
    </nav>
  </article>`, {title:p.title,summary:p.summary,image:p.image,current:'blog.html'})
}

write('feed.xml',`<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${name}</title><link>${site}/</link><description>${intro}</description><language>zh-CN</language>
<atom:link href="${site}/feed.xml" rel="self" type="application/rss+xml"/>
${posts.map(p=>`<item><title>${esc(p.title)}</title><link>${site}/${postPath(p)}</link><guid>${site}/${postPath(p)}</guid>
<pubDate>${new Date(p.date+'T00:00:00+08:00').toUTCString()}</pubDate><description>${esc(p.summary)}</description></item>`).join('\n')}
</channel></rss>`)
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(link=>'<url><loc>'+link+'</loc></url>').join('\n')}
</urlset>`)
console.log('Built '+pages.length+' pages, '+posts.length+' posts, '+images.length+' images.')
