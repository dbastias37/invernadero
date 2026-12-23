// Los originales WebP se conservan para el estudio y las herramientas de edición.
// El juego distribuye un único HTML. Guardamos la transcodificación entre builds.
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile,rename} from 'node:fs/promises'
import sharp from 'sharp'

const carpeta='node_modules/.cache/invernadero'
async function comprimir(ruta){
 const original=await readFile(ruta)
 const sobres=ruta.endsWith('estampas.json')
 const formato={quality:sobres?52:35,effort:5,chromaSubsampling:'4:2:0'}
 const id=createHash('sha256').update(original).update(JSON.stringify([formato,sharp.versions])).digest('hex')
 const archivo=carpeta+'/'+id+'.json'
 try{return await readFile(archivo,'utf8')}catch(e){if(e.code!=='ENOENT')throw e}
 const album=JSON.parse(original)
 const tareas=[]
 for(const [clave,valor] of Object.entries(album)){
  if(sobres)valor.forEach((_,i)=>tareas.push([valor,i]))
  else tareas.push([album,clave])
 }
 async function transformar(){
  while(tareas.length){
   const [lista,clave]=tareas.pop()
   const pixels=sharp(Buffer.from(lista[clave].replace(/^data:image\/webp;base64,/,''),'base64'))
   lista[clave]='data:image/avif;base64,'+(await pixels.avif(formato).toBuffer()).toString('base64')
  }
 }
 await Promise.all(Array.from({length:4},transformar))
 const resultado=JSON.stringify(album)
 await mkdir(carpeta,{recursive:true})
 const temporal=archivo+'.'+process.pid
 await writeFile(temporal,resultado)
 await rename(temporal,archivo)
 return resultado
}
export const laminas={name:'laminas',setup(b){
 b.onLoad({filter:/[\\/](estudio[\\/]estampas|plantipedia[\\/]fotos)\.json$/},async({path})=>
  ({contents:await comprimir(path),loader:'json'}))
}}
