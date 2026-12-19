import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
const test=process.argv.includes('--test')
await mkdir('assets/estudio',{recursive:true})
if(test)await mkdir('tests/estudio/tmp',{recursive:true})
const {outputFiles}=await build({entryPoints:['src/estudio/demo.js'],bundle:true,write:false,target:'es2021',minify:!test,define:{__PRUEBAS__:String(test)}})
const extra=await readFile('src/estudio/raices.html','utf8')
const html=(await readFile('src/estudio/demo.html','utf8')).replace('<body>','<body><div id="original" hidden>').replace('<script>/*BUNDLE*/',()=>'</div>'+extra+'<script>/*BUNDLE*/').replace('<nav>','<nav><button onclick="location.hash=&quot;raices&quot;;location.reload()">Catálogo</button>')
const licencia=await readFile('node_modules/three/LICENSE','utf8')
await writeFile((test?'tests/estudio/tmp/Prueba':'assets/estudio/Segunda_Hoja_233')+'.html',html.replace('/*BUNDLE*/',()=> '/* Three.js\n'+licencia+'*/\n'+outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))
