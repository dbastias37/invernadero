import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
const {outputFiles}=await build({entryPoints:['src/amiga/visor.js'],bundle:true,minify:true,write:false,target:'es2021'})
const html=await readFile('src/amiga/visor.html','utf8')
const fuentes=[['DM',400,'DMSans_400Regular'],['DM',700,'DMSans_700Bold'],['Fraunces',700,'Fraunces_700Bold']]
const tipos=await Promise.all(fuentes.map(async ([familia,peso,nombre])=>{
 const bytes=await readFile('web/fuentes/'+nombre+'.woff2')
 return `{const f=new FontFace('${familia}',Uint8Array.from(atob('${bytes.toString('base64')}'),c=>c.charCodeAt(0)),{weight:'${peso}'})
 document.fonts.add(f);f.load().catch(()=>document.fonts.delete(f))}`
}))
const avisos=await Promise.all(['node_modules/three/LICENSE','web/fuentes/dm-sans-LICENSE.txt','web/fuentes/fraunces-LICENSE.txt','assets/amiga/CREDITOS.md'].map(p=>readFile(p,'utf8')))
const pagina=html.replace('<!--TIPOS-->',()=>'<script>'+tipos.join('\n')+'</script>').replace('/*BUNDLE*/',()=>'/* '+avisos.join('\n')+' */\n'+outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
await mkdir('dist',{recursive:true})
for(const carpeta of ['dist','jugar'])await writeFile(carpeta+'/Amiga_3.0.html',pagina)
