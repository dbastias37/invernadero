import {T,group,box,cyl,ring,tube,batch,metal,v} from '../art.js'
import {aguaEnRed} from '../riego/agua.js'
import {redDe,elegida,impedimento,modo,horario,demanda} from '../riego/motor.js'
import {vidrio} from '../techo/motor.js'

const negro=0x20282a,azul=0x2a93ae,laton=metal(0xf6b94b,.62,.27),acero=metal(0xb1bdb9,.47,.33)
const vertical=v(0,1,0)
function tramo(g,a,b,r=.011,c=negro){
 const eje=b.clone().sub(a),h=eje.length()
 if(h<.0001)return
 const tubo=cyl(g,c,...a.clone().lerp(b,.5).toArray(),r,h,r,9)
 tubo.quaternion.setFromUnitVectors(vertical,eje.normalize())
}
function boquilla(g,x,y,z,esc=1){
 const q=group(g,x,y,z);q.scale.setScalar(esc)
 for(const [h,alto,r,n,c] of [[-.009,.018,.012,8,negro],[-.021,.012,.012,6,laton],[-.03,.008,.010,12,laton],[-.035,.003,.008,10,negro]])
  cyl(q,c,0,h,0,r,alto,r,n)
 for(let i=0;i<3;i++)ring(q,laton,0,-.025-i*.003,0,.0103,.0009,12)
 return v(x,y-.0365*esc,z)
}
function union(g,x,y,z,esc,alza){
 const q=group(g,x,y,z);q.scale.setScalar(esc)
 cyl(q,negro,0,0,0,.015,.054,.015,12).rotation.z=Math.PI/2
 for(const s of [-1,1]){
  cyl(q,negro,s*.028,0,0,.018,.019,.018,10).rotation.z=Math.PI/2
  cyl(q,alza?azul:0x495457,s*.038,0,0,.014,.004,.014,12).rotation.z=Math.PI/2
 }
}
function gotero(g,p,altura){
 const {x,y,z,r}=p,esc=Math.min(1.26,Math.max(.44,r*9)),a=z+r*.87
 union(g,x,altura,a,esc,true)
 const cuello=group(g,x,altura,a)
 cuello.scale.setScalar(esc)
 tube(cuello,negro,[[0,0,0],[0,.092,0],[0,.119,-.006],[0,.128,-.023],[0,.123,-.041],[0,.1,-.049]],.0062,16)
 cyl(cuello,azul,0,.016,0,.011,.009)
 cyl(g,negro,x,y+(altura-y)/2,a,.005*esc,altura-y+.014)
 const boca=boquilla(g,x,altura+.1*esc,a-.049*esc,esc)
 return {...p,boca,fin:v(x,y+.002,boca.z)}
}
function aereo(g,p,alto,techo){
 const {x,y,z,r}=p
 const esc=Math.min(1.25,Math.max(.65,r*10))
 union(g,x,alto,z,esc,false)
 cyl(g,negro,x,alto-.022,z,.009,.052)
 const boca=boquilla(g,x,alto-.044,z,esc)
 if(techo){
  box(g,acero,x,alto+.029,z,.074,.025,.039,.004)
  box(g,0x35bcaa,x,alto+.028,z+.022,.03,.008,.005)
 }
 return {...p,boca,fin:v(x,y+.006,z),r:Math.min(.265,r*1.16)}
}
function tender(g,inicio,puntos,r,frente){
 const techo=r.nivel===3,bajo=modo(r)==='gota',cota=techo?2.754:.017
 const filas=new Map(),salidas=[]
 // Agrupar las salidas por hilera, sin perder la cota de cada recipiente.
 for(const p of puntos){
  const k=[Math.round(p.z*100),Math.round(p.y*100),Math.round(p.r*100)].join('/')
  if(!filas.has(k))filas.set(k,[])
  filas.get(k).push(p)
 }
 const salida=inicio.clone();salida.y=cota
 if(!techo)salida.addScaledVector(frente,.19)
 if(techo){
  tramo(g,inicio,salida,.018,acero)
  tramo(g,salida,v(salida.x,vidrio(salida.z)-.06,salida.z),.009,acero)
  for(const h of [1.04,1.68,2.69])cyl(g,laton,salida.x,h,salida.z,.024,.044,.024,8)
 }else{
  const punto=(d,y)=>inicio.clone().addScaledVector(frente,d).setY(y).toArray()
  tube(g,negro,[inicio.toArray(),punto(.07,inicio.y),punto(.125,inicio.y*.83),punto(.13,.045),salida.toArray()],.013,18)
 }
 // Una derivación por fila y un extremo sellado. Evitar cables por el aire
 // entre equipos separados. Los montantes nacen al costado de la hilera.
 const llaves=[]
 for(const fila of filas.values()){
  fila.sort((a,b)=>a.x-b.x)
  const p=fila[0],ultimo=fila.at(-1),x0=p.x-p.r*1.42-.066,x1=ultimo.x+(bajo?ultimo.r*.64:ultimo.r*1.42+.066)
  const z=p.z+(bajo?p.r*.87:0)
  const altura=techo?cota:bajo?p.y+Math.min(.077,p.r*.46):Math.min(2.7,Math.max(...fila.map(a=>a.y+(a.alto??.55)))+.19)
  const pie=v(x0,cota,z),codo=v(x0,altura,z),tope=v(x1,altura,z)
  llaves.push(pie)
  if(!bajo&&!techo){
   for(const x of [x0,x1]){
    tramo(g,v(x,.011,z),v(x,altura,z),.012,acero)
    cyl(g,negro,x,.014,z,.047,.026)
    cyl(g,laton,x,altura-.045,z,.016,.043,.016,8)
   }
  }
  if(techo){
   tramo(g,codo,tope,.017,acero)
   for(const x of [x0,x1])tramo(g,v(x,cota,z),v(x,vidrio(z)-.025,z),.006,acero)
  }else if(bajo){
   const subir=altura-.06
   tube(g,negro,[[pie.x,cota,z],[pie.x-.02,subir*.46,z],[pie.x,subir,z],[pie.x+.018,altura-.02,z],[pie.x+.077,altura,z]],.009,16)
   codo.x+=.077
  }else{
   tube(g,negro,[pie.toArray(),[x0+.03,cota+.069,z],[x0+.021,altura-.09,z],[x0,altura,z]],.008,13)
  }
  tramo(g,codo,tope,bajo?Math.min(.009,p.r*.13):.011)
  cyl(g,laton,codo.x,altura,z,.016,.035,.016,8)
  cyl(g,negro,x1,altura,z,.016,.031,.016,9).rotation.z=Math.PI/2
  for(const punto of fila)salidas.push(bajo?gotero(g,punto,altura):aereo(g,punto,altura,techo))
 }
 const extremos=[salida.x,...llaves.map(a=>a.x)]
 tramo(g,v(Math.min(...extremos),cota,salida.z),v(Math.max(...extremos),cota,salida.z),.014,techo?acero:negro)
 for(const pie of llaves){
  const t=v(pie.x,cota,salida.z)
  if(techo)tramo(g,t,pie,.011,acero)
  else{
   const m=t.clone().lerp(pie,.5)
   m.x-=Math.min(.11,Math.abs(t.z-pie.z)*.18)
   if(t.distanceTo(pie)>.015)tube(g,negro,[t.toArray(),m.toArray(),pie.toArray()],.011,12)
  }
  for(const a of [pie,t])cyl(g,laton,...a.toArray(),.017,.03,.017,8)
 }
 batch(g)
 g.traverse(o=>{o.raycast=()=>{};o.castShadow=false})
 return salidas
}
export function redDeAgua(scene){
 const raiz=group(scene),flujo=aguaEnRed(scene)
 raiz.name='Red de goteo'
 let firma='',salidas=[]
 function limpiar(){
  raiz.traverse(n=>{n.geometry?.dispose();if(n.material?.vertexColors)n.material.dispose()})
  raiz.clear();flujo.limpiar();firma='';salidas=[]
 }
 function trazar(s,bomba,puntos,modulos){
  const r=redDe(s),pos=bomba.raiz.position
  const activos=puntos.filter(q=>{
   const p=s.plantas[q.k]
   return p&&elegida(r,p)&&!impedimento(r,p,q,pos,modulos)
  })
  const inicio=bomba.raiz.localToWorld(bomba.salida.clone())
  const sello=JSON.stringify([r.nivel,modo(r),r.caudal,inicio,activos])
  if(sello===firma)return
  limpiar();firma=sello
  if(activos.length){
   salidas=tender(raiz,inicio,activos,r,v(0,0,1).applyQuaternion(bomba.raiz.quaternion))
   flujo.cargar(salidas,r)
  }
 }
 function paso(s,bomba,dt,hora){
  const r=redDe(s),on=s.cuidados?.abierto
  const abre=on&&horario(r,hora)
  const n=flujo.paso(dt,a=>abre&&s.plantas[a.k]&&demanda(r,s.plantas[a.k]))
  bomba.marcar(on,r,salidas.length,n)
  return n
 }
 return {trazar,limpiar,paso,get salidas(){return salidas}}
}
