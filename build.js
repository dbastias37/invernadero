import {gzipSync} from 'node:zlib'
import {build} from 'esbuild'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
const test=process.argv.includes('--test')
const taller=process.argv.includes('--taller')
if(test&&taller)throw new Error('El Taller solo admite la compilación de producción.')
const leer=ruta=>readFile(ruta,'utf8')
const {outputFiles}=await build({entryPoints:['src/game.js'],bundle:true,target:'es2021',
  minify:true,write:false,loader:{'.webp':'dataurl','.css':'text'},define:{__TEST__:String(test)}})
const license=await leer('node_modules/three/LICENSE')
const {documento}=await import('./src/estudio/build.js')
const banco=gzipSync(await documento(true),{level:9}).toString('base64')
const html=`<!doctype html><html lang="es-CL"><meta charset=utf-8><title>Segunda Hoja · Invernadero</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{margin:0;background:#163b32;color:#f4efe3;font:18px Arial,sans-serif}canvas{width:100%;height:100%;display:block;outline:none;touch-action:none}${await leer('src/menu/carga.css')}</style>
<!-- ${license} --><body>${await leer('src/menu/carga.html')}<canvas tabindex="0" aria-label="Florería Segunda Hoja"></canvas>
<script type="text/plain" id="bancoHTML">${banco}</script>
<script>${outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}</script></body></html>`
await mkdir('dist',{recursive:true})
if(test){
  await writeFile('dist/test.html',html)
}else{
  // El Taller importa dist/ desde el ZIP de GitHub. Se conserva el enlace
  // anterior al HTML y la ruta local que usan las pruebas del navegador.
  await mkdir('jugar',{recursive:true})
  const archivo=Buffer.from(html)
  for(const ruta of ['dist/Invernadero.html','jugar/Invernadero.html','dist/index.html'])
    await writeFile(ruta,archivo)
  if(taller){
    const {paqueteTaller}=await import('./scripts/taller.js')
    await mkdir('exportar',{recursive:true})
    await writeFile('exportar/Invernadero.zip',paqueteTaller(archivo))
    console.log('Abre exportar/Invernadero.zip en Taller de Juegos. Entrada: index.html')
  }
}
