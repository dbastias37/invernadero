import {modelar as fruta,muestra300} from './fruta300.js'
import {modelar as chile} from './chile300.js'
import {modelar as passiflora} from './passiflora300.js'
import {modelar as sucus} from './sucus300.js'
import {modelar as piedras} from './piedras300.js'
import {modelar as cactaceas,muestraCactus} from './cactaceas300.js'
import {modelar as hoja} from './hoja300.js'
import {dibujarMuestra} from './carozo.js'
import {modelar as frutales} from './frutales200.js'
import {modelar as jardin} from './jardin200.js'
import {modelar as bulbos} from './bulbos200.js'
import {modelar as interior} from './interior200.js'
import {modelar as espirales} from './espirales200.js'
import * as T from 'three'
import {Malla,v,y,offset,polar,curva,sin,PI,azar,medir,limpiar} from './malla.js'
import {tira,oro,eje,embrion} from './organos.js'
import {modelar as flores} from './flores100.js'
import {modelar as crasas} from './crasas100.js'
import {modelar as cactus} from './cactus100.js'
import {modelar as huerta} from './huerta100.js'
import {modelar as reservas} from './reservas100.js'
import {suelo} from './subterraneo.js'
import {mano20} from '../qx/manos.js'
import {dedos} from './gestos.js'
import {papelRaiz} from './papelRaiz.js'
const modulo=[flores,crasas,cactus,huerta,reservas,frutales,jardin,bulbos,interior,espirales,fruta,chile,passiflora,sucus,piedras,cactaceas,hoja]
export function tejer(e,t,variante,lod,key=7481,estres=0,detalle=false,plantada=false,poda){
 const r=k=>azar(key+e.i*199,k)
 const b={poda,m:new Malla(lod,detalle,plantada),parte:new Malla(lod,detalle),e,t,variante,r,estres,base:v(),ancla:v(),color:variante?e.otro:e.color}
 b.m.epidermis(e.clave,key,t)
 b.parte.epidermis(e.clave,key,t)
 modulo[e.familia](b)
 return b
}
export function radicula({m,e,t,r,variante,cuello=v()}){
 const pivot=e.raiz==='pivotante',plana=e.raiz==='superficial',ad=e.raiz==='adventicia'
 const brote=curva(t,.18,1.94),adulto=curva(t,1.75,6.38),L=(e.roca?.012:.029)*brote+e.l*adulto
 if(!L)return
 const sw=L*(plana?.64:pivot?.29:.43)
 const W=brote*(e.roca?.00025:.00043)+adulto*e.l*(pivot?.027:.011)
 // Las ramas parten del eje segmentado que se renderiza en esta calidad.
 const matriz=eje(18,k=>v(.023*L*sin(k*6),-L*k,.018*L*sin(9*k)).add(cuello))
 const muestra=[]
 const ejeFino=(linea,grosor,color,n)=>{
  m.tallo(linea.path,grosor,color,grosor*.053,n)
  if(!m.lod)m.huevo(linea(1),grosor*.068,grosor*.083,grosor*.068,0xf0dcae,6)
 }
 const nudo=(path,at)=>{
  const p=path(at)
  if(typeof __PRUEBAS__==='undefined'||__PRUEBAS__)muestra.push([p,...path.path.slice(Math.floor(at*(path.path.length-1)),Math.floor(at*(path.path.length-1))+2)])
  return p
 }
 const c=e.roca?0xd4ad7f:0xe4cc9d,rf=k=>r('raiz'+k)
 const radio=W*(pivot?1:.85)
 const disco=e.inicio==='Bulbo'||e.inicio==='Cormo'
 const basal=disco?e.mm[1]*.000165:radio
 if(disco)m.huevo(cuello,basal,.0027*brote,basal,0xc6ae73,22)
 m.huevo(cuello,radio*1.35,radio*1.56,radio*1.35,0xc6bc80,14)
 if(pivot||!ad)ejeFino(matriz,W,c,8)
 const count=(ad?17:plana?14:pivot?16:22)+e.i%5
 for(let i=0;i<count;i++){
  const s=curva(t,ad&&i===0?.18:.78+.064*i,i===0?1.97:2.14+.132*i)
  if(!s)continue
  const a=i*oro+rf(i)*.44+variante*.3,d=polar(a),n=polar(a+PI/2),h=i/count
  const o=pivot?nudo(matriz,.048+.8*h):offset(cuello,d,basal*(.17+.63*rf(800+i)),y,.28*radio),len=s*(.49+.47*rf(i+46))*(pivot?1-.74*h:1)
  const p=eje(m.lod?7:13,k=>offset(o,d,sw*len*(1.02+.46*rf(i+130))*Math.pow(k,.71),n,L*.045*len*(sin(i+9*k)-sin(i)),y,-L*k*len*(plana?.2:pivot?.48:.97)))
  const G=W*(pivot?.27:.62)*s
  ejeFino(p,G,c,6)
  const N=[8,4,1][m.lod]
  for(let j=1;j<=N;j++){
   let u=.84*j/(N+1),q=nudo(p,u),f=polar(a+oro*j),l=len*L*(.06+rf(i*54+j)*.166)
   let z=eje(4,k=>offset(q,f,l*k,y,-l*(.16*k+.55*k*k),d,l*.135*sin(k*4)))
   m.tallo(z.path,G*.32,0xefd9ab,G*.029,4)
   if(!m.lod&&j%2===1)m.tallo([nudo(z,.51),offset(z(.51),n,.26*l,y,-.32*l)],G*.11,0xe6d8ad,.00001,3)
  }
 }
 if(muestra.length)m.organos.uniones=muestra
 m.organos.reserva={foco:offset(cuello,y,-L*(plana?.2:.48)).toArray(),longitud:L*(plana?1.43:1)}
}
export function planta100(e,f){
 const {modo='ciclo',variante=0,semillaVisual:key=7481,estres=0,corte=true,lod=0}=f
 const ex=modo==='extraccion',prod=modo==='producto',t=ex||prod?7:f.pose
 const g=new T.Group(),pieza=new T.Group(),id=e.clave+'-'+variante+'-'+key
 g.name=id;pieza.name='cosecha.'+id;g.userData.organos={}
 let avanzar=null
 if(modo==='muestra'&&e.familia===10)muestra300(g,e,f)
 else if(modo==='muestra'&&e.familia===15)muestraCactus(g,e,f)
 else if(modo==='muestra'&&e.familia===5)dibujarMuestra(g,e,f)
 else if(modo==='sobre')papelRaiz(g,e,f)
 else{
  const b=tejer(e,t,variante,lod,key,estres,f.detalle,f.macetaReal&&!e.aerea,f.poda)
  if(!prod){
   if(e.clave!=='X096'&&!f.macetaReal)radicula(b)
   b.m.montar(g,e.nombre)
   g.userData.organos=b.m.organos
   if(corte&&e.clave!=='X096'&&t>2.45){
    const k=curva(t,2.45,3.72),terron=suelo(e,t,variante,key).montar(g,'Perfil del suelo')
    terron.scale.set(k*(e.roca?.76:1),k*(e.l+.045)/(e.l+.102),k)
   }
  }
  b.parte.montar(pieza,e.producto);g.add(pieza)
  if(ex){
   const hand=mano20({detalle:1});hand.cuff.corto(true);g.add(hand.root)
   const ancla=b.ancla.clone(),prof=Math.max(0,-ancla.y)
   const local=new T.Box3().setFromObject(pieza).getSize(v())
   const ancho=Math.min(.18,Math.max(.04,local.length()*.42))
   avanzar=pose=>{
    const k=pose-7,c=curva(k,.025,.33),alza=curva(k,.4,.92),retira=curva(k,prof?.62:.4,.97)
    pieza.position.set((.11+ancho)*retira,(.07+prof+ancho*.4)*alza+.021*sin(alza*PI),.093*retira)
    hand.root.position.copy(ancla).add(pieza.position).add(v(.111*(1-c),.035*(1-c),.086*(1-c)))
    hand.root.rotation.set(.24,1.25,.07-.19*alza)
    hand.update(dedos({id:'tirar',agarre:'pinza'},1,1-c,Math.min(2,ancho*13)))
   }
   avanzar(f.pose)
  }
 }
 return {raiz:g,id,avanzar,medir:()=>medir(g),destruir(){g.removeFromParent();limpiar(g)}}
}
