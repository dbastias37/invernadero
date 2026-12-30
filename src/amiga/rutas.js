import {distanciaBorde} from './descenso.js'
import {huellaMueble,touches,fijos,rect} from '../physics.js'
export const distancia=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
export const angulo=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
export const diferencia=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
const punto=(b,x,z)=>({x:b.x+x*b.cos+z*b.sin,z:b.z+z*b.cos-x*b.sin})
export function vuelo(a,b){
 const altura=Math.max(a.y,b.y)+Math.max(.21,distancia(a,b)*.146)
 const g=9.81,vy=Math.sqrt(2*g*(altura-a.y)),duracion=vy/g+Math.sqrt(2*(altura-b.y)/g)
 return {duracion,altura,pos(t){
  const h=Math.max(0,Math.min(1,t/duracion))
  return {x:a.x+(b.x-a.x)*h,z:a.z+(b.z-a.z)*h,y:a.y+(b.y-a.y)*h+4.905*duracion**2*h*(1-h)}
 }}
}
export function plano(objects){
 const obstaculos=[...fijos,rect(.68,4.8,1.3,2.07),rect(8.1,8.56,.62,1.45)]
 const muebles=[],cosas=[]
 for(const o of objects.values()){
  if(!o.node.visible||o.prologoInactivo)continue
  if(o.parent){cosas.push(o);continue}
  if(o.node.position.x>8.6||o.node.position.x<0)continue
  if(o.id==='mostrador'){
   // Las entregas ya embaladas son hijos de la escena, sin ficha de mueble.
   for(const node of o.node.children)if(node.visible&&node.userData.plantaEntregada)
    cosas.push({node,parent:o,w:.30,d:.30,h:.48})
  }
  const b=huellaMueble(o);b.o=o;obstaculos.push(b)
  if(['exhibidor','vitrina','caja'].includes(o.type))muebles.push(b)
 }
 // Índice espacial de un metro. Se reconstruye sólo al cambiar la tienda.
 // La expansión cubre todos los radios de la cuadrícula y los tramos.
 const indice=Array.from({length:90},()=>[])
 for(const b of obstaculos){
  const rx=.5+.5*(Math.abs(b.w*b.cos)+Math.abs(b.d*b.sin))
  const rz=.5+.5*(Math.abs(b.w*b.sin)+Math.abs(b.d*b.cos))
  for(let z=Math.max(0,Math.floor(b.z-rz));z<=Math.min(9,b.z+rz);z++)
   for(let x=Math.max(0,Math.floor(b.x-rx));x<=Math.min(8,b.x+rx);x++)indice[z*9+x].push(b)
 }
 function libre(p,r=.207){
  if(!(p.x>.31&&p.x<8.09&&p.z>.31&&p.z<9.29))return false
  const candidatos=r<=.5?indice[9*Math.floor(p.z)+Math.floor(p.x)]:obstaculos
  for(const b of candidatos)if(touches(b,p.x,p.z,r))return false
  return true
 }
 // El centro se puede acercar más al borde que la nariz o el extremo
 // de la cola. Reservar sitio detrás del impulso y delante del aterrizaje.
 function espacio(p,r){
  const margen=.08+r
  return p.x>margen&&p.x<8.4-margen&&p.z>margen&&p.z<9.6-margen&&libre(p,r)
 }
 const centros=new Map()
 for(const c of cosas){
  const origen=c.parent.node.position
  const ang=c.parent.node.rotation.y
  centros.set(c,punto({...origen,cos:Math.cos(ang),sin:Math.sin(ang)},c.node.position.x,c.node.position.z))
 }
 const sitios=[]
 for(const b of muebles){
  const o=b.o,ancho=o.w/2-.203,fondo=o.d/2-(o.id==='mostrador'?.34:.203)
  const objetos=cosas.filter(c=>c.parent===o).map(huellaMueble)
  const caja=o.id==='mostrador'
  const espacios=[]
  for(const x of [-ancho,0,ancho])for(const z of [-fondo,0,fondo])espacios.push([x,z])
  // Buscar huecos entre los objetos del mesón. La caja registradora y
  // las macetas pueden cambiar de posición y el lavadero alarga un extremo.
  if(caja)for(let i=1;i<10;i++)espacios.push([-ancho,-i*fondo/10],[ancho,-i*fondo/10])
  for(const [x,z] of espacios){
   const giro=caja?.372:.27
   if(objetos.some(c=>touches(c,x,z,giro)))continue
   const centro={...punto({...b,x:o.node.position.x,z:o.node.position.z},x,z),y:o.h,id:o.id,
    derecha:o.id==='mostrador'&&z<0,central:x===0}
   if(centro.x<.33||centro.z<.33||centro.x>8.07||centro.z>9.27)continue
   for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
    if(i*x<0||j*z<0||i&&ancho-Math.abs(x)>.14||j&&fondo-Math.abs(z)>.14)continue
    const base={...punto({...b,x:centro.x,z:centro.z},i*1.18,j*1.18),y:0}
    if(espacio(base,.56)&&saltoLibre(base,centro)&&bajadaLibre(o,centro,base)){sitios.push({...centro,base});break}
   }
  }
 }
 function saltoLibre(a,b){
  // Entre cubiertas, las dos zonas de apoyo se retranquean hacia dentro.
  if(distancia(a,b)>(a.id&&b.id?2.12:2.05))return false
  const v=vuelo(a,b)
  for(let i=1;i<19;i++){
   const p=v.pos(v.duracion*i/19)
   if(p.x<.435||p.x>7.965||p.z<.435||p.z>9.165)return false
   for(const m of obstaculos){
    if(!touches(m,p.x,p.z,.34))continue
    const propio=m.o&&(m.o.id===a.id||m.o.id===b.id)
    if(propio&&!touches(m,p.x,p.z,.14))continue
    if(!m.o||m.o.h>p.y+.014)return false
    for(const c of cosas)if(c.parent===m.o&&p.y<m.o.h+c.h+.06&&distancia(p,centros.get(c))<.24+Math.max(c.w,c.d)/2)return false
   }
  }
  return true
 }
 // La parábola de subida pasa por encima de obstáculos que una bajada
 // junto al canto sí encontraría. Comprobar también el pasillo de salida.
 function bajadaLibre(o,a,b,personas=[]){
  const borde=distanciaBorde(o,a,b),d=distancia(a,b)
  if(!espacio(b,.37)||borde<.13||d-borde<.5||d>2.05)return false
  const ux=(b.x-a.x)/d,uz=(b.z-a.z)/d
  for(let i=0;i<=20;i++){
   const u=d*i/20,p={x:a.x+ux*u,z:a.z+uz*u}
   if(u>borde+.12&&personas.some(q=>distancia(p,q)<.52))return false
   if(u>borde+.25&&!libre(p,.195))return false
   for(const m of obstaculos){
    if(m.o!==o&&touches(m,p.x,p.z,.325)&&(!m.o||u>borde-.16||m.o.h>a.y))return false
   }
   if(u<borde+.19)for(const c of cosas){
    if(c.parent!==o)continue
    const q=centros.get(c)
    if(distancia(p,q)<.235+Math.max(c.w,c.d)*.5)return false
   }
  }
  return true
 }
 // Se evalúa sólo con cambios de plano o de destino. Conservar una malla
 // de celdas consultadas evita repetir búsquedas para cada cliente.
 const paso=.145,ancho=58,alto=67,total=ancho*alto
 const ocupadas=new Int8Array(total),origen=new Int16Array(total),cola=new Int16Array(total)
 const centro=i=>({x:(i%ancho)*paso,z:Math.floor(i/ancho)*paso})
 const separada=(p,personas,r)=>personas.every(q=>(q.x-p.x)**2+(q.z-p.z)**2>=r*r)
 function tramo(a,b,radio=.218,personas=[]){
  const n=Math.max(1,Math.ceil(distancia(a,b)/.065))
  const punto={}
  for(let i=1;i<=n;i++){
   punto.x=a.x+(b.x-a.x)*i/n;punto.z=a.z+(b.z-a.z)*i/n
   if(!espacio(punto,radio))return false
   for(const q of personas){
    const d2=(punto.x-q.x)**2+(punto.z-q.z)**2
    if(d2<.52**2&&d2<(a.x-q.x)**2+(a.z-q.z)**2)return false
   }
  }
  return true
 }
 function ruta(a,b,personas=[]){
  if(!libre(b,.207)||!separada(b,personas,.44))return []
  // Sólo la última aproximación a un accesorio permite una holgura menor.
  const llegada=espacio(b,.35)?.35:espacio(b,.285)?.285:.207
  if(tramo(a,b,.35,personas))return [b]
  const inicio=Math.round(a.x/paso)+ancho*Math.round(a.z/paso)
  if(inicio<0||inicio>=total)return []
  let fin=-1,cantidad=1
  origen.fill(-1);cola[0]=inicio;origen[inicio]=inicio
  const vecinos=[1,-1,ancho,-ancho]
  for(let i=0;i<cantidad;i++){
   const j=cola[i],u=j===inicio?a:centro(j)
   if(distancia(u,b)<.32&&tramo(u,b,llegada,personas)){fin=j;break}
   for(const paso of vecinos){
    const k=j+paso
    if(k<0||k>=total||origen[k]!==-1||ocupadas[k]<0)continue
    const v=centro(k)
    if(!ocupadas[k])ocupadas[k]=espacio(v,.365)?1:-1
    if(ocupadas[k]<0||!separada(v,personas,.53))continue
    if(j===inicio&&!tramo(a,v,.207,personas))continue
    origen[k]=j;cola[cantidad++]=k
   }
  }
  if(fin<0)return []
  const inverso=[b]
  for(let i=fin;i!==inicio;i=origen[i])inverso.push(centro(i))
  // Eliminar las esquinas visibles. El controlador anticipa la siguiente
  // tangente y vuelve a comprobar el volumen antes de cada avance.
  const puntos=[]
  let inicioTramo=a
  while(inverso.length){
   let j=inverso.findIndex(q=>tramo(inicioTramo,q,.35,personas))
   if(j<0)j=inverso.length-1
   inicioTramo=inverso[j];puntos.push(inicioTramo);inverso.length=j
  }
  return puntos
 }
 return {sitios,libre,espacio,ruta,tramo,saltoLibre,bajadaLibre}
}
