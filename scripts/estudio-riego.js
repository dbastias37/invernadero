import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'

const {outputFiles}=await build({entryPoints:['src/riego/estudio.js'],bundle:true,minify:true,write:false,target:'es2021'})
let fuentes=''
for(const [nombre,familia,peso,estilo] of [
 ['DMSans_400Regular','DM',400,'normal'],['DMSans_700Bold','DM',700,'normal'],
 ['Fraunces_700Bold','Fraunces',700,'normal'],['Fraunces_400Regular_Italic','Fraunces',400,'italic']]){
 const bytes=await readFile('web/fuentes/'+nombre+'.woff2')
 fuentes+='@font-face{font-family:'+familia+';font-weight:'+peso+';font-style:'+estilo+';src:url(data:font/woff2;base64,'+bytes.toString('base64')+') format("woff2")}'
}
const avisos=await Promise.all(['node_modules/three/LICENSE','web/fuentes/dm-sans-LICENSE.txt','web/fuentes/fraunces-LICENSE.txt'].map(p=>readFile(p,'utf8')))
const html=(await readFile('src/riego/estudio.html','utf8')).replace('/*FUENTES*/',()=>fuentes)
 .replace('/*BUNDLE*/',()=>'/* '+avisos.join('\n')+' */\n'+outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
await mkdir('jugar',{recursive:true})
await writeFile('jugar/Invernadero_Riego_3D.html',html)
