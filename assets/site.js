'use strict'

const find = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const base = document.body.dataset.base
const themeButton = find('[data-theme-button]')
const root = document.documentElement

function setThemeLabel() {
  themeButton.title = root.dataset.theme === 'light' ? '切换到深色模式' : '切换到浅色模式'
  themeButton.setAttribute('aria-label', themeButton.title)
}
themeButton.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'
  appearance.save(appearance.modeKey(),root.dataset.theme)
  setThemeLabel()
}

const pickerButton = find('#choose-skin')
const disclosure = find('details.picker')
const picker = find('#skins')
const options = all('[data-look]')
const sceneTip = find('#scene-tip')
const gestures = {
  pixel:'移动聚拢萤火虫，点击放飞像素爱心',
  orbit:'移动改变星环视角，点击让彗星划过',
  ink:'移动留下笔迹，点击晕墨，点水泛起涟漪',
  neon:'左右转向，上下调速，点击冲刺'
}
function markSelection() {
  if (sceneTip) sceneTip.textContent = gestures[root.dataset.skin]
  for (const button of options) {
    const active = button.dataset.look === root.dataset.skin
    button.setAttribute('aria-pressed',String(active))
    if (active) {
      pickerButton.title = '切换主题，当前为' + button.textContent.trim()
      pickerButton.setAttribute('aria-label', pickerButton.title)
    }
  }
  setThemeLabel()
}
function isPickerOpen() {
  return disclosure ? disclosure.open : !picker.hidden
}
function closePicker(restoreFocus = true) {
  if (disclosure) disclosure.open = false
  else {
    picker.hidden = true
    pickerButton.setAttribute('aria-expanded','false')
  }
  if (restoreFocus) pickerButton.focus({preventScroll:true})
}
markSelection()
function focusSelection() {
  if (isPickerOpen() && !picker.contains(document.activeElement)) {
    picker.querySelector('[aria-pressed=true]').focus({preventScroll:true})
  }
}
if (disclosure) {
  disclosure.addEventListener('toggle',focusSelection)
} else {
  // Older cached HTML has a plain button and a hidden panel.
  pickerButton.onclick = () => {
    if (isPickerOpen()) return closePicker()
    picker.hidden = false
    pickerButton.setAttribute('aria-expanded','true')
    focusSelection()
  }
}
for (const button of options) button.onclick = e => {
  e.preventDefault()
  const id = button.dataset.look
  appearance.select(id)
  appearance.save('skin',id)
  const url = new URL(location.href)
  if (url.searchParams.has('skin') && url.protocol !== 'file:') {
    url.searchParams.set('skin',id)
    history.replaceState(null,'',url)
  }
  markSelection()
  closePicker()
  window.dispatchEvent(new Event('devlog:scene'))
}
find('.picker').addEventListener('keydown', e => {
  if (!isPickerOpen()) return
  if (e.key === 'Escape') return closePicker()
  if (e.target !== pickerButton && !options.includes(e.target)) return
  const step = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-2,ArrowDown:2}[e.key]
  if (!step) return
  e.preventDefault()
  const index = options.indexOf(picker.contains(e.target) ? e.target : picker.querySelector('[aria-pressed=true]'))
  options[(index+step+options.length)%options.length].focus()
})
for (const event of ['focusin','click']) {
  document.addEventListener(event, e => {
    if (isPickerOpen() && !e.target.closest('.picker')) closePicker(false)
  })
}

const motion = find('.motion')
if (motion) {
  function motionLabel() {
    motion.title = root.dataset.motion === 'on' ? '暂停背景动画' : '播放背景动画'
    motion.setAttribute('aria-label',motion.title)
    const label = motion.querySelector('span')
    if (label) label.textContent = motion.title
  }
  motionLabel()
  motion.hidden = false
  motion.onclick = () => {
    root.dataset.motion = root.dataset.motion === 'on' ? 'off' : 'on'
    appearance.save('motion',root.dataset.motion)
    motionLabel()
    closePicker()
    window.dispatchEvent(new Event('devlog:scene'))
  }
  appearance.reduce.addEventListener?.('change', e => {
    root.dataset.motion = e.matches ? 'off' : 'on'
    motionLabel()
    window.dispatchEvent(new Event('devlog:scene'))
  })
}

const panorama = find('#panorama')
if (panorama) {
  const preview = find('#see-scene')
  preview.hidden = false
  preview.onclick = () => {
    closePicker()
    panorama.showModal()
  }
}

const menuButton = find('.menu-btn')
function menu(open) {
  menuButton.setAttribute('aria-expanded', String(open))
  find('#nav').classList.toggle('open',open)
}
menuButton.onclick = () => menu(menuButton.getAttribute('aria-expanded') === 'false')
document.addEventListener('click', e => {
  if (!e.target.closest('.menu-btn')) menu(false)
})
document.addEventListener('focusin', e => {
  if (!e.target.closest('#nav,.menu-btn')) menu(false)
})
for (const dialog of all('dialog')) {
  dialog.querySelector('[data-close]').onclick = () => dialog.close()
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close()
  })
}

const index = JSON.parse(find('#search-index').textContent)
const search = find('#search')
const query = find('#query')
const results = find('#results')
function renderResults() {
  const value = query.value.trim().toLowerCase()
  const terms = value.split(/\s+/)
  const matches = index.filter(([type,title,,extra]) => {
    const full = [type,title,extra].join(' ').toLowerCase()
    return terms.every(t => full.includes(t))
  }).sort((a,b) => Number(b[1].toLowerCase().includes(value)) - Number(a[1].toLowerCase().includes(value)))
  find('#match-count').textContent = !value ? '浏览全部内容' : matches.length ? '找到 '+ matches.length +' 个结果' : '没有找到相关内容，换个关键词试试。'
  results.replaceChildren()
  for (const [type,title,path] of matches) {
    const a = document.createElement('a')
    const label = document.createElement('span')
    label.textContent = type
    a.append(label,title)
    if (path.startsWith('https://')) {
      a.href = path
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
    } else {
      a.href = base + path
    }
    a.onclick = () => search.close()
    results.appendChild(a)
  }
  results.scrollTop = 0
}
function startSearch() {
  menu(false)
  query.value = ''
  renderResults()
  search.showModal()
  query.focus()
}
find('[data-search]').onclick = startSearch
query.oninput = renderResults
search.addEventListener('keydown', e => {
  if (e.isComposing) return
  if (e.key === 'Enter' && e.target === query) {
    results.firstElementChild?.click()
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    const options = [query,...results.children]
    const next = options.indexOf(e.target) + (e.key === 'ArrowDown' ? 1 : -1)
    options[(next+options.length)%options.length].focus()
  }
})

const filterButtons = all('[data-filter]')
const galleryPage = !!find('.inside .photos')
function filter(value) {
  for (const btn of filterButtons) btn.setAttribute('aria-pressed',String(btn.dataset.filter === value))
  for (const item of all('[data-category]')) item.hidden = !!value && item.dataset.category !== value
  if (galleryPage && location.protocol !== 'file:') {
    const url = new URL(location.href)
    if (value) url.searchParams.set('project',value)
    else url.searchParams.delete('project')
    history.replaceState(null,'',url)
  }
}
for (const button of filterButtons) button.onclick = () => filter(button.dataset.filter)
if (galleryPage) {
  const project = new URLSearchParams(location.search).get('project')
  if (project && filterButtons.some(btn=>btn.dataset.filter === project)) filter(project)
}

// Keep all frames readable without JavaScript and in the full-size viewer.
for (const series of all('.shots, .timings')) {
  const controls = series.querySelector('.shot-controls')
  const buttons = [...controls.querySelectorAll('button')]
  const figures = [...series.querySelectorAll('figure')]
  function selectShot(index) {
    figures.forEach((figure,i) => { figure.hidden = i !== index })
    buttons.forEach((button,i) => button.setAttribute('aria-pressed',String(i === index)))
  }
  buttons.forEach((button,i) => { button.onclick = () => selectShot(i) })
  selectShot(0)
  controls.hidden = false
}

const viewer = find('#viewer')
const links = all('[data-view]')
const activePhotos = () => links.filter(link => !link.closest('[data-category][hidden]') &&
  (root.dataset.skin === 'pixel' || !link.classList.contains('expand-cover')))
const largeImage = viewer.querySelector('img')
let currentPhoto
function view(link) {
  currentPhoto = link
  const active = activePhotos()
  const total = active.length
  largeImage.alt = link.dataset.alt
  largeImage.src = link.href
  find('.view-meta strong').textContent = link.dataset.title
  find('.view-meta span').textContent = total === 1 ? '' : (active.indexOf(link)+1) + ' / ' + total
  const action = find('.view-meta a')
  const {note,repo} = link.dataset
  action.hidden = !note && !repo
  if (action.hidden) action.removeAttribute('href')
  else action.href = note || repo
  action.target = note ? '_self' : '_blank'
  action.querySelector('[data-action-label]').textContent = note ? '阅读笔记' : '查看仓库'
  for (const button of all('[data-step]')) button.hidden = total < 2
  if (!viewer.open) viewer.showModal()
  if (galleryPage && location.hash !== '#' + link.dataset.view) {
    history.replaceState(null, '', '#'+link.dataset.view)
  }
}
function changePhoto(step) {
  const active = activePhotos()
  view(active[(active.indexOf(currentPhoto)+step+active.length)%active.length])
}
for (const link of links) {
  link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    view(link)
  })
}
for (const button of all('[data-step]')) button.onclick = () => changePhoto(Number(button.dataset.step))
viewer.onclose = () => {
  if (galleryPage && location.hash) history.replaceState(null,'',location.pathname+location.search)
}
function openHash() {
  const match = links.find(l => '#'+l.dataset.view === location.hash)
  if (!match) return
  if (match.closest('[hidden]')) filter('')
  view(match)
}
if (galleryPage) {
  openHash()
  addEventListener('hashchange',openHash)
}
let gesture
viewer.addEventListener('touchstart', e => {
  gesture = e.touches.length === 1 ? e.touches[0] : null
},{passive:true})
viewer.addEventListener('touchend', e => {
  if (!gesture) return
  const dx = e.changedTouches[0].clientX - gesture.clientX
  const dy = e.changedTouches[0].clientY - gesture.clientY
  if (Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.5) changePhoto(dx<0 ? 1 : -1)
  gesture = null
},{passive:true})
document.addEventListener('keydown', e => {
  if (panorama?.open || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return
  if (viewer.open) {
    if (e.key === 'ArrowRight') changePhoto(1)
    if (e.key === 'ArrowLeft') changePhoto(-1)
  } else if (!search.open && e.key === '/') {
    e.preventDefault()
    startSearch()
  } else if (e.key === 'Escape' && find('#nav').classList.contains('open')) {
    menu(false)
    menuButton.focus()
  }
})

// Keep the hand-picked list fixed. Only refresh public counts, with the
// checked-in values as a fallback when GitHub is rate limited or offline.
async function updateStats() {
  const cards = all('.repo-card')
  if (!cards.length || location.protocol === 'file:') return
  const key = 'caynet-public-stats-v1'
  let data
  try {
    const cached = JSON.parse(sessionStorage.getItem(key))
    if (cached && Date.now() - cached.at < 1800000) data = cached.items
  } catch {}
  if (!data) {
    const response = await fetch('https://api.github.com/users/Caynet1997/repos?per_page=100&type=owner', {
      credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(6000)
    })
    if (!response.ok) return
    const repos = await response.json()
    data = repos.filter(r=>!r.private && !r.fork).map(({html_url,stargazers_count,forks_count})=>({html_url,stargazers_count,forks_count}))
    try { sessionStorage.setItem(key,JSON.stringify({at:Date.now(),items:data})) } catch {}
  }
  for (const card of cards) {
    const repo = data.find(r => r.html_url === card.href)
    if (!repo) continue
    for (const stat of card.querySelectorAll('[data-stat]')) {
      const count = repo[stat.dataset.stat]
      if (Number.isInteger(count)) stat.textContent = count
    }
  }
}
updateStats().catch(()=>{})
