import { readFileSync, writeFileSync } from 'node:fs'
import { home } from '../source/home.mjs'
import { chapters } from '../source/catalog.mjs'
import { reader } from '../source/reader.mjs'
import { comic } from '../source/comic.mjs'

writeFileSync('dist/index.html', home())
for (const c of chapters) writeFileSync('dist/'+c.id+'.html', reader(c))
writeFileSync('dist/comic.html', comic())
const layout = readFileSync('source/book.css','utf8').replace('../.build/art/city.jpg','./art/city.webp')
writeFileSync('dist/assets/pages.css', '/* Generated from source/book.css */\n'+layout)
