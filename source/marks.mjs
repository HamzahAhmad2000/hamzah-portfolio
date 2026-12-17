const drawings = {
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  menu: '<path d="M2 6h20M2 12h20M2 18h20"/>',
  x: '<path d="m5 5 14 14M19 5 5 19"/>',
  book: '<path d="M2 4c3-1 7-.5 10 2 3-2.5 7-3 10-2v15c-3-1-7-.5-10 1.5C9 18.5 5 18 2 19ZM12 6v14"/>',
  mail: '<rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="M3 6l9 7 9-7"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="1"/><path d="M6 15H3V3h12v3"/>',
  check: '<path d="m3 12 6 6L21 5"/>',
  paper: '<path d="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h5"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>',
  grid: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
  zoom: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6M10 7v6"/>',
  fit: '<path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5"/>',
  phone: '<path d="m4 3 4-.4 2 5.3-2.3 2.4c1.2 2.7 3.6 5 6.2 6.1l2.4-2.3 5 1.8-.1 4.2C11.8 25.7-1 10.7 4 3Z"/>',
  linkedin: '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M3.5 1.8h17a1.7 1.7 0 0 1 1.7 1.7v17a1.7 1.7 0 0 1-1.7 1.7h-17a1.7 1.7 0 0 1-1.7-1.7v-17a1.7 1.7 0 0 1 1.7-1.7ZM6.8 8.3a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 1 0 0 3.6Zm-1.5 1.4H8.4v9.6H5.3Zm5 0h3v1.4c.6-1 1.6-1.7 3.1-1.7 3.2 0 3.6 2.3 3.6 4.8v5.1h-3v-4.5c0-1.1 0-2.6-1.7-2.6-1.7 0-1.9 1.3-1.9 2.6v4.5h-3.1Z"/>',
  github: '<path fill="currentColor" stroke="none" d="M12 .8a11.4 11.4 0 0 0-3.6 22.2c.57.1.78-.25.78-.55v-2.18c-3.19.7-3.86-1.36-3.86-1.36-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.02 1.75 2.68 1.24 3.33.95.1-.74.4-1.25.72-1.54-2.54-.28-5.21-1.27-5.21-5.65 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.45.12-3.03 0 0 .97-.31 3.16 1.18a11 11 0 0 1 5.76 0c2.19-1.49 3.15-1.18 3.15-1.18.63 1.58.23 2.74.11 3.03a4.48 4.48 0 0 1 1.19 3.09c0 4.39-2.68 5.36-5.23 5.65.41.35.78 1.05.78 2.12v3.18c0 .3.2.66.8.55A11.4 11.4 0 0 0 12 .8Z"/>',
  left: '<path d="m15 5-7 7 7 7"/>', right: '<path d="m9 5 7 7-7 7"/>',
  play: '<path d="M6 4v16l13-8Z" fill="currentColor"/>',
  motion: '<path d="M2 6h11M6 12h14M2 18h7"/>',
}
export const icon = id => `<svg class="icon icon-${id}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[id]}</svg>`

export const bolt = `<svg class="bolt" aria-hidden="true" viewBox="0 0 50 70"><path d="m27 4 19-2-20 25 16-2L4 68 17 35 3 38Z" fill="currentColor" stroke="#141312" stroke-linejoin="round" stroke-width="4"/></svg>`
export const spark = `<svg class="spark" aria-hidden="true" viewBox="0 0 48 50"><path d="M24 2C24 19 29 24 46 25 29 26 24 30 24 48 23 30 19 26 2 25 19 24 23 19 24 2Z" fill="currentColor" stroke="#121212" stroke-width="3.5" stroke-linejoin="round"/></svg>`
export const streak = `<svg class="streak" preserveAspectRatio="none" viewBox="0 0 200 30" aria-hidden="true"><path d="M2 9 195 4 92 9 194 8 199 13 48 23 105 20 6 26 61 18 0 18 25 12Z" fill="currentColor"/></svg>`
export const shouts = `<svg class="shouts" viewBox="0 0 62 47" aria-hidden="true"><path fill="currentColor" d="m19 26 5-26 9 2-10 24ZM31 31 50 6l7 7-24 20ZM38 38l24-8-1 10-23 1Z"/></svg>`
export const badge = `<div class="edition-stamp" aria-hidden="true"><span>Issue <b>01</b></span><svg class="barcode" aria-hidden="true" viewBox="0 0 62 25" preserveAspectRatio="none"><path stroke="currentColor" stroke-width="2" d="M1 0v25M5 0v25M14 0v25M17 0v25M21 0v25M33 0v25M36 0v25M40 0v25M49 0v25M58 0v25M61 0v25"/><path stroke="currentColor" d="M8 0v25M11 0v25M26 0v25M30 0v25M43 0v25M46 0v25M52 0v25M54 0v25"/></svg><small>Fall 2027</small></div>`
export const wordmark = `<h1 class="mast" aria-label="Hamzah Ahmad"><span>Hamzah</span> <span>Ahmad</span></h1>`
export const logo = `<span class="logo" aria-hidden="true">HA<span>!</span></span>`
export const speech = `<div class="speech">Hello, world!<svg aria-hidden="true" viewBox="0 0 50 32"><path d="M3 1 Q12 18 43 26 Q27 12 28 0" fill="var(--white)" stroke="var(--ink)" stroke-width="3.2" stroke-linecap="round"/></svg></div>`
export const swish = `<svg class="swish" viewBox="0 0 225 23" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5 224 1 46 10 221 9 0 14ZM0 21l183-5L0 18Z" fill="currentColor"/></svg>`
