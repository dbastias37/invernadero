// node scripts/estudio-poda.js [destino.html]
import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {dirname} from 'node:path'
const archivo=process.argv[2]||'dist/Invernadero_Poda_2.0.html'
const leer=ruta=>readFile(ruta,'utf8')
const {outputFiles}=await build({
 entryPoints:['src/poda/estudio.js'],bundle:true,write:false,target:'es2021',minify:true,
 define:{__TEST__:'false',__DEMO__:'false',__PRUEBAS__:'false'},
 plugins:[{name:'sin-laminas',setup(b){
  b.onLoad({filter:/estampas\.json$/},()=>({contents:'{}',loader:'json'}))
 }}]
})
let estilos=await leer('src/poda/estudio.css')
for(const [familia,archivo,peso] of [['DM','DMSans_400Regular',400],['DM','DMSans_700Bold',700],['Fraunces','Fraunces_700Bold',700]]){
 const fuente=await readFile('web/fuentes/'+archivo+'.woff2')
 estilos+='@font-face{font-family:'+familia+';font-weight:'+peso+';src:url(data:font/woff2;base64,'+fuente.toString('base64')+') format("woff2")}'
}
const licencia=await Promise.all(['node_modules/three/LICENSE','web/fuentes/dm-sans-LICENSE.txt','web/fuentes/fraunces-LICENSE.txt'].map(leer))
const pagina=(await leer('src/poda/estudio.html')).replace('/*CSS*/',()=>estilos).replace('/*JS*/',()=>outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
await mkdir(dirname(archivo),{recursive:true})
await writeFile(archivo,pagina+'\n<!-- '+licencia.join('\n')+' -->')
