import {semillero} from './semillero.js'
import * as T from 'three'
import {sacoFlexible} from '../sacos.js'
import {mano20} from '../qx/manos.js'
import {papel20} from '../qx/poses20.js'
import {limpiar,v} from '../estudio/malla.js'
import {miniatura,envase} from '../vivero/escena.js'
import {porClave} from '../vivero/catalogo.js'
import {pasosMarco} from './medio.js'

const cajita=(g,color,x,y,z,w,h,d)=>{
 const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}))
 o.position.set(x,y,z);g.add(o);o.castShadow=o.receiveShadow=true
 return o
}
export function evitarRayos(g){
 g.traverse(o=>{if(o.isMesh)o.raycast=()=>{}})
}
function sustituir(o){
 const original=o.node.children.filter(x=>x!==o.shade&&x.isMesh)
 const grupo=new T.Group()
 return {grupo,activar(){for(const x of original)x.removeFromParent();o.node.add(grupo)},
  reponer(){grupo.removeFromParent();for(const x of original)o.node.add(x)}}
}
export function construirCajon(o){
 const copia=sustituir(o),g=copia.grupo
 const partes=Array.from({length:pasosMarco.length+1},()=>new T.Group())
 function poner(n,...args){return cajita(partes[n],...args)}
 // Plano a tamaño real, primer tablón, esquinas, segunda hilera y drenaje.
 poner(0,0xdbc49c,0,.011,0,1.19,.018,.79)
 for(let j=0;j<4;j++)poner(0,0x42645a,-.566+j*.377,.021,0,.006,.002,.72)
 for(let j=0;j<3;j++)poner(0,0x42645a,0,.021,-.36+j*.36,1.135,.002,.006)
 for(let j=0;j<7;j++)poner(1,0xad774b,0,.036,(j-3)*.108,1.16,.042,.102)
 for(const s of [-1,1])for(const t of [-1,1])poner(2,0x94643c,s*.567,.136,t*.367,.055,.271,.055)
 for(let i=0;i<2;i++)for(const s of [-1,1]){
  poner(3+i,0xc07d4e,0,.093+i*.141,s*.383,1.20,.138,.034)
  poner(3+i,0x86583b,s*.583,.093+i*.141,0,.034,.138,.735)
 }
 for(let j=0;j<11;j++)poner(5,0x435047,0,.061,j*.065-.325,1.13,.008,.05)
 for(let j=0;j<17;j++)poner(5,0x314033,j*.065-.52,.067,0,.009,.006,.69)
 for(const s of [-1,1])poner(6,0x644334,s*.184,.147,0,.014,.167,.714)
 const huella=new T.Mesh(new T.RingGeometry(.036,.055,24),new T.MeshBasicMaterial({color:0xffdd83,side:T.DoubleSide}))
 huella.rotation.x=-Math.PI/2;huella.raycast=()=>{}
 const puntos=[[0,.023,0],[.5,.061,.3],[0,.067,-.32],[0,.168,.38],[0,.078,0],[-.16,.077,.08]]
 // La madera sin fijar muestra la pieza que sigue, fuera de las colisiones.
 const materialGuia=new T.MeshStandardMaterial({
  color:0xffc86b,emissive:0x573315,transparent:true,opacity:.3,depthWrite:false
 })
 const guias=partes.slice(1).map(pieza=>{
  const guia=pieza.clone()
  guia.traverse(m=>{if(m.isMesh){
   m.material=materialGuia;m.castShadow=m.receiveShadow=false
   m.raycast=()=>{}
  }})
  return guia
 })
 let anterior=-1
 function presentar(u,t){
  const guia=guias[anterior]
  if(!guia)return
  const lateral=anterior===0||anterior===4
  materialGuia.opacity=.19+.07*Math.sin(t*3.8)+.53*u
  guia.position.y=(lateral?.042:.108)*(1-u)+.002
  if(lateral){
   guia.scale.x=.13+.87*u
   guia.position.x=-.557*(1-guia.scale.x)
  }
  huella.scale.setScalar(1.08+.16*Math.cos(t*5))
 }
 function etapa(n){
  if(anterior===n)return
  anterior=n;g.clear()
  if(n===pasosMarco.length){
   copia.reponer()
   g.add(partes[5],partes[6]);o.node.add(g)
  }else{
   copia.activar()
   for(let i=+!!n;i<=n;i++)g.add(partes[i])
   huella.position.set(...puntos[n]);g.add(huella,guias[n])
  }
 }
 return {iniciar(){anterior=-1},etapa,presentar,salir(){copia.reponer();o.node.visible=true;anterior=-1}}
}
export function prepararSaco(o){
 const copia=sustituir(o)
 const saco=sacoFlexible(copia.grupo,{ancho:o.w,alto:o.h,fondo:o.d,animado:true,
  marca:'Miga de Monte',titulo:'Sustrato',cantidad:'Uso ilimitado',detalle:'Mezcla para almácigos'})
 return {...copia,boca:saco.boca}
}
export function tarjetero(repisa,ctx){
 const {caras,caja,colocar,restaurar,foco,opciones}=semillero(ctx,repisa)
 let offset=0,claves=[],firma='',indice=null,seleccion=null
 const mano=mano20({largo:.32})
 mano.update(papel20(0,6.95,.08,-3.7))
 const sosten=new T.Group()
 sosten.position.set(.17,-.123,-.445)
 sosten.rotation.set(-.085,-.22,-.13,'YXZ')
 sosten.add(mano.root)
 function limpiarPapel(){
  if(seleccion){seleccion.removeFromParent();limpiar(seleccion);seleccion=null}
  indice=null
 }
 function imagen(cara,k){
  if(cara.userData.clave===k)return
  cara.userData.clave=k
  cara.visible=!!k
  const mat=cara.material;mat.map?.dispose();mat.map=null;mat.needsUpdate=true
  if(!k)return
  const [clave,variante]=k.split('-')
  const e=porClave.get(clave)
  const img=new Image()
  img.onload=()=>{
   if(cara.userData.clave!==k)return
   const tex=new T.Texture(img)
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.needsUpdate=true
   mat.map=tex;mat.color.set(0xffffff);mat.needsUpdate=true
  }
  miniatura(e,+variante).then(src=>{img.src=src}).catch(()=>{mat.color.set(e.color??0xe0b780)})
 }
 function actualizar(s){
  if(ctx.util!=='semillero')restaurar()
  const llaves=Object.keys(s.lotes).filter(k=>s.lotes[k]>0)
  const id=llaves.join('|')+':'+offset
  if(id===firma)return
  firma=id;claves=llaves
  offset=Math.min(Math.max(0,claves.length-caras.length),Math.max(0,offset))
  const columnas=Math.ceil(Math.min(16,claves.length)/2)
  caras.forEach((cara,i)=>{
   const fila=i>=columnas?1:0
   const n=fila?Math.min(16,claves.length)-columnas:columnas
   cara.position.set((i-fila*columnas-Math.floor(n/2)+.5)*.176,.021+fila*.204,.052)
   imagen(cara,claves[i+offset])
  })
  if(claves.length||ctx.datos.huerto.mural)colocar(ctx.datos.huerto.mural)
  else caja.removeFromParent()
 }
 return {
  foco,opciones,iniciar(){firma='';offset=0;indice=null},
  actualizar,
  detectar(ray,hit){
   if(!caja.parent||!caja.parent.visible)return null
   const impacto=ray.intersectObjects(caras.filter(c=>c.visible),false)[0]
   if(!impacto||impacto.distance>2.7||impacto.distance>(hit?.distance??Infinity)+.06)return null
   return impacto.object.userData.clave
  },
  tomar(clave){
   const i=claves.indexOf(clave)
   if(i>=0&&(i<offset||i>=offset+caras.length)){
    offset=Math.min(i,Math.max(0,claves.length-caras.length))
    caras.forEach((cara,n)=>imagen(cara,claves[offset+n]));firma=''
   }
   const cara=caras.find(c=>c.userData.clave===clave)
   if(!cara)return null
   limpiarPapel()
   mano.update(papel20(0,6.95,.08,-3.7))
   const paquete=seleccion=new T.Group(),papel=new T.Group()
   sosten.add(paquete)
   paquete.position.y=-.099;paquete.scale.setScalar(1.8)
   const [k,v]=clave.split('-')
   envase(papel,porClave.get(k),+v).then(()=>{
    if(seleccion===paquete)paquete.add(papel)
    else limpiar(papel)
   }).catch(()=>{
    if(seleccion!==paquete)return
    const mat=cara.material.clone()
    if(mat.map)mat.map=mat.map.clone()
    paquete.add(new T.Mesh(cara.geometry.clone(),mat))
   })
   indice=clave
   return sosten
  },
  inclinar(t){sosten.rotation.z=-.13+t*.98;sosten.position.x=.17-t*.061},
  devolver:limpiarPapel,
  rueda(dy){
   if(claves.length<=caras.length||indice)return false
   offset=(offset+Math.sign(dy)+claves.length-caras.length+1)%(claves.length-caras.length+1)
   return true
  },
  get pagina(){return claves.length>caras.length},
  get elegido(){return indice},
  salir(){restaurar();caja.removeFromParent();limpiarPapel()}
 }
}
export function semillaEnMano(o,p,g,ejemplar=g.children[1]){
 const grupo=new T.Group()
 grupo.position.set(.125,.033,0)
 const cepellon=new T.Mesh(new T.CylinderGeometry(.051,.039,.055,12),new T.MeshStandardMaterial({color:0x583821}))
 grupo.add(cepellon);cepellon.position.y=.028
 const raiz=ejemplar.clone()
 // Al trasladar no se copia el estado lógico ni se saca la etiqueta de venta.
 const alto=new T.Box3().setFromObject(raiz).getSize(v()).y
 raiz.scale.multiplyScalar(Math.min(1,.23/Math.max(.001,alto)))
 raiz.position.set(0,.056,0);grupo.add(raiz)
 o.node.add(grupo)
 return {origen:p.lugar,id:p.id,salir(){
  grupo.removeFromParent();raiz.removeFromParent()
  limpiar(grupo)
 }}
}
