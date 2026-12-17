import {createRequire} from 'node:module'
import { writeFileSync,statSync,readdirSync,mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { book,toc } from '../source/book.mjs'
import { launch } from './browser.mjs'
const browser=await launch()
try {
  // Chromium expands WebP to lossless RGB in PDFs. Encode just the illustrations
  // as print JPEGs and leave screens, charts and certificates at full resolution.
  const sharp=createRequire(import.meta.url)('sharp')
  mkdirSync('.build/art',{recursive:true})
  await Promise.all(readdirSync('dist/assets/art').filter(f=>f.endsWith('.webp')).map(async file=>{
    const src='dist/assets/art/'+file
    const dest='.build/art/'+file.replace('.webp','.jpg')
    await sharp(src).resize({width:1620,withoutEnlargement:true}).jpeg({quality:87,mozjpeg:true}).toFile(dest)
  }))
  writeFileSync('.build/book.html',book().replaceAll(/assets\/art\/([a-z-]+)\.webp/g,'../.build/art/$1.jpg'))
  writeFileSync('.build/toc.json',JSON.stringify(toc,null,2))
  const page=await browser.newPage({viewport:{width:1123,height:794}})
  const errors=[]
  page.on('requestfailed',r=>errors.push(r.url()))
  page.on('pageerror',e=>errors.push(e.message))
  await page.emulateMedia({media:'print',reducedMotion:'reduce'})
  await page.goto(pathToFileURL(resolve('.build/book.html')).href)
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()))})
  const audit=await page.evaluate(()=>[...document.querySelectorAll('.leaf')].map((leaf,i)=>{
    const el=s=>leaf.querySelector(s)
    const r=leaf.getBoundingClientRect()
    const last=el('footer').getBoundingClientRect()
    const elems=[...leaf.querySelectorAll('.book-main *')].filter(e=>e.offsetWidth&&e.offsetHeight&&!e.matches('.book-body,.book-main,.rail,.paired,.gallery,.bio,.skill-list,.table-wrap'))
    const bottom=Math.max(0,...elems.map(e=>e.getBoundingClientRect().bottom))
    const gap=i?Math.floor(last.top-bottom):Math.floor(last.top-el('.mini-panels').getBoundingClientRect().bottom)
    const wide=elems.filter(e=>e.getBoundingClientRect().right>r.right-10||e.getBoundingClientRect().left<r.left+10).map(e=>e.className)
    const collide=elems.filter(e=>e.getBoundingClientRect().bottom>last.top-5).map(e=>e.tagName+'.'+e.className)
    return {page:i+1,gap,wide,collide,images:[...leaf.querySelectorAll('img')].filter(e=>e.offsetWidth>0).length}
  }))
  writeFileSync('.build/audit.json',JSON.stringify(audit,null,2))
  const bad=audit.filter(a=>a.wide.length||a.collide.length||a.gap<5)
  console.log('Space before footer in px',audit.map(a=>a.page+'='+a.gap).join(' '))
  if(errors.length)console.error(errors)
  if(bad.length)console.error('Fix pages',bad.map(a=>a.page))
  if(errors.length||bad.length)process.exitCode=1
  const path='.build/raw.pdf'
  await page.pdf({path,format:'A4',preferCSSPageSize:true,printBackground:true,tagged:true,margin:{top:0,bottom:0,right:0,left:0}})
  console.log('Draft size in MB', (statSync(path).size/1e6).toFixed(2))
} finally { await browser.close() }
