import {gzipSync} from 'node:zlib'
import { build } from 'esbuild'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
const {outputFiles} = await build({entryPoints:['src/game.js'], bundle:true, target:'es2021',
  loader:{".css":"text"},minify:true, write:false, define:{__TEST__:String(process.argv.includes('--test'))}})
const license=await readFile('node_modules/three/LICENSE','utf-8')
// Evita duplicar las ilustraciones de los 270 modelos de imprenta.
const {documento}=await import('./src/estudio/build.js')
const banco=gzipSync(await documento(true),{level:9}).toString('base64')
const fotos=JSON.parse(await readFile('assets/estudio/fotos.json','utf8'))
const miniaturas=Object.fromEntries(Object.entries(fotos).filter(([k])=>k.startsWith('planta.')).map(([k,foto])=>[k.slice(7),foto]))
const html = `<!doctype html><html lang="es-CL"><meta charset=utf-8><title>Segunda Hoja · Invernadero</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{margin:0;background:#213B48;color:#f4efe3;font:18px Arial,sans-serif}canvas{width:100%;height:100%;display:block;outline:none;touch-action:none}</style>
<!-- ${license} --><body${process.argv.includes('--mostrador')?' data-mostrador':''}><canvas tabindex="0" aria-label="Florería Segunda Hoja"></canvas>
<script type="application/json" id="laminasBarrio">${JSON.stringify(miniaturas)}</script>
<script type="text/plain" id="bancoHTML">${banco}</script>
<script>${outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}</script></body></html>`
await mkdir('dist',{recursive:true})
await writeFile('dist/'+(process.argv.includes('--test')?'test':'Invernadero')+'.html',html)
