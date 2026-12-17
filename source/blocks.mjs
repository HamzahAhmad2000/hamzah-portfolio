import {icon, bolt} from './marks.mjs'
export const panel = (title, copy, color = '') => `<div class="note ${color}"><h3>${title}</h3><p>${copy}</p></div>`
export const stack = (...items) => `<div class="rail">${items.join('')}</div>`
export const strip = (...items) => `<div class="strip grid-${items.length}">${items.join('')}</div>`
export const paired = (left,right,type='') => `<div class="paired ${type}">${left}${right}</div>`
export const grid = (...items) => `<div class="grid-two">${items.join('')}</div>`
export const line = (...items) => `<div class="byline">${items.map(v=>`<span>${v}</span>`).join('')}</div>`
export const numbers = (...items) => `<dl class="figures">${items.map(([n,caption])=>`<div><dt>${caption}</dt><dd>${n}</dd></div>`).join('')}</dl>`
export const aside = (title,copy) => `<aside class="marginal">${bolt}<div><h3>${title}</h3><p>${copy}</p></div></aside>`
export const desc = text=>`<p class="standfirst">${text}</p>`
export const onlyBook = html=>`<div class="print-only">${html}</div>`
export const onlySite = html=>`<div class="site-only">${html}</div>`
export const shot = (id,title,caption='',type='')=>{
  const file = id + (id.startsWith('thm-')?'.webp':id.startsWith('arduino-')?'.jpg':'.png')
  const src = 'assets/images/'+file
  const desc = caption.replace(/<[^>]*>/g,'')
  const alt = title + (desc ? '. '+desc : '')
  return `<figure class="capture ${type}" data-id="${id}">
    <a class="photo" aria-label="Enlarge ${title}" href="${src}" data-image>
      <img loading="lazy" src="${src}" alt="${alt.replaceAll('"','&quot;')}">
      <span class="enlarge">${icon('zoom')}</span>
    </a>
    <figcaption><strong>${title}</strong>${caption ? '<span class="sep"> · </span>'+caption : ''}</figcaption>
  </figure>`
}
export const gallery = (type,...shots) => `<div class="gallery ${type} count-${shots.length}">${shots.join('')}</div>`
export const flow = (label, ...items) => `<figure class="diagram"><figcaption>${label}</figcaption>
  <ol class="steps">${items.map(([name, detail])=>`<li><strong>${name}</strong><span>${detail}</span></li>`).join('')}</ol>
</figure>`
export const table = (caption,cols,rows,select=()=>false,cls='') => `<div class="table-wrap ${cls}" tabindex="0" role="region" aria-label="${caption}">
  <table><caption>${caption}</caption><thead><tr>${cols.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead>
  <tbody>${rows.map((r,i)=>`<tr${select(i)?' class="winner"':''}><th scope="row">${r[0]}</th>${r.slice(1).map((v, j)=>`<td data-field="${cols[j+1]}">${v}</td>`).join('')}</tr>`).join('')}</tbody></table>
</div>`
export const points = (...items) => `<ul class="points">${items.map(([name,detail])=>`<li><strong>${name}</strong> ${detail}</li>`).join('')}</ul>`
export const steps = (...items) => `<ol class="sequence">${items.map(([name,copy])=>`<li><h3>${name}</h3><p>${copy}</p></li>`).join('')}</ol>`
export const question = text => `<div class="question"><p>${text}</p></div>`
export const poster = (id,msg) => `<div class="illustrated"><img src="assets/art/${id}.webp" loading="lazy" alt=""><p>${msg}</p></div>`
