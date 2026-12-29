// Particiones sólo para el guardado y las tareas. Cada resto vive en
// coordenadas de mundo. El frontis acaba en los dos extremos de la fachada.
export function suelosBarrido(){
 const suelos=[]
 const sector=(id,nombre,x1,x2,z1,z2,area,ocupado=0)=>{
  suelos.push({id,nombre,tipo:'suelo',fuera:x2<0,x:(x1+x2)/2,y:.004,z:(z1+z2)/2,
   ancho:x2-x1,alto:z2-z1,area,metros:(x2-x1)*(z2-z1)-ocupado})
 }
 sector('isla','bajo la isla central',1.1,4.96,.94,3.5)
 sector('entrada','junto a la entrada',.24,4.96,3.5,6.26)
 sector('greda','junto a la greda',1.1,4.96,6.26,8.97)
 sector('estantes','junto a las repisas',4.96,8.18,.94,3.5)
 sector('cajaSuelo','alrededor del mostrador',4.96,8.18,3.5,6.26,(u,v)=>u<1.32||u>2.1||v>2.74,.78*2.74)
 sector('taller','frente al taller',4.96,8.18,6.26,8.32)
 for(const [i,nombre] of ['primera vitrina','entrada','segunda vitrina'].entries())
  sector('calle'+i,'en la vereda · '+nombre,-4.38,-.42,.21+i*3.06,3.27+i*3.06)
 return suelos
}

const limite=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const suave=t=>t*t*(3-2*t)
const azar=semilla=>()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296)
export const suficiente=fraccion=>fraccion>=.98

// Manchas de tierra, rastros de pisadas y hojas retenidas por la fachada.
// La función es continua a ambos lados de cada unión entre sectores.
function densidad(x,z,fuera){
 const foco=(a,b,w,h)=>Math.exp(-(((x-a)/w)**2+((z-b)/h)**2))
 const onda=Math.sin(x*4+Math.sin(2*z))*Math.cos(3*z-x)+.45*Math.sin(z*7+x*6)
 if(fuera){
  const borde=limite(Math.min(z-.21,9.39-z,x+4.38)*2.6)
  const juntoAlVidrio=Math.exp(-(((x+.87+.21*Math.sin(z*2.7))/.43)**2))
  const puerta=Math.exp(-(((z-4.8)/1.13)**2))
  return borde*(.16+.075*onda+(1-puerta)*(.13+.72*juntoAlVidrio)
   +1.68*foco(-1.17,1.46,.62,.7)+1.08*foco(-2.88,7.38,.86,.49)
   +.87*foco(-.92,8.39,.35,.71)+.54*foco(-3.81,2.94,.35,.92))
 }
 const reguero=foco(3.31,7.21+.26*Math.sin(2.3*x),1.09,.155)
 return .24+.143*onda+.64*reguero+2.98*foco(2.22,7.8,.59,.38)+1.94*foco(1.58,7.18,.38,.53)
  +.61*foco(3.34,2.68,.91,.48)+.55*foco(5.85,1.23,1.27,.29)
  +.38*foco(1.35,4.51,1.72,.49)+.29*foco(7.62,6.23,.39,.94)
}

function esparcir(p){
 const {id,ancho,alto,fuera}=p
 const r=azar([...id].reduce((h,c)=>Math.imul(31,h)+c.charCodeAt(0),fuera?331703:11449))
 const restos=[]
 // Muestreo por rechazo, sin cuadrícula. La densidad modifica la cantidad,
 // el tamaño y la altura inicial, sin alterar el alcance de las cerdas.
 const techo=fuera?3:3.5
 for(let i=0;i<ancho*alto*techo*(fuera?152:248);i++){
  const u=r()*ancho,v=r()*alto
  if(p.area&&!p.area(u,v))continue
  const x=p.x+u-ancho/2,z=p.z+v-alto/2,d=densidad(x,z,fuera)
  if(r()*techo>d)continue
  const t=fuera?r():Math.min(1,r()+.115*limite(d-.7)),tipo=fuera?(t<.41?0:t<.63?1:t<.82?2:3):(t<.07?0:t<.19?1:t<.57?2:3)
  const radio=[.034+r()*.045,.017+r()*.021,.006+r()*.012,.003+r()*.005][tipo]*(.85+.24*limite(d))
  const relieve=limite(d-.65)*r()**2*(fuera?.054:.029)
  restos.push({i:restos.length,tipo,radio,semilla:r(),giro:r()*2*Math.PI,x,z,salto:0,alto:relieve,dentro:false,desliz:0})
 }
 return restos
}

// La distribución se reproduce por semilla. Entre pasadas sólo se necesita
// un bit por resto. Las partidas con montones conservan su avance anterior.
function recuperar(restos,datos,previo){
 let chars=''
 if(typeof datos==='string'&&datos.length<9000){
  try{chars=atob(datos.startsWith('3:')?datos.slice(2):datos)}catch{}
  if(datos.startsWith('3:')&&chars.length===Math.ceil(restos.length/8)){
   for(const r of restos)r.dentro=!!(chars.charCodeAt(r.i>>3)&(1<<(r.i&7)))
   return
  }
  if(chars.length===5+401*6||chars.length===5+363*6){
   let suma=0
   for(let j=10;j<chars.length;j+=6)suma+=Math.min(2,chars.charCodeAt(j))
   previo=Math.max(previo,suma*3/(chars.length-5))
  }
 }
 for(let i=0;i<Math.ceil(limite(previo)*restos.length);i++)restos[i].dentro=true
}

export function barrido(p,datos,previo=0){
 const restos=esparcir(p)
 recuperar(restos,datos,previo)
 function guardar(){
  const bits=new Uint8Array(Math.ceil(restos.length/8))
  for(const r of restos)if(r.dentro)bits[r.i>>3]|=1<<(r.i&7)
  return '3:'+btoa(String.fromCharCode(...bits))
 }
 const avance=()=>restos.reduce((n,r)=>n+Number(r.dentro),0)/restos.length
 return {restos,guardar,avance}
}

// La pala sólo recibe lo que empujó el jugador. Al soltar, el último
// movimiento corto carga el montón y la escoba vuelve levantada.
export const alcance=.635
export function pasada(suelos,fuera,x,z,angulo,bloqueado=()=>false){
 const c=Math.cos(angulo),s=Math.sin(angulo),cercanos=[],monton=[],afectados=new Set()
 for(const p of suelos){
  if(p.fuera!==fuera||!p.b||Math.abs(p.x-x)>p.ancho/2+1||Math.abs(p.z-z)>p.alto/2+1)continue
  for(const r of p.b.restos){
   if(r.dentro)continue
   const dx=r.x-x,dz=r.z-z,u=c*dx-s*dz,v=s*dx+c*dz
   if(Math.abs(u)>alcance+.12||Math.abs(v)>.62||bloqueado(r.x,r.z))continue
   cercanos.push({r,p,u,v})
  }
 }
 const q={x:alcance,z:0,alto:.095,presion:0,vx:0,pala:0,salida:0,labio:0}
 let objetivo=alcance,ajuste=0,suelto=false,reloj=0,fin=false,acumulado=0,volumen=0,reposo=0
 function gesto(dx,dy){
  if(suelto)return
  objetivo=limite(objetivo+Math.min(0,dx)*.007,-alcance,alcance)
  ajuste=limite(ajuste+dy*.0028,-.31,.31)
 }
 function contacto(antes){
  // El intervalo incluye la posición anterior de las cerdas a cualquier FPS.
  for(let i=cercanos.length-1;i>=0;i--){
   const a=cercanos[i],{r,u,v}=a
   if(u>antes+.052||u<q.x-.065-r.radio*.4||Math.abs(v-q.z)>.243+r.radio*.55)continue
   cercanos[i]=cercanos[cercanos.length-1];cercanos.pop()
   a.lado=v-q.z;a.frente=.068+r.semilla**1.6*.089+r.radio*.4
   volumen+=r.tipo<2?2.1:r.tipo===2?1:.4
   monton.push(a);afectados.add(a.p)
  }
 }
 function empujar(dist,dt){
  for(const a of monton){
   const {r,frente}=a,hoja=r.tipo<2
   a.lado*=1-dist*(1.55+r.semilla)
   const u=Math.min(a.u,q.x-frente-.025*(a.lado/.25)**2)
   const v=q.z+a.lado+(r.semilla-.5)*.019
   r.x=x+c*u+s*v;r.z=z-s*u+c*v
   r.giro+=(r.semilla-.5)*dist*(hoja?8:5)
   const h=limite(volumen*.00043,0,.089)*(.3+.7*Math.sin(r.semilla*3.04))
   r.alto+=(h-r.alto)*(1-Math.exp(-24*dt))
   r.salto=dist?(hoja?.013:.002)*Math.abs(Math.sin(14*u+r.i)):Math.max(0,r.salto-dt*.16)
   if(q.pala===1&&u<=q.labio&&Math.abs(v-q.z)<.286)r.dentro=true
   if(r.dentro)r.desliz=limite(r.desliz+dt*(4.2+1.4*r.semilla))
  }
 }
 function avanzar(dt){
  const paso=1/120
  let roce=false
  acumulado+=Math.min(.12,dt)
  while(!fin&&acumulado>=paso){
   acumulado-=paso
   const anterior=q.x
   if(q.alto>0&&!reloj){
    q.alto=Math.max(0,q.alto-paso*.97)
   }else if(q.x>objetivo){
    q.x=Math.max(objetivo,q.x-paso*2.57)
    q.z+=limite(ajuste+.038*Math.sin((alcance-q.x)*Math.PI/(2*alcance))-q.z,-paso*1.1,paso*1.1)
    contacto(anterior);roce=true
   }else if(suelto){
    if(!monton.length){fin=true;break}
    reloj+=paso
    q.labio=objetivo-.225
    q.pala=suave(limite(reloj/.18))
    q.x=objetivo-.19*suave(limite((reloj-.18)/.144))
    q.alto=.095*suave(limite((reloj-.325)/.12))
    q.salida=suave(limite((reloj-.55)/.32))
    fin=q.salida===1
   }
   q.vx+=((q.x-anterior)/paso-q.vx)*.28
   q.presion=1-q.alto/.095
   if(q.x!==anterior||reloj)reposo=0
   else reposo+=paso
   if(monton.length&&reposo<.25)empujar(anterior-q.x,paso)
  }
  return roce
 }
 return {q,x,z,angulo,fuera,monton,afectados,gesto,avanzar,soltar(){suelto=true},
  get dibujar(){return monton.length&&reposo<.25},get fin(){return fin},get suelto(){return suelto}}
}
