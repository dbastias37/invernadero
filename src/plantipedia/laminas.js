import fotos from '../../assets/plantipedia/fotos.json' with {type:'json'}
export {default as creditos} from '../../assets/plantipedia/creditos.json' with {type:'json'}

// El HTML contiene las fotos comprimidas. Decodificar solo la página visible
// evita cargar cientos de texturas en la escena 3D o en la memoria del visor.
export function album(alCargar){
 const cache=new Map()
 let pendiente=false
 function aviso(){
  if(pendiente)return
  pendiente=true
  requestAnimationFrame(()=>{pendiente=false;alCargar()})
 }
 return clave=>{
  let img=cache.get(clave)
  if(img)cache.delete(clave)
  else{
   img=new Image()
   img.decoding='async'
   img.onload=aviso
   img.src=fotos[clave].startsWith('data:')?fotos[clave]:'data:image/webp;base64,'+fotos[clave]
  }
  cache.set(clave,img)
  if(cache.size>18)cache.delete(cache.keys().next().value)
  return img.complete&&img.naturalWidth?img:null
 }
}
