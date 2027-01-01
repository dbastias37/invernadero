import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
const leer=r=>readFile(r,'utf8')
// El estudio está en español y no usa los diccionarios de la campaña.
const local={name:'es',setup(b){
 b.onLoad({filter:/idioma[\\/]texto\.js$/},()=>({contents:"export const idioma=()=>'es', traducir=s=>s, alCambiar=()=>{}",loader:'js'}))
}}
const {outputFiles}=await build({plugins:[local],entryPoints:['estudios/brisa/visor.js'],bundle:true,write:false,minify:true,target:'es2021',define:{__TEST__:'false',__DEMO__:'false'}})
let html=await leer('estudios/brisa/visor.html')
for(const fuente of ['DMSans_400Regular','DMSans_700Bold','Fraunces_700Bold']){
 const datos=await readFile('web/fuentes/'+fuente+'.woff2')
 html=html.replace(fuente,()=> 'data:font/woff2;base64,'+datos.toString('base64'))
}
let licencias=''
for(const ruta of ['node_modules/three/LICENSE','web/fuentes/fraunces-LICENSE.txt','web/fuentes/dm-sans-LICENSE.txt'])licencias+=await leer(ruta)+'\n'
await mkdir('dist',{recursive:true})
await writeFile('dist/Invernadero_Brisas_2.0.html',html.replace('/*visor*/',()=>outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))+'<!-- '+licencias+' -->')
