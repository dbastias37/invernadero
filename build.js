import { build } from 'esbuild'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
const {outputFiles} = await build({entryPoints:['src/game.js'], bundle:true, target:'es2021',
  minify:true, write:false, define:{__TEST__:String(process.argv.includes('--test'))}})
const license=await readFile('node_modules/three/LICENSE','utf-8')
// Empaquetar el visor como documento inerte. Reservar una marca para el cierre
// del script sin alterar el código compilado del visor.
await import('./src/estudio/build.js')
const nombre=process.argv.includes('--test')?'tests/estudio/tmp/Prueba':'assets/estudio/Segunda_Hoja_233'
const banco=(await readFile(nombre+'.html','utf8')).replaceAll('</script','<~sh~/script')
const html = `<!doctype html><html lang="es-CL"><meta charset=utf-8><title>Segunda Hoja · Invernadero</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{margin:0;background:#213B48;color:#f4efe3;font:18px Arial,sans-serif}canvas{width:100%;height:100%;display:block;outline:none;touch-action:none}</style>
<!-- ${license} --><body><canvas tabindex="0" aria-label="Florería Segunda Hoja"></canvas>
<script type="text/plain" id="bancoHTML">${banco}</script>
<script>${outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}</script></body></html>`
await mkdir('dist',{recursive:true})
await writeFile('dist/'+(process.argv.includes('--test')?'test':'Invernadero')+'.html',html)
