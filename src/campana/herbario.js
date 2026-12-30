import {iniciarAlbum,registrarVivero} from '../album/progreso.js'
// Las fichas usan la semilla visual. Solo se archivan fotos a pedido del jugador.
import {efectos} from '../revistas/editoriales.js'
import {exigir} from '../logistica/base.js'
import {porClave,etapa} from '../vivero/catalogo.js'
export function observar(e){
 const {vivero:s,campana:a}=e
 if(!a.fisica||!s)return
 iniciarAlbum(e)
 registrarVivero(e,s)
 for(const sucursal of Object.values(e.red?.reposo||{}))registrarVivero(e,sucursal.vivero)
 const notas=e.herbario??={}
 const anotar=k=>notas[k]??={dia:a.dia,variantes:[]}
 for(const k of Object.keys(s.lotes)){
  const [clave,v]=k.split('-')
  if(!porClave.has(clave))continue
  const r=anotar(clave)
  if(!r.variantes.includes(+v))r.variantes.push(+v)
 }
 for(const raiz of Object.values(s.plantas))for(const p of raiz.acompanante?[raiz,raiz.acompanante]:[raiz]){
  const r=anotar(p.clave)
  r.siembra??=a.dia
  if(p.edad>=2)r.brote??=a.dia
  if(p.edad>=3&&!p.lugar.startsWith('celda-'))r.trasplante??=a.dia
  if(p.edad>=7)r.madura??=a.dia
  if(p.cuidados?.cicatriz)r.alta??=a.dia
  if((r.edad??-1)<p.edad){
   r.edad=p.edad;r.variante=p.variante;r.semilla=p.semillaVisual
  }
 }
 for(const p of s.historialCosecha||[])anotar(p.clave).cosecha??=a.dia
 for(const p of s.ventas){
  const r=anotar(p.clave)
  if(!r.venta)r.venta={dia:a.dia,monto:p.monto}
 }
}

// Las escenas no tienen identidad botánica. Cada una ocupa su propia página.
export const mismaPlanta=(a,b)=>a.clave!=null&&a.clave===b.clave&&a.id===b.id&&a.semilla===b.semilla
export const jpegValido=s=>typeof s==='string'&&s.length<32000&&s.startsWith('data:image/jpeg;base64,/9j/')&&/^[A-Za-z0-9+/=]+$/.test(s.slice(23))
const maxFotos=20,maxCaracteres=280000
const espacio=album=>album.reduce((s,v)=>s+v.jpeg.length,0)
const fotoValida=f=>jpegValido(f?.jpeg)&&
 (f.tipo===undefined||(['escena','conjunto'].includes(f.tipo)&&f.clave===undefined&&f.id===undefined))&&
 (f.cantidad===undefined||f.tipo==='conjunto'&&Number.isSafeInteger(f.cantidad)&&f.cantidad>=2)&&
 (f.apertura===undefined||Number.isFinite(f.apertura)&&f.apertura>0)&&
 (f.exposicion===undefined||Number.isFinite(f.exposicion))&&
 (f.vertical===undefined||f.vertical===true)&&
 (f.salon===undefined||f.tipo==='escena'&&typeof f.salon==='boolean')&&
 (f.efecto===undefined||Number.isInteger(f.efecto)&&!!efectos[f.efecto])&&
 (f.original===undefined||Number.isSafeInteger(f.original)&&f.original>0)
export const albumValido=album=>Array.isArray(album)&&album.length<=maxFotos&&album.every(fotoValida)&&espacio(album)<=maxCaracteres

// En la partida solo se guardan miniaturas. El original es una referencia local.
export function fotografiar(e,{lugar,id,jpeg,tipo,cantidad,apertura,exposicion,original,vertical,efecto,salon}){
 exigir(e.campana.fisica,'ETAPA','La cámara se usa en la florería.')
 const foto={dia:e.campana.dia,jpeg}
 if(tipo!==undefined)foto.tipo=tipo
 if(cantidad!==undefined)foto.cantidad=cantidad
 if(apertura!==undefined)foto.apertura=apertura
 if(exposicion!==undefined)foto.exposicion=exposicion
 if(original!==undefined){
  exigir(!e.album?.some(f=>f.original===original)&&!e.prensa?.publicadas.some(o=>o.original===original),'FOTO','Esa foto ya existe.')
  foto.original=original
 }
 if(vertical||efecto){
  exigir(e.prensa?.camara,'ETAPA','Elige tu primera colaboración en Correo.')
  if(vertical)foto.vertical=true
  if(efecto)foto.efecto=efecto
  if(salon!==undefined)foto.salon=salon
 }
 exigir(fotoValida(foto),'FOTO','No se pudo guardar la foto. Vuelve a intentarlo.')
 let titulo=tipo==='conjunto'?'Foto de conjunto':'Foto de la escena'
 if(tipo===undefined){
  const raiz=e.vivero.plantas[lugar]
  const p=raiz?.id===id?raiz:raiz?.acompanante
  exigir(p&&p.id===id,'ETAPA','Ese ejemplar ya no está ahí.')
  const ficha=porClave.get(p.clave)
  Object.assign(foto,{id,clave:p.clave,semilla:p.semillaVisual,etapa:etapa(ficha,p),
   agua:Math.round(p.agua),aviso:p.avisoCuidados||p.avisoLuz||(p.plaga?'Revisar hojas':'')})
  if(vertical)foto.variante=p.variante
  titulo='Foto de '+ficha.nombre
 }
 // Solo se comparan las dos tomas más recientes del mismo ejemplar.
 const previa=e.album?.findLast(v=>mismaPlanta(v,foto))
 const anteriores=(e.album||[]).filter(v=>v===previa||!mismaPlanta(v,foto))
 e.album=anteriores.concat(foto).slice(-maxFotos)
 while(espacio(e.album)>maxCaracteres)e.album.shift()
 return titulo+' · Álbum · B.'
}
