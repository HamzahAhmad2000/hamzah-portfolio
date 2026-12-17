import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
const { chromium }=createRequire(import.meta.url)('playwright-core')
export const url = name => pathToFileURL(resolve('dist',name+'.html')).href
export function launch(){
  mkdirSync('.build',{recursive:true})
  return chromium.launch({ executablePath:process.env.CHROME_PATH || undefined, args:['--font-render-hinting=none'] })
}

