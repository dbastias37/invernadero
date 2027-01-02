import {Vector3} from 'three'
import {cadera,manga,pernera,sisa,tronco} from './patrones.js'

const {min,max,sin,PI}=Math
const serie=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const vector=()=>new Vector3()

// Una malla de cuadriláteros. Las coordenadas de dibujo pertenecen a las
// esquinas de cada cara, no al nodo, para poder cortar el UV sin cortar la tela.
export function confeccionar(id,b,mundo){
 const pantalon=id==='barril',abierto=id==='cardigan',escala=mundo.getMaxScaleOnAxis()
 const caras=[],uv=[],zonas=[],contactos=[],libres=[],filas=[],fijos=[],alturas=[],secciones=[]
 const tramos=pantalon?['cadera','rodilla','tobillo']:['hombro','codo','muneca']
 const radio=pantalon?b.med.muslo:b.med.brazo
 const capsulas=serie(2,()=>serie(2,j=>({a:vector(),b:vector(),radio:radio*escala*(j?.73:1)})))
 const correas=serie(2,()=>({eje:vector(),minimo:0}))
 const centro=vector(),eje=vector(),tmp=vector()
 const limite=pantalon?0:max(b.med.pecho+.01*b.k,b.med.cadera+.014*b.k)
 const sinContacto=[]
 function nodo(zona,libre,fijo=false){
  zonas.push(zona);libres.push(libre*b.k*escala)
  contactos.push(zona?capsulas[zona>0?1:0]:sinContacto)
  fijos.push(fijo)
  return zonas.length-1
 }
 function cara(a,b,c,d,u,v,s,t){
  caras.push([a,b,c,d]);uv.push([u,v,s,t])
 }
 function guardar(ids,crear,den=ids.length){
  filas.push({ids,crear,den})
  return ids
 }
 // El primer anillo de cada extremidad reutiliza los índices del contorno.
 function tubo(i,inicio,orilla){
  const d=2*i-1
  let ant=inicio
  for(let j=1;j<=12;j++){
   const libre=pantalon?.006+.028*sin(PI*j/11):.004+.023*sin(PI*j/11)
   const anillo=guardar(serie(20,()=>nodo(d,j<=2||j>=10?0:libre,j>=11)),
    c=>pantalon?pernera(c,i,j):manga(c,i,j,id,limite,sisa(c,id,i,limite)))
   secciones.push({i,j,anillo,inicio,normal:vector()})
   for(let k=0;k<20;k++){
    const sig=(k+1)%20
    // Mantener la fase del vichy al pasar de la cadera a cada pierna.
    const u=a=>pantalon?(a+(d>0?3:1))/24:(1026+508*a/20)/1536
    const v=(a,r)=>{
     if(pantalon)return .24+.76*(a/12)
     if(id!=='sueter')return .17+.83*a/12
     // La primera franja continúa exactamente a la altura de la sisa.
     if(a>=6)return .60+.40*(a-6)/6
     const y=orilla[(20+d*r)%20][1]/16
     return y+(.60-y)*a/6
    }
    cara(ant[k],ant[sig],anillo[sig],anillo[k],u(k),v(j-1,k),u(k+1),v(j,k))
    uv.at(-1).push(v(j-1,sig),v(j,sig))
   }
   ant=anillo
  }
 }
 if(pantalon){
  let ant
  for(let j=0;j<=5;j++){
   const fila=guardar(serie(24,()=>nodo(0,0,j===0)),c=>cadera(c,j))
   if(ant)for(let k=0;k<24;k++){
    const s=(k+1)%24
    cara(ant[k],ant[s],fila[s],fila[k],k/24,(j-1)*.048,(k+1)/24,j*.048)
   }
   ant=fila
  }
  // Arco común del tiro, desde el centro de la espalda hacia delante.
  const arco=guardar(serie(7,()=>nodo(0,0)),c=>(p,u)=>{
   const a=(u*8+1)*PI/8
   return p.copy(c.centro).addScaledVector(c.frente,-(c.med.fondo+.01*c.k)*Math.cos(a))
    .addScaledVector(c.ejeY,-(.086+.044*sin(a))*c.k)
  },8)
  for(const i of [0,1]){
   const d=2*i-1,a=[]
   for(let r=0;r<20;r++)a[(20+(d>0?15:5)+d*(r-6))%20]=r<=12?ant[(12+d*r)%24]:arco[r-13]
   tubo(i,a)
  }
 }else{
  const lados=abierto?[25,7]:[8,24],n=abierto?33:32
  const pieza=serie(17,j=>guardar(serie(n,k=>{
   if(j>2&&j<8&&lados.some(c=>Math.abs(k-c)<2))return -1
   const t=j/16,u=k/32
   const libre=j<5?0:abierto?.007+.011*t*t+.014*t*max(0,1-9*min(u,1-u)):
    id==='polar'&&k===16?.003:.005+.012*sin(t*2.9)
   return nodo(0,libre,j===0||j===16)
  }),c=>tronco(c,id,j,limite),32))
  for(let j=0;j<16;j++)for(let k=0;k<32;k++){
   if(j>=2&&j<8&&lados.some(c=>k>=c-2&&k<c+2))continue
   const s=(k+1)%n
   cara(pieza[j][k],pieza[j][s],pieza[j+1][s],pieza[j+1][k],
    (2+1020*k/32)/1536,j/16,(2+1020*(k+1)/32)/1536,(j+1)/16)
  }
  const borde=[[2,5],[2,6],[2,7],[2,8],[1,8],[0,8],[-1,8],[-2,8],[-2,7],[-2,6],
   [-2,5],[-2,4],[-2,3],[-2,2],[-1,2],[0,2],[1,2],[2,2],[2,3],[2,4]]
  for(const i of [0,1]){
   const d=i*2-1
   const anillo=guardar(serie(20,k=>{
    const [x,y]=borde[(20+d*k)%20],a=pieza[y][lados[i]+d*x]
    libres[a]=0
    return a
   }),c=>sisa(c,id,i,limite))
   tubo(i,anillo,borde)
  }
 }
 const libertad=Float64Array.from(libres),meta=new Float64Array(libres.length*3)
 function medir(c){
  centro.copy(c.centro).applyMatrix4(mundo)
  eje.copy(pantalon?c.base:c.ejeX).transformDirection(mundo)
  for(const i of [0,1]){
   const lado=c.lados[i]
   for(const j of [0,1]){
    const cap=capsulas[i][j]
    cap.a.copy(lado[tramos[j]]).applyMatrix4(mundo)
    cap.b.copy(lado[tramos[j+1]]).applyMatrix4(mundo)
   }
   const apoyo=correas[i]
   if(pantalon&&lado.bota){
    apoyo.eje.set(0,1,0).applyQuaternion(lado.bota.q).transformDirection(mundo)
    apoyo.minimo=apoyo.eje.dot(capsulas[i][1].b)+(lado.bota.altura+.04)*escala
   }else apoyo.minimo=-Infinity
  }
  for(const {ids,crear,den} of filas){
   const punto=crear(c)
   for(let k=0;k<ids.length;k++)if(ids[k]>=0)punto(tmp,k/den).applyMatrix4(mundo).toArray(meta,ids[k]*3)
  }
  // Orden de las secciones. Limitar el desplazamiento normal permite
  // pliegues tangenciales sin que un anillo adelante al siguiente.
  for(const {i,j,anillo,inicio,normal} of secciones){
   const a=capsulas[i][0],d=capsulas[i][1]
   if(pantalon){
    normal.copy(c.ejeY).transformDirection(mundo)
    if(j<=4){
     const f=(1-j/5)**2
     for(let t=0;t<20;t++){
      const it=anillo[t]*3,a=inicio[t]*3
      tmp.set(meta[a]-meta[it],meta[a+1]-meta[it+1],meta[a+2]-meta[it+2])
      tmp.addScaledVector(normal,-.55*tmp.dot(normal)).multiplyScalar(f)
      meta[it]+=tmp.x;meta[it+1]+=tmp.y;meta[it+2]+=tmp.z
     }
    }
   }else normal.subVectors(a.b,a.a).normalize().lerp(tmp.subVectors(d.b,d.a).normalize(),min(1,max(0,(j-1)/8))).normalize()
   for(const k of anillo)alturas[k]=normal
  }
 }
 // Barreras por región. A diferencia de comparar distancias entre vértices,
 // una cara ancha tampoco puede atravesar la barrera entre dos muestras.
 function limitar(p,guia,espesor,holgura){
  const x=eje.x,y=eje.y,z=eje.z,mitad=centro.dot(eje)
  const plano=limite*escala,margen=holgura*.5+espesor
  for(let i=0,k=0;i<zonas.length;i++,k+=3){
   if(!libertad[i])continue
   const normal=alturas[i]
   if(normal){
    const delta=(p[k]-guia[k])*normal.x+(p[k+1]-guia[k+1])*normal.y+(p[k+2]-guia[k+2])*normal.z
    const tope=(pantalon?.003:.005)*escala*b.k
    const correccion=min(tope,max(-tope,delta))-delta
    p[k]+=normal.x*correccion;p[k+1]+=normal.y*correccion;p[k+2]+=normal.z*correccion
   }
   const d=zonas[i],dist=p[k]*x+p[k+1]*y+p[k+2]*z-mitad
   const empuje=d?d*max(0,plano+margen-dist*d):min(plano-margen,max(-plano+margen,dist))-dist
   p[k]+=x*empuje;p[k+1]+=y*empuje;p[k+2]+=z*empuje
   if(pantalon){
    const apoyo=correas[d>0?1:0],n=apoyo.eje
    const h=apoyo.minimo+espesor-(p[k]*n.x+p[k+1]*n.y+p[k+2]*n.z)
    if(h>0){p[k]+=h*n.x;p[k+1]+=h*n.y;p[k+2]+=h*n.z}
   }
  }
 }
 medir(b)
 return {caras,uv,meta,libertad,contactos,medir,limitar,fijos}
}
