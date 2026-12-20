// Las fichas usan la semilla visual. Solo se archivan fotos a pedido del jugador.
import {exigir} from '../logistica/base.js'
import {porClave,etapa} from '../vivero/catalogo.js'
export function observar(e){
 const {vivero:s,campana:a}=e
 if(!a.fisica||!s)return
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

// El rollo conserva las dos tomas más recientes de cada ejemplar.
// Se acota además el tamaño total para dejar espacio a la partida y su copia.
export function fotografiar(e,{lugar,id,jpeg}){
 const p0=e.vivero.plantas[lugar]
 const p=p0?.id===id?p0:p0?.acompanante
 exigir(p&&p.id===id&&e.campana.fisica,'ETAPA','Ese ejemplar ya no está ahí.')
 exigir(jpegValido(jpeg),'FOTO','Acerca un poco la cámara y vuelve a intentarlo.')
 const foto={id,clave:p.clave,semilla:p.semillaVisual,dia:e.campana.dia,etapa:etapa(porClave.get(p.clave),p),
  agua:Math.round(p.agua),aviso:p.avisoCuidados||p.avisoLuz||(p.plaga?'Revisar hojas':''),jpeg}
 const anteriores=(e.album||[]).filter(v=>!mismaPlanta(v,foto))
 const previa=e.album?.findLast(v=>mismaPlanta(v,foto))
 if(previa)anteriores.push(previa)
 e.album=anteriores.concat(foto).slice(-20)
 while(e.album.reduce((s,v)=>s+v.jpeg.length,0)>280000)e.album.shift()
 return 'Foto de '+porClave.get(p.clave).nombre+' · Busca el libro junto al delantal.'
}
export const mismaPlanta=(a,b)=>a.clave===b.clave&&a.id===b.id&&a.semilla===b.semilla
export const jpegValido=s=>typeof s==='string'&&s.length<32000&&s.startsWith('data:image/jpeg;base64,/9j/')&&/^[A-Za-z0-9+/=]+$/.test(s.slice(23))
