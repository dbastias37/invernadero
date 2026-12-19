import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
const {outputFiles}=await build({entryPoints:['tests/cultivo/demo.js'],target:'es2022',bundle:true,write:false,minify:true})
const css=await readFile('src/interfaz/estilo.css','utf8')
const licencia=await readFile('node_modules/three/LICENSE','utf8')
await mkdir('tests/cultivo/dist',{recursive:true})
const html=`<!doctype html><html lang="es-CL"><meta charset="utf-8"><title>Segunda Hoja · Cultivo</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>${css}</style><!-- ${licencia} --><body>
<canvas id="escena" tabindex="0" aria-label="Florería 3D. Arrastra para mirar."></canvas>
<script>${outputFiles[0].text.replace(/<\/script/gi,'<\\/script')}</script></body></html>`
await writeFile('tests/cultivo/dist/Segunda_Hoja_02C.html',html)
