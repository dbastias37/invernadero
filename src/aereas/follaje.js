import * as T from 'three'
import {Malla,v,tinta,polar,y,offset} from '../estudio/malla.js'
import {hojasSedum} from '../estudio/sedum.js'
import {estructura} from './ramas.js'

export function follaje(p,r,altura,pared,detalle=false,seco=false){
 const ramas=estructura(p,r,altura,pared),g=new T.Group(),tramos=[]
 const m=new Malla(detalle?0:1,detalle)
 const {sin,cos,PI}=Math
 const verde=seco?0x96834a:0x638342
 if(!ramas.length)m.huevo(v(0,.006,0),.009,.019,.012,verde)
 for(const rama of ramas){
  const {id,puntos,forma,ancho,tono}=rama
  const color=tinta(tono,p.variante?0xe0e997:0x437331,p.variante?.24:.05)
  for(let n=1;n<puntos.length;n++){
   const a=puntos[n-1],b=puntos[n],ini=m.pos.length/3,cara=m.ind.length/3
   const base=v().copy(b),peso=ancho/.035,grosor=forma==='junco'?.004:.00135+peso*.001
   const lado=b.a,tam=ancho*Math.sqrt(b.f)*(.9+.12*sin(id+n))
   const col=tinta(color,seco?0xae8d50:0xaecd57,seco?.45:.07+.08*cos(n+id))
   m.tallo([v().copy(a),base],grosor,verde,grosor*.95,7)
   if(forma==='junco'){
    if(n%2===0)m.tallo([base,offset(base,polar(lado),.033,y,-.062*b.f)],.0028,col,.0019)
   }else if(forma==='grano'){
    hojasSedum(m,v().copy(a),base,(n-1)*10,id,col,Math.sqrt(b.f),detalle)
   }else if(['banana','perla'].includes(forma)){
    const cantidad=forma==='banana'?2:3
    for(let j=0;j<cantidad;j++){
     const dir=polar(lado+j*2.4),q=base.clone().lerp(a,j/cantidad).addScaledVector(dir,tam*.78)
     if(forma==='banana'){
      m.tallo([q,offset(q,dir,tam*1.6,y,-tam),offset(q,dir,tam*1.96,y,-tam*3.2)],tam*.6,col,tam*.16,8)
     }else m.huevo(q,tam,tam,tam,col,detalle?10:6)
    }
   }else{
    const cuenta=p.clave==='X052'||forma==='ovalo'?2:1
    for(let j=0;j<cuenta;j++){
     const ang=lado+j*PI,dir=polar(ang),lat=polar(ang+PI/2)
     const arranque=offset(base,dir,tam*.67,y,tam*.35)
     m.tallo([base,arranque],.00145,verde,.0009)
     const l=forma==='lanza'?3.9:2.45,an=detalle?9:5
     m.banda(detalle?12:6,an,(u,phi,k)=>{
      const t=2*k/(an-1)-1,arco=sin(PI*u)
      const w=forma==='corazon'?arco**.55*(1.4-.98*u):arco**(forma==='lanza'?.95:.57)
      const lobulo=forma==='corazon'?.75*Math.abs(t)*w*(1-u)**4:0
      const q=offset(arranque,dir,tam*(u*1.19-lobulo*.3),lat,tam*t*w,y,
       tam*(arco*(.21+.18*t*t)+lobulo-l*(.72*u+.28*u*u)*(.72+.14*sin(n)+Number(seco)*.19)))
      q.y=Math.max(q.y,-altura+.012)
      const veta=k===(an-1)/2||forma==='lanza'&&Math.abs(t)===.5
      const mat=tinta(col,forma==='lanza'?0xcab7cf:0xc6db76,veta?.45:p.variante&&sin(ang+u*6+t*2)>.63?.58:0)
      m.punto(q,mat,.8+.17*u+.06*cos(18*u-3*Math.abs(t)))
     },false)
    }
   }
   tramos.push({rama,n,ini,fin:m.pos.length/3,cara,hasta:m.ind.length/3})
  }
 }
 const mesh=m.montar(g,'Guías colgantes')
 mesh.userData.tramos=tramos
 return {g,mesh,tramos,ramas}
}

// Cada entrenudo tiene identidad estable aunque otra guía añada vértices.
// Sólo interpolamos las puntas y hojas que cambian durante el intervalo.
export function transicionGuia(antes,nueva,segundos){
 const viejo=antes.children[0],actual=nueva.children[0]
 const anterior=viejo?.geometry.attributes.position,geo=actual.geometry
 if(!anterior||!actual.userData.tramos||!viejo.userData.tramos)return
 const origen=new Map(viejo.userData.tramos.map(t=>[t.rama.id+'-'+t.n,t]))
 const pos=geo.attributes.position,meta=pos.array.slice(),cambios=[]
 for(const tramo of actual.userData.tramos){
  const ref=origen.get(tramo.rama.id+'-'+tramo.n)
  if(ref&&ref.fin-ref.ini===tramo.fin-tramo.ini){
   if(ref.rama.puntos[ref.n].f===1)continue
   pos.array.set(anterior.array.subarray(ref.ini*3,ref.fin*3),tramo.ini*3)
  }else{
   const a=tramo.rama.puntos[tramo.n-1]
   for(let i=tramo.ini;i<tramo.fin;i++)pos.setXYZ(i,a.x,a.y,a.z)
  }
  cambios.push([tramo.ini*3,tramo.fin*3])
 }
 if(!cambios.length)return
 const inicio=pos.array.slice()
 let t=0
 return dt=>{
  t=Math.min(1,t+dt/segundos)
  for(const [a,b] of cambios)for(let i=a;i<b;i++)pos.array[i]=inicio[i]+(meta[i]-inicio[i])*t
  pos.needsUpdate=true
  return t>=1
 }
}
