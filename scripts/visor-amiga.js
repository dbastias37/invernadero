import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
const {outputFiles}=await build({entryPoints:['src/amiga/visor.js'],bundle:true,minify:true,write:false,target:'es2021'})
const html=await readFile('src/amiga/visor.html','utf8'),licencia=await readFile('node_modules/three/LICENSE','utf8')
await mkdir('dist',{recursive:true})
await writeFile('dist/Amiga_2.0.html',html.replace('/*BUNDLE*/',()=>'/* '+licencia+' */\n'+outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))
