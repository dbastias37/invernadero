import {leerOriginal} from '../campana/originales.js'
import {componer} from './portada.js'
import {prepararTipos} from './tipos.js'
import {revistas} from './editoriales.js'

// El correo conserva solo un original decodificado y dos páginas de miniaturas.
// Los encargos tardíos de otra vista nunca redibujan una partida distinta.
export function archivo(refrescar){
 const miniaturas=new Map()
 let actual,dialogo
 function mini(f,edicion=false,partida){
  const k=edicion?f.id:f.original
  let ficha=miniaturas.get(k)
  if(!ficha){
   if(miniaturas.size>=10)miniaturas.delete(miniaturas.keys().next().value)
   ficha={}
   miniaturas.set(k,ficha)
   revelarMini().catch(()=>{})
  }
  return ficha.imagen
  async function revelarMini(){
   // Si la miniatura ya no viaja en el respaldo, buscar el original local.
   const blob=!f.jpeg&&edicion&&await leerOriginal(partida,f.original)
   if(!blob&&!f.jpeg)return
   const url=blob&&URL.createObjectURL(blob)
   try{
    const i=new Image()
    i.src=url||f.jpeg
    await Promise.all([i.decode(),edicion&&prepararTipos()])
    if(miniaturas.get(k)!==ficha)return
    ficha.imagen=edicion?componer(f,i,324):i
    refrescar()
   }finally{if(url)URL.revokeObjectURL(url)}
  }
 }
 async function cargar(v,partida,f,o){
  const [blob,listas]=await Promise.all([leerOriginal(partida,f.original),prepararTipos()])
  if(actual!==v)return
  const url=blob&&URL.createObjectURL(blob)
  try{
   if(!url&&!f.jpeg)throw Error()
   const i=new Image()
   i.src=url||f.jpeg
   await i.decode()
   if(actual!==v)return
   v.hd=!!url&&i.naturalWidth>=960
   v.foto=i
   v.portada=componer(o,i,v.hd?i.naturalWidth:360)
   v.listas=listas
  }catch{v.error=true}
  finally{if(url)URL.revokeObjectURL(url)}
  if(actual===v)refrescar()
 }
 function ver(partida,f,o){
  const k=[partida,o.id,f.original,o.tienda].join('/')
  if(actual?.k!==k){
   actual={k}
   cargar(actual,partida,f,o)
  }
  return actual
 }
 function ampliar(o,v){
  if(!v.portada||dialogo)return
  const d=dialogo=document.createElement('dialog')
  d.id='pruebaPortada'
  d.setAttribute('aria-label','Portada de '+revistas.get(o.revista).nombre)
  d.innerHTML=`<style>
   #pruebaPortada{box-sizing:border-box;width:100vw;height:100dvh;max-width:100vw;max-height:100dvh;border:0;padding:12px;overflow:hidden;background:#081715f5;color:#fff;font:15px DMInvernadero,Arial,sans-serif}
   #pruebaPortada[open]{display:flex;flex-direction:column;align-items:center;gap:12px}
   #pruebaPortada::backdrop{background:#071311}
   #pruebaPortada div{flex:1;min-height:0;width:100%;display:grid;place-items:center;overflow:auto}
   #pruebaPortada canvas{display:block;box-shadow:0 5px 25px #0006;height:min(calc(100dvh - 86px),124vw);width:auto;cursor:zoom-in;touch-action:pan-y pan-x}
   #pruebaPortada canvas.escala{width:auto;height:auto;cursor:zoom-out}
   #pruebaPortada footer{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}
   #pruebaPortada button{padding:10px 15px;border:1px solid #ffffff55;background:#203b34;color:inherit;border-radius:5px;font:inherit;cursor:pointer}
   #pruebaPortada button:hover{background:#345c50}
   @media(max-width:560px){#pruebaPortada span{display:none}}
   </style><div></div><footer><span></span><button>Ampliar</button><button autofocus>Cerrar</button></footer>`
  const lienzo=v.portada
  d.querySelector('div').append(lienzo)
  d.querySelector('span').textContent=v.hd?lienzo.width+' × '+lienzo.height+' px':'Copia portátil'
  const [zoom,cerrar]=d.querySelectorAll('button')
  lente(false)
  function lente(grande){
   lienzo.classList.toggle('escala',grande)
   zoom.textContent=grande?'Ajustar':'Ampliar'
  }
  zoom.onclick=lienzo.onclick=()=>lente(!lienzo.classList.contains('escala'))
  cerrar.onclick=()=>d.close()
  d.onclose=()=>{lienzo.onclick=null;d.remove();dialogo=null}
  document.body.append(d);d.showModal()
 }
 function descargar(o,v){
  const a=document.createElement('a')
  a.download=revistas.get(o.revista).nombre.replaceAll(' ','-')+'-'+o.numero+'.jpg'
  a.href=v.portada.toDataURL('image/jpeg',.97)
  a.click()
 }
 function limpiar(){
  dialogo?.close();actual=null;miniaturas.clear()
 }
 return {mini,ver,ampliar,descargar,limpiar,soltar(){actual=null}}
}
