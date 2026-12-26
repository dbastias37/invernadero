// node scripts/estudio-llenado.js [destino.html]
import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {dirname} from 'node:path'
const destino=process.argv[2]||'dist/Invernadero_Llenado_3D.html'
const leer=ruta=>readFile(ruta,'utf8')
const {outputFiles}=await build({
 entryPoints:['src/jardineras/estudio.js'],bundle:true,write:false,target:'es2021',minify:true,
 define:{__TEST__:'false',__DEMO__:'false',__PRUEBAS__:'false'},
 plugins:[{name:'sin-laminas',setup(b){
  b.onLoad({filter:/estampas\.json$/},()=>({contents:'{}',loader:'json'}))
 }}]
})
const estilos=await leer('src/jardineras/estudio.css'),fuentes=[]
for(const [familia,archivo,peso] of [['DM','DMSans_400Regular',400],['DM','DMSans_700Bold',700],['Fraunces','Fraunces_700Bold',700]]){
 const fuente=await readFile('web/fuentes/'+archivo+'.woff2')
 fuentes.push([familia,peso,fuente.toString('base64')])
}
const licencias=await Promise.all(['node_modules/three/LICENSE','web/fuentes/dm-sans-LICENSE.txt','web/fuentes/fraunces-LICENSE.txt'].map(leer))
// El búfer local también funciona en visores que restringen las URL data: de CSS.
const script=`for(const [familia,peso,datos] of ${JSON.stringify(fuentes)}){
 const bytes=Uint8Array.from(atob(datos),x=>x.charCodeAt(0))
 for(const nombre of [familia,familia==='DM'?'Arial':'Georgia'])
  document.fonts.add(new FontFace(nombre,bytes,{weight:String(peso)}))
}
${outputFiles[0].text}`
const pagina=(await leer('src/jardineras/estudio.html')).replace('/*CSS*/',()=>estilos).replace('/*JS*/',()=>script.replace(/<\/script/gi,'<\\/script'))
await mkdir(dirname(destino),{recursive:true})
await writeFile(destino,pagina+'\n<!-- '+licencias.join('\n')+' -->')
