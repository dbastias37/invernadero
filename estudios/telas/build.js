// Genera una copia autónoma con un mapa de módulos. La escena no necesita
// servidor, npm en el equipo del usuario, acceso a archivos locales ni una CDN.
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {posix as ruta} from 'node:path'
const leer=p=>readFileSync(p,'utf8')
const uri=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64')
const tres='node_modules/three/'
const imports={
 'three-core':uri(leer(tres+'build/three.core.min.js')),
 three:uri(leer(tres+'build/three.module.min.js').replaceAll('./three.core.min.js','three-core')),
 'three/addons/geometries/RoundedBoxGeometry.js':uri(leer(tres+'examples/jsm/geometries/RoundedBoxGeometry.js'))
}
// Reutilizar solo el molde, esqueleto y deformación del editor v1. Si la
// interfaz del editor cambia, detener el build antes de publicar HTML obsoleto.
const dir='estudios/telas/'
for(const nombre of ['Maniqui','Jardinera']){
 const editor=leer('assets/estudio/'+nombre+'.html')
 const clave=nombre.toLowerCase(),formato='invernadero.'+clave+'.v1'
 const inicio=editor.indexOf('const {min,max,sqrt,abs,sin,cos,PI')
 const fin=editor.indexOf('// Proyección ortográfica',inicio)
 if(inicio<0||fin<0||!editor.includes(formato))throw Error('Revisar adaptador de '+nombre)
 const anatomia=editor.slice(inicio,fin)
 for(const prefijo of ['function measure(','function sculpt(','function deform(','function posture(']){
  if(!anatomia.includes(prefijo))throw Error('Falta '+prefijo+' en '+nombre)
 }
 const config='const formato='+JSON.stringify(formato)+',esJardinera='+(nombre==='Jardinera')+';\n'
 imports[clave]=uri(config+anatomia+'\n'+leer(dir+'maniqui.js'))
}
// El grafo del visor solo usa imports y reexportaciones estáticas con from.
function incluir(archivo){
 if(Object.hasOwn(imports,archivo))return
 imports[archivo]=''
 const js=leer(archivo).replace(/\bfrom\s*(['"])(\.\.?\/[^'"]+\.js)\1/g,(_,comilla,r)=>{
  const clave=ruta.join(ruta.dirname(archivo),r)
  incluir(clave)
  return 'from '+JSON.stringify(clave)
 })
 imports[archivo]=uri(js)
}
incluir(dir+'visor.js')
let html=leer(dir+'visor.html').replace('/*modulos*/',()=>JSON.stringify({imports}))
for(const fuente of ['DMSans_400Regular','DMSans_700Bold','Fraunces_700Bold']){
 const datos=readFileSync('web/fuentes/'+fuente+'.woff2').toString('base64')
 html=html.replace(fuente,'data:font/woff2;base64,'+datos)
}
for(const p of [tres+'LICENSE','web/fuentes/fraunces-LICENSE.txt','web/fuentes/dm-sans-LICENSE.txt']){
 html+='\n<!-- '+leer(p).replaceAll('--','- -')+' -->'
}
mkdirSync('dist',{recursive:true})
writeFileSync('dist/Invernadero_Taller_de_Telas.html',html)
