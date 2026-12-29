import {idiomaInicial} from './src/idioma/arranque.js'
import {gzipSync} from 'node:zlib'
import {alfabeto,codificar,decodificar} from './scripts/base85.js'
import {build} from 'esbuild'
import {crearCarga} from './src/menu/carga.js'
import {laminas} from './scripts/comprimir-laminas.js'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
const beta=process.argv.includes('--beta')
const test=process.argv.includes('--test')
const taller=process.argv.includes('--taller')
if(test&&taller)throw new Error('El Taller solo admite la compilación de producción.')
const leer=ruta=>readFile(ruta,'utf8')
const {outputFiles}=await build({plugins:[laminas],entryPoints:['src/inicio.js'],bundle:true,target:'es2021',
  minify:true,write:false,loader:{'.mp3':'binary','.webp':'dataurl','.woff2':'dataurl','.css':'text'},define:{__BETA__:String(beta),__TEST__:String(test),__DEMO__:String(beta||!test||process.argv.includes('--demo'))}})
const license=await leer('node_modules/three/LICENSE')+'\n'+await leer('web/fuentes/fraunces-LICENSE.txt')+'\n'+await leer('web/fuentes/dm-sans-LICENSE.txt')+'\n'+await leer('web/fuentes/InvernaderoSC-OFL.txt')+'\n'+await leer('web/fuentes/InvernaderoJP-OFL.txt')+'\n'+await leer('assets/revistas/OFL.txt')+'\n'+await leer('assets/amiga/CREDITOS.md')
const {documento}=await import('./src/estudio/build.js')
const banco=gzipSync(await documento(true),{level:9,memLevel:9}).toString('base64')
// Una sola página sin red. Comprimir también el código y los recursos del juego.
const comprimido=gzipSync(outputFiles[0].contents,{level:9})
const programa=codificar(comprimido)
if(!comprimido.equals(decodificar(programa,alfabeto,comprimido.length)))throw Error('Programa incompleto')
const html=`<!doctype html><html lang="es-CL"><meta charset=utf-8><title>Invernadero</title>
<meta name="invernadero-guardado" content="invernadero.campana.v1">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<style>body{margin:0;background:#163b32;color:#f4efe3;font:18px Arial,sans-serif}canvas{width:100%;height:100%;display:block;outline:none;touch-action:none}${await leer('src/menu/carga.css')}</style>
<!-- ${license} --><body>${await leer('src/menu/carga.html')}<canvas tabindex="0" aria-label="Invernadero"></canvas>
<script>
const idiomaCarga=(${idiomaInicial})(),en=idiomaCarga==='en',zh=idiomaCarga==='zh-CN',ja=idiomaCarga==='ja',fr=idiomaCarga==='fr'
if(idiomaCarga!=='es')document.documentElement.lang=idiomaCarga
const precarga=(${crearCarga})(document.getElementById('germinando'))
precarga.abrir(ja?'花屋を開いています':fr?'Ouverture de la boutique':zh?'正在打开花店':en?'Opening the flower shop':'Abriendo la florería',ja?'ゲームファイルを読み込んでいます…':fr?'Lecture des fichiers du jeu…':zh?'正在读取游戏文件…':en?'Reading game files…':'Leyendo los archivos del juego…')
</script>
<script type="text/plain" id="bancoHTML">${banco}</script>
<script>
(async function iniciar(){
 await precarga.pintar()
 const datos='${programa}',partes=[],paso=1250000
 for(let i=0;i<datos.length;i+=paso){
  const trozo=datos.slice(i,i+paso)
  partes.push((${decodificar})(trozo,'${alfabeto}',${comprimido.length}-i/5*4))
  precarga.avance(10*(i+trozo.length)/datos.length)
  if(i+paso<datos.length)await new Promise(resolve=>setTimeout(resolve,0))
 }
 const flujo=new Blob(partes).stream().pipeThrough(new DecompressionStream('gzip'))
 const juego=document.createElement('script')
 juego.textContent=await new Response(flujo).text()
 precarga.avance(15)
 await precarga.pintar()
 document.body.appendChild(juego)
 juego.remove()
})().catch(precarga.error)
</script></body></html>`
await mkdir('dist',{recursive:true})
if(beta){
  await writeFile(test?'dist/beta-test.html':'dist/beta.html',html)
}else if(test){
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
