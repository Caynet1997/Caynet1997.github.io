// Pixel lettering, on a ten-unit cap height. A path keeps the title sharp
// without waiting for a font download. The surrounding HTML carries the text.
const glyphs = {
  C: ['01111110','11111111','11000011','11000000','11000000','11000000','11000000','11000011','11111111','01111110'],
  a: ['','','','0111110','0111111','0000011','0111111','1100011','1111111','0111011'],
  y: ['','','','1100011','1100011','1100011','1100011','1100011','1111111','0111111','0000011','1111110','1111100'],
  n: ['','','','1101110','1111111','1110011','1100011','1100011','1100011','1100011'],
  e: ['','','','0111110','1111111','1100011','1111111','1100000','1111110','0111110'],
  t: ['','01100','01100','111111','111111','011000','011000','011000','011111','001111'],
  "'": ['11','11','11','10'],
  s: ['','','','0111111','1111111','1100000','0111110','0000011','1111111','1111110'],
  D: ['11111100','11111110','11000111','11000011','11000011','11000011','11000011','11000111','11111110','11111100'],
  v: ['','','','11000011','11000011','11000011','01100110','01100110','00111100','00111100'],
  l: ['1110','1110','0110','0110','0110','0110','0110','0110','0111','0011'],
  o: ['','','','0111110','1111111','1100011','1100011','1100011','1111111','0111110'],
  g: ['','','','0111011','1111111','1100011','1100011','1100011','1111111','0111111','0000011','0111111','0111110']
}
function pixels(rows, offset = 0, marker = '1') {
  return rows.map((row,y) => [...row.matchAll(new RegExp(marker + '+', 'g'))]
    .map(m => 'M' + (m.index + offset) + ' ' + y + 'h' + m[0].length + 'v1H' + (offset+m.index) + 'Z').join('')).join('')
}

export function lettering(label, cursor = false) {
  let x = 0, d = ''
  for (const c of label) {
    if (c === ' ') { x += 4; continue }
    const glyph = glyphs[c]
    d += pixels(glyph,x)
    x += Math.max(...glyph.map(r=>r.length)) + 1.5
  }
  return `<span class="sr">${label}</span><svg class="lettering" viewBox="0 0 ${x + (cursor ? 8 : -1.5)} 13" fill="currentColor" aria-hidden="true"><path d="${d}"/>${cursor ? '<path class="cursor" d="M'+x+' 8h8v2h-8Z"/>' : ''}</svg>`
}

const palette = {
  w:'#f2fbff',s:'#9ab2d5',k:'#102039',m:'#5de4c5',t:'#289d9e',a:'#a88cfa',l:'#d9c8ff',p:'#7755cc',
  y:'#ffcd65',o:'#e89147',b:'#a65738',r:'#ff686f',h:'#c43d58',e:'#ffa7a2',c:'#60cef9',u:'#4283ed',n:'#3057c9'
}
const sprites = {
  pad: [
    '...mmmm..........mmmm...',
    '..mmwwwmmmmmmmmmmwwwmm..',
    '..mwwmmmmmmmmmmmmmmmmt..',
    '.mmmmmkkmmmmmmmmmmmmmmt.',
    '.mmmmkkkkmmmmmmmmmkkmmt.',
    '.mmkkkkkkkkmmmmmmlkkmmt.',
    'mmmkkkkkkkkmmmmkkmmmmmmt',
    'mmmmmkkkkmmmmmlkkmmmmmmt',
    'mmmtmmkkmmmmmmmmmmmmmtmt',
    'mmmmmmmmmmmmmmmmmmmmmtmt',
    'mmmmmmttttttttttttmmmmmt',
    'mmmmmt............tmmmmt',
    'mmmmt..............tmmmt',
    '.ttt................ttt.'
  ],
  heart: ['..rrr...rrr..','.rreer.rrrrr.','rreerrrrrrrrh','rerrrrrrrrrrh','rrrrrrrrrrrhh','rrrrrrrrrrrhh','.rrrrrrrrrhh.','..rrrrrrrhh..','...rrrrrhh...','....rrrhh....','.....rhh.....','......h......'],
  log: [
    '...mmmmmmmmmm...','..mwwwwwwwwwwt..','..mwmmmmmmmwwt..','.ttwmmmmmmmwwt..',
    '..mwmmkkkkkmwt..','..mwmmmmmmmwwt..','.ttwmmkkkkmmwt..','..mwmmmmmmmwwt..',
    '..mwmmkkkmmmwt..','.ttwmmmmmmmwwt..','..mwmmmmmmmwwt..','..mmmmmmmmmmmt..',
    '..mtssssssssst..','..mwwwwwwwwwtt..','...tttttttttt...'
  ],
  chest: [
    '................','...yyyyyyyyyy...','..ywwoooooowwy..','.ywoobbbbbboowy.',
    '.yyooyyyyyyooyy.','.yyboyooooyboyy.','.ooooooyyoooooo.','.kkkkkywwykkkkk.',
    '.yyyyyykkyyyyyy.','.yobbbykkybbboy.','.yoobboyyobbooy.','.yoobbbbbbbbooy.',
    '.oyyyyyyyyyyyyo.','..bbbbbbbbbbbb..'
  ],
  photo: ['................','.llllllllllllll.','.lppppppppppppl.','.lpaaaaaaaawwpl.','.lpaaaaaaaawwpl.','.lpaaawaaaaaapl.','.lpaawwwaaawapl.','.lpawllwwawwwpl.','.lpwllllwwwllpl.','.lppllllaalllpl.','.lppppppppppppl.','.llllllllllllll.'],
  wave: [
    '.........www....','.......wwcccw...','......wcccwwww..','.....wcccu...w..',
    '....wccuu.......','...wwcuun.......','..wwcuuun....w..','..wccuuunn..ww..',
    '.wccuuunnnwwwcc.','wccuuunnnncccuu.','.uuuunnnnuuuunn.','...nnnnnnnnnn...'
  ],
  curve: [
    '..........lllll.','..........lpppl.','.....aaaaalpppl.','....aappaalpppl.',
    '...aap....lllll.','..aap...........','..ap............','..ap............',
    '..ap............','..ap............','lllll...........','lpppl...........',
    'lpppl...........','lpppl...........','lllll...........'
  ],
  block: [
    '.......yy.......','.....yyyyyy.....','...yyyyyyyyyy...','.yyyyyyyyyyyyyy.',
    '.ooyyyyyyyyybbb.','.ooooyyyyybbbbb.','.ooooooybbbbbbb.','.ooooooybbbbbbb.',
    '.ooooooybbbbbbb.','.ooooooybbbbbbb.','.ooooooybbbbbbb.','...ooooybbbbb...',
    '.....ooybbb.....','.......yb.......'
  ],
  drop: ['.......c.......','......ccc......','......ccc......','.....ccccc.....','....ccccccc....','...cccccccuu...','..ccwwcccccuu..','..cwwccccccuu..','..cwwcccccuuu..','..cwccccccuuu..','..cccccccuuuu..','...cccccuuuu...','....cuuuuuu....','......uuu......']
}
export function sprite(key) {
  const rows = sprites[key]
  const paths = Object.entries(palette).map(([ch,color]) => {
    const d = pixels(rows,0,ch)
    return d ? `<path fill="${color}" d="${d}"/>` : ''
  }).join('')
  return `<svg class="pixel ${key}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.max(...rows.map(x=>x.length))} ${rows.length}" aria-hidden="true" shape-rendering="crispEdges">${paths}</svg>`
}

const strokes = {
  palette:'M12 2a10 10 0 1 0 0 20c3 0 3-2 2-3.5-1-1.6.5-3.5 2-3.5h2c6 0 5-13-6-13ZM6.7 12h.2M9 7.5h.2M14.2 6.9h.2M18 10h.2',
  check:'m4 12 5 5 11-11',
  pause:'M8 5v14M16 5v14',
  play:'M6 4l13 8-13 8Z',
  planet:'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM5 12c-7 5-3 7 8 2S25 5 18 7.5',
  right:'M4 12h16m-7-7 7 7-7 7',
  left:'M20 12H4m7 7-7-7 7-7',
  outside:'M5 19 19 5M6 5h13v13',
  up:'m5 11 7-7 7 7M12 4v16',
  star:'m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z',
  fork:'M7 7a2.5 2.5 0 1 0-.01 0M17 7a2.5 2.5 0 1 0-.01 0M12 22a2.5 2.5 0 1 0-.01 0M7 7v2a3 3 0 0 0 3 3h4a3 3 0 0 0 3-3V7M12 12v5',
  search:'M18.5 10.6a7.9 7.9 0 1 1-15.8 0 7.9 7.9 0 0 1 15.8 0ZM16.4 16.4 22 22',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5M4.2 19.8l1.5-1.5M18.3 5.7l1.5-1.5',
  moon:'M20.8 14A9.2 9.2 0 0 1 10 3.2 9.1 9.1 0 1 0 20.8 14Z',
  close:'M5 5l14 14M19 5 5 19',
  menu:'M3 6h18M3 12h18M3 18h18',
  expand:'M3 9V3h6M15 3h6v6M3 15v6h6m6 0h6v-6',
  book:'M12 6v15c-3-2-6-3-10-2V4c4-1 7 0 10 2 3-2 6-3 10-2v15c-4-1-7 0-10 2',
  photo:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 17l5-5 4 4 5-6 4 5M10 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z',
  date:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4',
  clock:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM12 6v6l4 2',
  rss:'M4 4a16 16 0 0 1 16 16M4 11a9 9 0 0 1 9 9M6 19a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z'
}
export function icon(id) {
  const attr = 'class="icon '+id+'" viewBox="0 0 24 24" aria-hidden="true"'
  if(id === 'github') return `<svg ${attr} fill="currentColor"><path d="M12 .6C5.55.6.34 5.82.34 12.26a11.66 11.66 0 0 0 7.97 11.06c.58.1.8-.25.8-.56v-2.18c-3.24.7-3.93-1.37-3.93-1.37-.53-1.35-1.3-1.7-1.3-1.7-1.06-.72.08-.7.08-.7 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.73 1.27 3.4.97.1-.76.4-1.27.74-1.56-2.59-.3-5.31-1.3-5.31-5.77 0-1.27.45-2.31 1.2-3.13-.12-.3-.52-1.48.12-3.09 0 0 .98-.31 3.2 1.2a11.16 11.16 0 0 1 5.83 0c2.23-1.51 3.2-1.2 3.2-1.2.65 1.61.24 2.79.12 3.09a4.5 4.5 0 0 1 1.2 3.13c0 4.49-2.73 5.47-5.33 5.76.42.36.79 1.07.79 2.16v3.19c0 .31.21.67.8.56a11.66 11.66 0 0 0 7.96-11.06C23.66 5.82 18.44.6 12 .6Z"/></svg>`
  return `<svg ${attr} fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${strokes[id]}"/></svg>`
}
