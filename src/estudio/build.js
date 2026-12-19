import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
const test=process.argv.includes('--test')
if(test)await mkdir('tests/estudio/tmp',{recursive:true})
const {outputFiles}=await build({entryPoints:['src/estudio/demo.js'],bundle:true,write:false,target:'es2021',minify:true,define:{__PRUEBAS__:String(test)}})
const html=await readFile('src/estudio/demo.html','utf8')
const licencia=await readFile('node_modules/three/LICENSE','utf8')
await writeFile((test?'tests/estudio/tmp/Prueba':'assets/estudio/Estudio_02B')+'.html',html.replace('/*BUNDLE*/',()=> '/* Three.js\n'+licencia+'*/\n'+outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))
